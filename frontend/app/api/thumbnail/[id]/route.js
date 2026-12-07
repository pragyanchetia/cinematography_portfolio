import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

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

export async function GET(request, context) {
  const params = await context.params;
  const id = params?.id;

  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return new Response('Invalid ID', { status: 400 });
  }

  const apiKey = getDriveApiKey();
  const referer = request.headers.get('referer');
  const candidateUrls = [];

  if (apiKey) {
    try {
      const metaRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          id
        )}?fields=thumbnailLink&supportsAllDrives=true&key=${encodeURIComponent(
          apiKey
        )}`,
        { headers: referer ? { Referer: referer } : {} }
      );
      if (metaRes.ok) {
        const data = await metaRes.json();
        if (data?.thumbnailLink) {
          candidateUrls.push(
            data.thumbnailLink.replace(/=s\d+.*$/, '=s1280')
          );
        }
      }
    } catch {}
  }

  candidateUrls.push(
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1280`
  );

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.startsWith('image/')) {
        const buf = await res.arrayBuffer();
        return new Response(buf, {
          status: 200,
          headers: {
            'Content-Type': ct,
            'Cache-Control': 'public, max-age=86400, stale-while-revalidate=86400',
          },
        });
      }
    } catch {}
  }

  return new Response('Thumbnail unavailable', { status: 404 });
}
