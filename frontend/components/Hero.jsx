'use client';

import { useEffect, useRef } from 'react';
import { FiArrowDownRight } from 'react-icons/fi';
import { registerShrink } from '@/lib/scrollShrink';

const HERO_VIDEO_SRC = '/assets/videos/hero_video.mp4';
const HERO_START_SEC = 6;

const Hero = () => {
  const sectionRef = useRef(null);
  const outerRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const isInViewRef = useRef(true);
  const isModalOpenRef = useRef(false);

  // Subtle symmetrical center-shrink ('50% 50%') as user scrolls down from Hero
  useEffect(
    () => registerShrink(outerRef.current, frameRef.current, { isHero: true }),
    []
  );

  // Start from 6s and pause Hero video once scrolled mostly out of view so GPU focuses on lower sections
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const ensureStartOffset = () => {
      if (
        Number.isFinite(video.duration) &&
        video.duration > HERO_START_SEC + 1 &&
        video.currentTime < HERO_START_SEC
      ) {
        try {
          video.currentTime = HERO_START_SEC;
        } catch {}
      }
    };

    const syncPlayback = () => {
      if (!videoRef.current) return;
      if (isInViewRef.current && !isModalOpenRef.current) {
        videoRef.current.muted = true;
        ensureStartOffset();
        const p = videoRef.current.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        videoRef.current.pause();
      }
    };

    if (video.readyState >= 1) {
      ensureStartOffset();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.16 }
    );
    io.observe(section);

    const handleModalState = (e) => {
      isModalOpenRef.current = Boolean(e.detail?.open);
      syncPlayback();
    };
    window.addEventListener('portfolio:modal-state', handleModalState);

    return () => {
      io.disconnect();
      window.removeEventListener('portfolio:modal-state', handleModalState);
    };
  }, []);

  const handleLoadedMetadata = (e) => {
    const v = e.currentTarget;
    if (Number.isFinite(v.duration) && v.duration > HERO_START_SEC + 1) {
      try {
        v.currentTime = HERO_START_SEC;
      } catch {}
    }
    if (isInViewRef.current && !isModalOpenRef.current) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  };

  const handleEnded = (e) => {
    const v = e.currentTarget;
    try {
      v.currentTime =
        Number.isFinite(v.duration) && v.duration > HERO_START_SEC + 1
          ? HERO_START_SEC
          : 0;
    } catch {}
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  const handleExploreClick = (e) => {
    const target = document.getElementById('featured');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', '/#featured');
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full flex items-center justify-center pt-16 min-[390px]:pt-[4.5rem] md:pt-24 laptop:pt-24 desktop:pt-28 pb-4 tablet:pb-8 laptop:pb-12 desktop:pb-14"
    >
      <div className="relative z-10 w-full max-w-[90rem] mx-auto px-2.5 min-[390px]:px-3.5 tablet:px-5 md:px-6 laptop:px-8">
        <div ref={outerRef} className="relative w-full">
          <div
            ref={frameRef}
            style={{
              willChange: 'transform',
              transform: 'translate3d(0, 0, 0) scale(1)',
            }}
            className="relative w-full"
          >
            {/* Sharp-edged Cinema Frame proportioned for Mobile -> iPad -> Laptop -> Desktop */}
            <div className="relative w-full min-h-[62svh] min-[390px]:min-h-[65svh] tablet:min-h-[64svh] md:min-h-[68svh] laptop:min-h-[76vh] desktop:min-h-[80vh] rounded-none overflow-hidden bg-[#0c0a0b] border border-[#f6f2ec]/20 shadow-[inset_1px_1px_0_rgba(255,255,255,0.28),inset_-1px_-1px_0_rgba(230,191,163,0.16),0_20px_52px_rgba(0,0,0,0.62)] flex flex-col justify-between px-4 min-[390px]:px-5 tablet:px-8 md:px-10 laptop:px-12 desktop:px-14 py-5 min-[390px]:py-6 tablet:py-8 md:py-9 laptop:py-10 desktop:py-11">
              {/* Native Hardware-Accelerated Hero Video */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 overflow-hidden bg-black"
              >
                <video
                  ref={videoRef}
                  src={HERO_VIDEO_SRC}
                  autoPlay
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={handleEnded}
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#070609]/48 via-[#070609]/14 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040305]/50 via-transparent to-transparent" />
              </div>

              {/* Editorial Didone Typography — Soft Dark Shadow Highlight Behind Full Title */}
              <div className="relative z-10 my-auto py-6 tablet:py-8 laptop:py-10 flex items-center">
                <div className="relative max-w-4xl w-full">
                  <div className="relative w-fit">
                    {/* Soft dark shadow backdrop behind the full "Chawdang Chinmoy" title (zero box edges) */}
                    <div
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(to bottom, transparent 0%, rgba(6, 5, 10, 0.68) 18%, rgba(4, 3, 7, 0.88) 50%, rgba(6, 5, 10, 0.72) 82%, transparent 100%)',
                        WebkitMaskImage:
                          'radial-gradient(closest-side at 50% 50%, #000 38%, rgba(0, 0, 0, 0.68) 70%, transparent 100%)',
                        maskImage:
                          'radial-gradient(closest-side at 50% 50%, #000 38%, rgba(0, 0, 0, 0.68) 70%, transparent 100%)',
                      }}
                      className="pointer-events-none absolute -inset-x-8 tablet:-inset-x-12 -inset-y-5 tablet:-inset-y-6 blur-[10px] -z-10"
                    />

                    <h1 className="font-serif italic font-normal leading-[0.94] tracking-[-0.01em] text-[2.2rem] min-[375px]:text-[2.55rem] min-[430px]:text-[2.85rem] tablet:text-[3.5rem] md:text-[4.15rem] laptop:text-[5rem] desktop:text-[6.1rem] drop-shadow-[0_10px_24px_rgba(0,0,0,0.88)]">
                      <span
                        style={{ animationDelay: '120ms' }}
                        className="hero-morph-ltr text-[#f6f2ec]"
                      >
                        Chawdang
                      </span>
                      <span
                        style={{ animationDelay: '440ms' }}
                        className="hero-morph-ltr -mt-1 text-[#e6bfa3]"
                      >
                        Chinmoy
                      </span>
                    </h1>
                  </div>

                  {/* Subtle Lower Shadowy Highlight Rule directly beneath the Hero Title */}
                  <div
                    aria-hidden="true"
                    style={{ animationDelay: '660ms' }}
                    className="hero-rule-draw mt-2.5 tablet:mt-3.5 max-w-xs tablet:max-w-md h-[1px] bg-gradient-to-r from-[#e6bfa3]/60 via-[#f6f2ec]/22 to-transparent shadow-[0_4px_18px_rgba(0,0,0,0.95),0_1px_12px_rgba(230,191,163,0.28)]"
                  />

                  <div className="mt-3 tablet:mt-4">
                    <p
                      style={{ animationDelay: '780ms' }}
                      className="hero-morph-ltr font-serif not-italic font-normal uppercase text-[9.5px] min-[375px]:text-[10.5px] tablet:text-xs md:text-[13px] laptop:text-sm desktop:text-base tracking-[0.14em] tablet:tracking-[0.18em] laptop:tracking-[0.2em] text-[#e6bfa3]/95 drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
                    >
                      Enthusiast Filmmaker • Visuals &amp; Films
                    </p>
                    <p
                      style={{ animationDelay: '1020ms' }}
                      className="hero-morph-ltr mt-1 max-w-[17rem] min-[390px]:max-w-xs tablet:max-w-md laptop:max-w-lg font-serif not-italic font-normal text-xs min-[375px]:text-[13.5px] tablet:text-[15px] laptop:text-base desktop:text-lg leading-snug text-[#f4f0ea]/90 drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
                    >
                      Crafting visual stories and cinema that speak beyond words.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom bar — Sharp Architectural Explore CTA */}
              <div className="relative z-10 pt-3.5 tablet:pt-4 laptop:pt-5 border-t border-white/15">
                <div
                  style={{ animationDelay: '1150ms' }}
                  className="hero-line-item flex items-center justify-end"
                >
                  <a
                    href="#featured"
                    onClick={handleExploreClick}
                    className="group inline-flex items-center gap-2.5 tablet:gap-3 rounded-none bg-[#f6f2ec] text-[#111114] hover:bg-[#e6bfa3] pl-4 tablet:pl-5 pr-1.5 tablet:pr-2 py-1.5 tablet:py-2 text-[10px] tablet:text-[11px] laptop:text-xs font-semibold tracking-[0.15em] tablet:tracking-[0.16em] uppercase transition-all duration-300 shadow-[0_12px_32px_rgba(0,0,0,0.55)] hover:-translate-y-0.5"
                  >
                    <span>Explore</span>
                    <span className="flex h-6 w-6 tablet:h-7 tablet:w-7 items-center justify-center rounded-none bg-[#111114] text-[#f6f2ec] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5">
                      <FiArrowDownRight className="w-3 h-3 tablet:w-3.5 tablet:h-3.5" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
