import fs from 'fs';
import os from 'os';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MB aligned blocks — instant seek, zero parallel bandwidth contention
const CACHE_ROOT = path.join(os.tmpdir(), 'chinmoy-drive-chunks-v2');

// In-memory metadata & in-flight chunk deduplication
const metaCache = new Map(); // id -> { size: number, mimeType: string }
const inFlightChunks = new Map(); // `${id}:${chunkIndex}` -> Promise<Buffer>

function getDriveApiKey() {
  if (process.env.GOOGLE_DRIVE_API_KEY) {
    return process.env.GOOGLE_DRIVE_API_KEY.trim();
  }
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^GOOGLE_DRIVE_API_KEY=(.+)$/m);
    return match ? match[1].trim() : '';
  } catch {
    return '';
  }
}

async function resolveFileMeta(id, apiKey, referer) {
  if (metaCache.has(id)) return metaCache.get(id);

  // 1. Fast metadata lookup via Google Drive API v3 (~40 bytes JSON)
  if (apiKey) {
    try {
      const metaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
        id
      )}?fields=size,mimeType&supportsAllDrives=true&key=${encodeURIComponent(
        apiKey
      )}`;
      const headers = referer ? { Referer: referer } : {};
      const res = await fetch(metaUrl, { headers, cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.size) {
          const meta = {
            size: Number(data.size),
            mimeType:
              data.mimeType && data.mimeType.startsWith('video/')
                ? data.mimeType
                : 'video/mp4',
          };
          metaCache.set(id, meta);
          return meta;
        }
      }
    } catch {}
  }

  // 2. Fallback: tiny 2-byte Range probe to discover total file size from Content-Range
  const probeUrls = [
    apiKey
      ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          id
        )}?alt=media&acknowledgeAbuse=true&supportsAllDrives=true&key=${encodeURIComponent(
          apiKey
        )}`
      : null,
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(
      id
    )}&export=download&confirm=t`,
  ].filter(Boolean);

  for (const url of probeUrls) {
    try {
      const headers = { Range: 'bytes=0-1' };
      if (referer && url.includes('googleapis.com')) headers.Referer = referer;
      const res = await fetch(url, {
        headers,
        redirect: 'follow',
        cache: 'no-store',
      });
      const cr = res.headers.get('content-range'); // e.g. "bytes 0-1/48234496"
      const ct = res.headers.get('content-type') || '';
      try {
        await res.body?.cancel();
      } catch {}

      if (cr && !ct.includes('text/html')) {
        const totalMatch = /\/(\d+)$/.exec(cr);
        if (totalMatch) {
          const meta = {
            size: Number(totalMatch[1]),
            mimeType: ct.startsWith('video/') ? ct : 'video/mp4',
          };
          metaCache.set(id, meta);
          return meta;
        }
      }
    } catch {}
  }

  return null;
}

async function downloadByteRange(id, apiKey, start, end, referer) {
  const rangeValue = `bytes=${start}-${end}`;
  const urls = [
    apiKey
      ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          id
        )}?alt=media&acknowledgeAbuse=true&supportsAllDrives=true&key=${encodeURIComponent(
          apiKey
        )}`
      : null,
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(
      id
    )}&export=download&confirm=t`,
  ].filter(Boolean);

  for (const url of urls) {
    const headers = { Range: rangeValue };
    if (referer && url.includes('googleapis.com')) headers.Referer = referer;

    const res = await fetch(url, {
      method: 'GET',
      headers,
      redirect: 'follow',
      cache: 'no-store',
    });

    const ct = res.headers.get('content-type') || '';
    if ((res.status === 206 || res.ok) && !ct.includes('text/html')) {
      const arrayBuf = await res.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      // If upstream ignored Range and returned whole file, slice exact range
      if (res.status === 200 && buf.length > end - start + 1) {
        return buf.subarray(start, end + 1);
      }
      return buf;
    }
    try {
      await res.body?.cancel();
    } catch {}
  }

  throw new Error(`Unable to fetch bytes ${start}-${end} for Drive file ${id}`);
}

async function getAlignedChunk(id, chunkIndex, totalSize, apiKey, referer) {
  const chunkDir = path.join(CACHE_ROOT, id);
  const chunkPath = path.join(chunkDir, `chunk_${chunkIndex}.bin`);

  try {
    return await fs.promises.readFile(chunkPath);
  } catch {
    // Not on disk yet — fetch once and deduplicate concurrent requests
  }

  const key = `${id}:${chunkIndex}`;
  if (inFlightChunks.has(key)) {
    return inFlightChunks.get(key);
  }

  const chunkStart = chunkIndex * CHUNK_SIZE;
  const chunkEnd = Math.min(chunkStart + CHUNK_SIZE - 1, totalSize - 1);

  const promise = (async () => {
    try {
      const buf = await downloadByteRange(
        id,
        apiKey,
        chunkStart,
        chunkEnd,
        referer
      );
      await fs.promises.mkdir(chunkDir, { recursive: true });
      const tmp = `${chunkPath}.${process.pid}.${Date.now()}.tmp`;
      await fs.promises.writeFile(tmp, buf);
      await fs.promises.rename(tmp, chunkPath).catch(async () => {
        await fs.promises.unlink(tmp).catch(() => {});
      });
      return buf;
    } finally {
      inFlightChunks.delete(key);
    }
  })();

  inFlightChunks.set(key, promise);
  return promise;
}

// Quietly prefetch ONLY the single next 4MB block sequentially (never competes with active chunk)
function prefetchNextChunk(id, nextChunkIndex, totalSize, apiKey, referer) {
  const nextStart = nextChunkIndex * CHUNK_SIZE;
  if (nextStart >= totalSize) return;

  const chunkPath = path.join(CACHE_ROOT, id, `chunk_${nextChunkIndex}.bin`);
  if (fs.existsSync(chunkPath)) return;
  if (inFlightChunks.has(`${id}:${nextChunkIndex}`)) return;

  getAlignedChunk(id, nextChunkIndex, totalSize, apiKey, referer).catch(
    () => {}
  );
}

export async function GET(request, context) {
  const params = await context.params;
  const id = params?.id;

  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response(
      JSON.stringify({ error: 'Invalid Google Drive file ID' }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const apiKey = getDriveApiKey();
  const referer = request.headers.get('referer');
  const rangeHeader = request.headers.get('range');

  try {
    const meta = await resolveFileMeta(id, apiKey, referer);
    if (!meta || !meta.size) {
      return new Response(
        JSON.stringify({
          error:
            'Could not access Google Drive video metadata. Ensure file sharing is set to "Anyone with the link".',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const total = meta.size;
    let start = 0;
    let requestedEnd = total - 1;

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (!match) {
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${total}` },
        });
      }
      if (match[1] === '' && match[2] !== '') {
        // Suffix byte range: bytes=-500
        const suffixLen = parseInt(match[2], 10);
        start = Math.max(0, total - suffixLen);
        requestedEnd = total - 1;
      } else {
        start = match[1] ? parseInt(match[1], 10) : 0;
        requestedEnd = match[2] ? parseInt(match[2], 10) : total - 1;
      }
    }

    if (
      Number.isNaN(start) ||
      start < 0 ||
      start >= total ||
      start > requestedEnd
    ) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      });
    }

    const chunkIndex = Math.floor(start / CHUNK_SIZE);
    const chunkStart = chunkIndex * CHUNK_SIZE;
    const chunkEnd = Math.min(chunkStart + CHUNK_SIZE - 1, total - 1);
    const end = Math.min(requestedEnd, chunkEnd);

    const chunkBuf = await getAlignedChunk(
      id,
      chunkIndex,
      total,
      apiKey,
      referer
    );

    // Trigger sequential read-ahead of the next 4MB block now that current block is done
    prefetchNextChunk(id, chunkIndex + 1, total, apiKey, referer);

    const sliceStart = start - chunkStart;
    const sliceEnd = Math.min(chunkBuf.length, end - chunkStart + 1);
    const bodySlice = chunkBuf.subarray(sliceStart, sliceEnd);
    const actualEnd = start + bodySlice.length - 1;

    return new Response(bodySlice, {
      status: 206,
      headers: {
        'Content-Type': meta.mimeType,
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${actualEnd}/${total}`,
        'Content-Length': String(bodySlice.length),
        'Cache-Control': 'public, max-age=86400, immutable',
      },
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      return new Response(null, { status: 499 });
    }
    return new Response(
      JSON.stringify({ error: 'Upstream Google Drive stream error' }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
