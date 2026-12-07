'use client';

import { useEffect, useRef, useState } from 'react';

export const BG_DRIVE_VIDEO_ID = '1_69BuZEp7rnbiX7F8o3aOrPJxPzeTbhP';

const PageVideoBackdrop = () => {
  const videoRef = useRef(null);
  const scrollVeilRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  const streamSrc = `/api/video/${BG_DRIVE_VIDEO_ID}`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 3) {
      setIsReady(true);
    }

    const startPlayback = () => {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    startPlayback();

    // Pause background video while modal video player is open so GPU decodes only 1 stream
    const handleModalState = (e) => {
      if (!videoRef.current) return;
      if (e.detail?.open) {
        videoRef.current.pause();
      } else {
        startPlayback();
      }
    };

    window.addEventListener('portfolio:modal-state', handleModalState);
    return () =>
      window.removeEventListener('portfolio:modal-state', handleModalState);
  }, [streamSrc]);

  // Gentle scroll-linked veil (keeps video vivid & bright while aiding lower-section text contrast)
  useEffect(() => {
    let rafId = null;

    const updateVeil = () => {
      rafId = null;
      if (!scrollVeilRef.current) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / 600));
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

  return (
    <div
      aria-hidden="true"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden bg-[#0c0c10]"
    >
      {/* Ambient cinema glow before first video chunk arrives */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 55% 42%, rgba(44, 44, 56, 0.45) 0%, rgba(12, 12, 16, 0.98) 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Hardware-Accelerated Zero-Filter Video Plane */}
      <video
        key={streamSrc}
        ref={videoRef}
        src={streamSrc}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        onCanPlay={() => setIsReady(true)}
        onPlaying={() => setIsReady(true)}
        onError={() => {
          console.warn(
            `[PageVideoBackdrop] Failed to load ${streamSrc}. Ensure the Google Drive file is shared as "Anyone with the link (Viewer)".`
          );
        }}
        className={`h-full w-full object-cover transition-opacity duration-700 ease-out ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Luminous Anamorphic Vignette — bright open center (96% light pass-through), framed outer edges */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 90% 82% at 56% 46%, rgba(8, 8, 12, 0.04) 0%, rgba(8, 8, 12, 0.22) 68%, rgba(8, 8, 12, 0.54) 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Subtle Top & Bottom Cinema Edge Feathering */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#09090d]/28 via-transparent to-[#09090d]/32" />

      {/* Light Scroll Veil (max 28% dim so the video stays clearly visible & felt across the whole page) */}
      <div
        ref={scrollVeilRef}
        style={{ opacity: 0, willChange: 'opacity' }}
        className="absolute inset-0 bg-[#09090e]/28"
      />
    </div>
  );
};

export default PageVideoBackdrop;
