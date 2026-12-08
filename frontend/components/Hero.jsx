'use client';

import { useEffect, useRef, useState } from 'react';
import { FiArrowDownRight } from 'react-icons/fi';
import { registerShrink } from '@/lib/scrollShrink';

const HERO_YT_ID = 'Ed3pjj8ysns';
const HERO_YT_SI = 'SO1TGoJ4B9W7lBTE';
const HERO_START_SEC = 6;
const HERO_YT_EMBED_SRC = `https://www.youtube.com/embed/${HERO_YT_ID}?si=${HERO_YT_SI}&start=${HERO_START_SEC}&autoplay=1&mute=1&loop=1&playlist=${HERO_YT_ID}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1`;

const Hero = () => {
  const sectionRef = useRef(null);
  const outerRef = useRef(null);
  const frameRef = useRef(null);
  const iframeRef = useRef(null);

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [posterSrc, setPosterSrc] = useState(
    `https://img.youtube.com/vi/${HERO_YT_ID}/maxresdefault.jpg`
  );

  // Same lift-and-shrink engine used by every section
  useEffect(() => registerShrink(outerRef.current, frameRef.current), []);

  // Passively listen for YouTube PLAYING state (1) — never sends pauseVideo/playVideo so YouTube's play/pause icon never appears; seeks back to 6s cleanly on loop end (0)
  useEffect(() => {
    const handleMessage = (e) => {
      if (
        iframeRef.current?.contentWindow &&
        e.source !== iframeRef.current.contentWindow
      ) {
        return;
      }
      if (
        typeof e.origin === 'string' &&
        !e.origin.includes('youtube.com') &&
        !e.origin.includes('youtube-nocookie.com')
      ) {
        return;
      }
      if (!e.data || typeof e.data !== 'string') return;
      try {
        const payload = JSON.parse(e.data);
        const state =
          payload.event === 'onStateChange'
            ? payload.info
            : payload.event === 'infoDelivery'
            ? payload.info?.playerState
            : undefined;

        if (state === 1) {
          setIsVideoPlaying(true);
        } else if (state === 0 && iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({
              event: 'command',
              func: 'seekTo',
              args: [HERO_START_SEC, true],
            }),
            '*'
          );
        }
      } catch {}
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleIframeLoad = () => {
    const iframeEl = iframeRef.current;
    if (iframeEl?.contentWindow) {
      try {
        iframeEl.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 'hero-yt-player' }),
          '*'
        );
      } catch {}
    }
    // Fallback reveal after initial buffering clears any YouTube startup badge
    setTimeout(() => setIsVideoPlaying(true), 2200);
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
      className="relative min-h-screen w-full flex items-center justify-center pt-24 tablet:pt-28 pb-10 tablet:pb-14"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 tablet:px-8 laptop:px-14">
        <div ref={outerRef} className="relative w-full">
          <div ref={frameRef} className="relative w-full">
            {/* Warm evening ambient halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[32px] bg-[radial-gradient(ellipse_at_center,rgba(230,191,163,0.16),transparent_70%)]"
            />

            {/* Cinema frame */}
            <div className="relative w-full min-h-[76vh] tablet:min-h-[80vh] rounded-2xl overflow-hidden bg-[#0c0a0b] border border-[#f6f2ec]/15 shadow-[0_40px_110px_rgba(0,0,0,0.62)] flex flex-col justify-between px-6 tablet:px-12 laptop:px-14 py-8 tablet:py-11">
              {/* Solid 100% opaque YouTube background video layer (continuous muted loop starting at 0:06, zero play/pause UI) */}
              <div
                aria-hidden="true"
                style={{ containerType: 'size' }}
                className="pointer-events-none select-none absolute inset-0 overflow-hidden bg-black"
              >
                {/* Instant high-res poster frame before YouTube stream begins */}
                <img
                  src={posterSrc}
                  alt=""
                  draggable={false}
                  onError={() => {
                    if (posterSrc.includes('maxresdefault')) {
                      setPosterSrc(
                        `https://img.youtube.com/vi/${HERO_YT_ID}/hqdefault.jpg`
                      );
                    }
                  }}
                  className="absolute inset-0 h-full w-full object-cover select-none"
                />

                <iframe
                  ref={iframeRef}
                  src={HERO_YT_EMBED_SRC}
                  title="YouTube video player"
                  frameBorder="0"
                  tabIndex={-1}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  onLoad={handleIframeLoad}
                  style={{
                    width: 'max(116cqw, calc(116cqh * 16 / 9))',
                    height: 'max(116cqh, calc(116cqw * 9 / 16))',
                  }}
                  className={`pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-700 ease-out ${
                    isVideoPlaying ? 'opacity-100' : 'opacity-0'
                  }`}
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
