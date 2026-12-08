'use client';

import { useEffect, useRef, useState } from 'react';

export const BG_YT_VIDEO_ID = 'PTOurH2kXGg';
export const BG_YT_SI = 'KqOJjUuItzPgRyfm';

const BG_YT_EMBED_SRC = `https://www.youtube.com/embed/${BG_YT_VIDEO_ID}?si=${BG_YT_SI}&autoplay=1&mute=1&loop=1&playlist=${BG_YT_VIDEO_ID}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&vq=hd1080&enablejsapi=1`;

const PageVideoBackdrop = () => {
  const iframeRef = useRef(null);
  const scrollVeilRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [posterSrc, setPosterSrc] = useState(
    `https://i.ytimg.com/vi/${BG_YT_VIDEO_ID}/maxresdefault.jpg`
  );

  // Passively listen for YouTube PLAYING state (1) so iframe only fades in after its initial play icon disappears
  useEffect(() => {
    const handleMessage = (e) => {
      if (
        iframeRef.current?.contentWindow &&
        e.source !== iframeRef.current.contentWindow
      ) {
        return;
      }
      if (!e.data || typeof e.data !== 'string') return;
      try {
        const payload = JSON.parse(e.data);
        if (
          (payload.event === 'onStateChange' && payload.info === 1) ||
          (payload.event === 'infoDelivery' && payload.info?.playerState === 1)
        ) {
          setIsReady(true);
        }
      } catch {}
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Gentle scroll-linked veil for extra lower-page contrast
  useEffect(() => {
    let rafId = null;

    const updateVeil = () => {
      rafId = null;
      if (!scrollVeilRef.current) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / 650));
      scrollVeilRef.current.style.opacity = progress.toFixed(3);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateVeil);
      }
    };

    updateVeil();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleIframeLoad = () => {
    const iframeEl = iframeRef.current;
    if (iframeEl?.contentWindow) {
      try {
        iframeEl.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 'bg-yt-short-player' }),
          '*'
        );
      } catch {}
    }
    // Wait long enough on fallback so YouTube's initial center play badge clears before reveal
    setTimeout(() => setIsReady(true), 2200);
  };

  return (
    <div
      aria-hidden="true"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden bg-[#090708]"
    >
      {/* Dark warm evening ambient base */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 85% 70% at 52% 45%, rgba(46, 34, 28, 0.36) 0%, rgba(10, 8, 9, 0.98) 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Soft darkened ambient color-bleed poster layer */}
      <img
        src={posterSrc}
        alt=""
        draggable={false}
        onError={() => {
          if (posterSrc.includes('maxresdefault')) {
            setPosterSrc(`https://i.ytimg.com/vi/${BG_YT_VIDEO_ID}/hq2.jpg`);
          }
        }}
        className="absolute inset-0 h-full w-full object-cover scale-110 blur-xl saturate-115 brightness-75 opacity-45 select-none"
      />

      {/* Continuous non-pausing background video (never triggers YouTube pause/play UI) */}
      <iframe
        ref={iframeRef}
        src={BG_YT_EMBED_SRC}
        title="Backyard Eve background reel"
        frameBorder="0"
        tabIndex={-1}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={handleIframeLoad}
        className={`bg-short-fit-iframe pointer-events-none select-none absolute top-1/2 left-1/2 border-0 brightness-[0.74] contrast-[1.03] transition-opacity duration-700 ease-out ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Richer Dark Cinema Dim & Vignette Layer (makes background noticeably darker while keeping motion felt) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 88% 76% at 50% 46%, rgba(10, 8, 9, 0.30) 0%, rgba(10, 8, 9, 0.46) 66%, rgba(7, 5, 6, 0.74) 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Subtle Top & Bottom Cinema Edge Feathering */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080607]/38 via-transparent to-[#080607]/44" />

      {/* Gentle Scroll Veil */}
      <div
        ref={scrollVeilRef}
        style={{ opacity: 0, willChange: 'opacity' }}
        className="absolute inset-0 bg-[#080607]/26"
      />
    </div>
  );
};

export default PageVideoBackdrop;
