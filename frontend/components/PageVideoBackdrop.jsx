'use client';

import { useEffect, useRef, useState } from 'react';

export const BG_VIDEO_SRC = '/assets/videos/bg.mp4';

const PageVideoBackdrop = () => {
  const videoRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 2) {
      setIsReady(true);
    }

    const startPlayback = () => {
      video.muted = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    startPlayback();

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
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
    >
      {/* Unfiltered hardware-promoted video plane */}
      <video
        ref={videoRef}
        src={BG_VIDEO_SRC}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        onLoadedData={() => setIsReady(true)}
        onCanPlay={() => setIsReady(true)}
        onPlaying={() => setIsReady(true)}
        className={`h-full w-full object-cover object-center transition-opacity duration-500 ease-out ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Deep Obsidian Shadowy Cinema Shading (matches the moody dark stage look of the carousel) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 80% 68% at 50% 44%, rgba(6, 5, 8, 0.58) 0%, rgba(5, 5, 8, 0.76) 58%, rgba(3, 3, 5, 0.93) 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Deep Top & Bottom Obsidian Shadow Feathering */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#040406]/55 via-[#050508]/22 to-[#030305]/72" />
    </div>
  );
};

export default PageVideoBackdrop;
