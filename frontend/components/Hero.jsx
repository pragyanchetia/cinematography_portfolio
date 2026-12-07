'use client';

import { useEffect, useRef } from 'react';
import { FiArrowDownRight } from 'react-icons/fi';
import { registerShrink } from '@/lib/scrollShrink';

const HERO_DRIVE_VIDEO_ID = '1UYE6MaaVwv9D3woI6yb5-rTg0J8MlR-k';

const Hero = () => {
  const sectionRef = useRef(null);
  const outerRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);

  // Same lift-and-shrink engine used by every section
  useEffect(() => registerShrink(outerRef.current, frameRef.current), []);

  // Only decode the hero video while the hero is on screen
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const p = video.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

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
      className="relative min-h-screen w-full flex items-center justify-center pt-24 tablet:pt-28 pb-10 tablet:pb-14"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 tablet:px-8 laptop:px-14">
        <div ref={outerRef} className="relative w-full">
          <div ref={frameRef} className="relative w-full">
            {/* Static soft shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[32px] bg-[radial-gradient(ellipse_at_center,rgba(110,130,105,0.22),transparent_70%)]"
            />

            {/* Cinema frame */}
            <div className="relative w-full min-h-[76vh] tablet:min-h-[80vh] rounded-2xl overflow-hidden bg-[#09090d] border border-white/10 shadow-[0_40px_110px_rgba(0,0,0,0.6)] flex flex-col justify-between px-6 tablet:px-12 laptop:px-14 py-8 tablet:py-11">
              {/* Solid 100% opaque video layer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black"
              >
                <video
                  ref={videoRef}
                  src={`/api/video/${HERO_DRIVE_VIDEO_ID}`}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#09090d]/60 via-[#09090d]/18 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090d]/50 via-transparent to-transparent" />
              </div>

              {/* Luxury Editorial Didone Typography — Slow Left-to-Right Morph */}
              <div className="relative z-10 my-auto py-10 flex items-center">
                <div className="max-w-4xl">
                  <h1 className="font-serif italic font-normal leading-[0.94] tracking-[-0.01em] text-5xl tablet:text-7xl laptop:text-[5.5rem] desktop:text-[6.4rem] drop-shadow-[0_6px_28px_rgba(0,0,0,0.72)]">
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

                  {/* Editorial Upright Didone Subheading & Tagline */}
                  <div className="mt-4 tablet:mt-5">
                    <p
                      style={{ animationDelay: '780ms' }}
                      className="hero-morph-ltr font-serif not-italic font-normal uppercase text-xs tablet:text-sm laptop:text-base tracking-[0.2em] text-[#e6bfa3]/90 drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)]"
                    >
                      Enthusiast Filmmaker • Visuals &amp; Films
                    </p>
                    <p
                      style={{ animationDelay: '1020ms' }}
                      className="hero-morph-ltr mt-1 max-w-lg font-serif not-italic font-normal text-sm tablet:text-base laptop:text-lg leading-snug text-[#f4f0ea]/85 drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)]"
                    >
                      Crafting visual stories and cinema that speak beyond words.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom bar — Explore CTA */}
              <div className="relative z-10 pt-5 border-t border-white/15">
                <div
                  style={{ animationDelay: '1150ms' }}
                  className="hero-line-item flex items-center justify-end"
                >
                  <a
                    href="#featured"
                    onClick={handleExploreClick}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#f6f2ec] text-[#111114] hover:bg-[#e6bfa3] pl-6 pr-2.5 py-2 text-xs font-semibold tracking-[0.16em] uppercase transition-all duration-300 shadow-[0_12px_32px_rgba(0,0,0,0.48)] hover:-translate-y-0.5"
                  >
                    <span>Explore</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111114] text-[#f6f2ec] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5">
                      <FiArrowDownRight className="w-3.5 h-3.5" />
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
