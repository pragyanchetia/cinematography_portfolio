'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { videoData } from '@/data/dataContext';
import { FiArrowLeft, FiArrowRight, FiPlay } from 'react-icons/fi';

const SPROCKET_COUNT = 13;

const SprocketRow = ({ position = 'top' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-x-[4%] z-20 flex items-center justify-between ${
      position === 'top' ? 'top-[3.6%]' : 'bottom-[3.6%]'
    }`}
  >
    {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
      <span
        key={i}
        className="block w-2 h-2.5 min-[400px]:w-2.5 min-[400px]:h-3 tablet:w-3 tablet:h-3.5 laptop:w-[14px] laptop:h-[16px] rounded-none bg-[#050507] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(255,255,255,0.14)]"
      />
    ))}
  </div>
);

const FilmThumb = ({ vid }) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [src, setSrc] = useState(
    vid.isShort
      ? `https://i.ytimg.com/vi/${vid.embededCode}/oar2.jpg`
      : `https://img.youtube.com/vi/${vid.embededCode}/maxresdefault.jpg`
  );

  if (vid.driveId) {
    if (thumbFailed) {
      return (
        <video
          src={`/api/video/${vid.driveId}#t=1.5`}
          preload="metadata"
          muted
          playsInline
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      );
    }
    return (
      <img
        src={`/api/thumbnail/${vid.driveId}`}
        alt={vid.title}
        draggable={false}
        onError={() => setThumbFailed(true)}
        className="w-full h-full object-cover select-none"
      />
    );
  }

  return (
    <img
      src={src}
      alt={vid.title}
      draggable={false}
      onLoad={(e) => {
        if (
          e.currentTarget.naturalWidth <= 120 &&
          src.includes('maxresdefault')
        ) {
          setSrc(`https://img.youtube.com/vi/${vid.embededCode}/hqdefault.jpg`);
        }
      }}
      onError={() => {
        if (src.includes('oar2')) {
          setSrc(`https://i.ytimg.com/vi/${vid.embededCode}/hq2.jpg`);
        } else if (src.includes('maxresdefault')) {
          setSrc(`https://img.youtube.com/vi/${vid.embededCode}/hqdefault.jpg`);
        }
      }}
      className="w-full h-full object-cover select-none"
    />
  );
};

const HoverVideoPreview = ({ vid }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer = null;
    if (!vid.driveId) {
      timer = setTimeout(() => setReady(true), 520);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [vid.driveId]);

  if (vid.driveId) {
    return (
      <video
        src={`/api/video/${vid.driveId}#t=1`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onPlaying={() => setReady(true)}
        className={`pointer-events-none absolute inset-0 z-10 w-full h-full object-cover transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }

  const ytPreviewSrc = `https://www.youtube.com/embed/${vid.embededCode}?${
    vid.embedSi ? `si=${encodeURIComponent(vid.embedSi)}&` : ''
  }autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1&loop=1&playlist=${vid.embededCode}&iv_load_policy=3&disablekb=1`;

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <iframe
        src={ytPreviewSrc}
        title={`${vid.title} preview`}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={-1}
        onLoad={() => {
          setTimeout(() => setReady(true), 220);
        }}
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-0 ${
          vid.isShort ? 'w-[108%] aspect-[9/16] h-auto' : 'w-[124%] h-[124%]'
        }`}
      />
    </div>
  );
};

const wrapSlots = (diff, total) => {
  const half = total / 2;
  return ((((diff + half) % total) + total) % total) - half;
};

// Angular pitch per film frame around the 3D cylinder (32° -> 3-4 frames visible along the curved reel, zero overlap)
const SLOT_DEG = 32;
const SLOT_RAD = (SLOT_DEG * Math.PI) / 180;
const HALF_TAN = Math.tan(SLOT_RAD / 2);

const FeaturedWork = ({ onPlayVideo }) => {
  const total = videoData.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [playingPreviewIdx, setPlayingPreviewIdx] = useState(null);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const shadeRefs = useRef([]);
  const hoverTimerRef = useRef(null);

  // Continuous slot coordinate (0 .. total), wraps seamlessly with zero jumps
  const posRef = useRef(0);
  const velocityRef = useRef(0);
  const targetPosRef = useRef(null);
  const autoSpeedMixRef = useRef(1);
  const resumeAutoAtRef = useRef(0);

  const isStageHoveredRef = useRef(false);
  const hoveredIdxRef = useRef(null);

  const isDraggingRef = useRef(false);
  const pointerCapturedIdRef = useRef(null);
  const dragLastXRef = useRef(0);
  const dragTotalMoveRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const dragMovedRef = useRef(false);

  const cardWidthRef = useRef(390);
  const cylinderRadiusRef = useRef(725);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (hoveredIdx === null) {
      setPlayingPreviewIdx(null);
      return;
    }
    hoverTimerRef.current = setTimeout(() => {
      setPlayingPreviewIdx(hoveredIdx);
    }, 360);

    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, [hoveredIdx]);

  const glideToIndex = useCallback(
    (index) => {
      hoveredIdxRef.current = null;
      setHoveredIdx(null);
      setPlayingPreviewIdx(null);

      const currentMod = ((posRef.current % total) + total) % total;
      const diff = wrapSlots(index - currentMod, total);
      velocityRef.current = 0;
      targetPosRef.current = posRef.current + diff;
      resumeAutoAtRef.current = performance.now() + 900;
    },
    [total]
  );

  const handlePrev = () => {
    const base =
      targetPosRef.current !== null
        ? Math.round(targetPosRef.current)
        : Math.round(posRef.current);
    const nextIdx = (((base - 1) % total) + total) % total;
    glideToIndex(nextIdx);
  };

  const handleNext = () => {
    const base =
      targetPosRef.current !== null
        ? Math.round(targetPosRef.current)
        : Math.round(posRef.current);
    const nextIdx = (((base + 1) % total) + total) % total;
    glideToIndex(nextIdx);
  };

  useEffect(() => {
    let rafId = null;
    let isVisible = true;
    let scrollingUntil = 0;
    let lastTime = performance.now();
    // Smooth continuous film-reel velocity (~0.175 frames/sec -> ~5.7s per frame, never stops on any card)
    const AUTO_SLOTS_PER_SEC = 0.175;

    // Yield 100% of frame budget to vertical page scrolling while user is actively scrolling
    const onPageScroll = () => {
      scrollingUntil = performance.now() + 100;
    };

    const updateGeometry = () => {
      if (!stageRef.current) return;
      const sw = stageRef.current.offsetWidth;
      // Responsive card width fitted cleanly across Mobile -> iPad -> Laptop -> Desktop
      const cw =
        sw < 480
          ? Math.round(sw * 0.68)
          : sw < 760
          ? Math.round(sw * 0.5)
          : sw < 960
          ? Math.round(sw * 0.44)
          : Math.min(410, Math.round(sw * 0.4));
      const gap = sw < 480 ? 10 : sw < 860 ? 13 : 16;

      cardWidthRef.current = cw;
      // Exact tangent cylinder radius so adjacent frames sit edge-to-edge along the curved 3D reel and NEVER overlap or pop z-index
      cylinderRadiusRef.current = (cw + gap) / (2 * HALF_TAN);

      // Dynamically match stage height to card + mirror reflection so there is zero dead gap on iPad and zero clipping on mobile
      const cardH = cw * (10.2 / 16);
      const reflectionH = Math.round(cardH * 0.27);
      stageRef.current.style.height = `${Math.round(cardH + reflectionH + 22)}px`;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (el) el.style.width = `${cw}px`;
      }
    };

    const tick = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Skip 3D card DOM mutations during active vertical page scroll frames so scrolling never drops a frame
      if (now < scrollingUntil && !isDraggingRef.current) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const anyHovered =
        isStageHoveredRef.current || hoveredIdxRef.current !== null;

      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.06) {
          posRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-dt * 3.6);
        } else {
          velocityRef.current = 0;
          if (targetPosRef.current !== null) {
            const remaining = targetPosRef.current - posRef.current;
            if (Math.abs(remaining) < 0.003) {
              posRef.current = targetPosRef.current;
              targetPosRef.current = null;
            } else {
              posRef.current += remaining * (1 - Math.exp(-dt * 5.0));
            }
          } else {
            const paused = anyHovered || now < resumeAutoAtRef.current;
            const desiredSpeed = paused ? 0 : 1;
            autoSpeedMixRef.current +=
              (desiredSpeed - autoSpeedMixRef.current) * Math.min(1, dt * 3.2);
            posRef.current += AUTO_SLOTS_PER_SEC * autoSpeedMixRef.current * dt;
          }
        }
      }

      const normalized = ((posRef.current % total) + total) % total;
      const nearest = ((Math.round(normalized) % total) + total) % total;
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIdx(nearest);
        if (hoveredIdxRef.current !== null && hoveredIdxRef.current !== nearest) {
          hoveredIdxRef.current = null;
          setHoveredIdx(null);
          setPlayingPreviewIdx(null);
        }
      }

      const R = cylinderRadiusRef.current;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const relSlots = wrapSlots(i - normalized, total);
        const absSlots = Math.abs(relSlots);

        // Cull frames around the back of the film reel (beyond ±2.15 slots = ±68.8°)
        if (absSlots > 2.15) {
          if (el.style.visibility !== 'hidden') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
          }
          continue;
        }

        // Exact 3D cylindrical reel coordinates: frames curve smoothly backward along the cylinder without ever overlapping
        const phiDeg = relSlots * SLOT_DEG;
        const phiRad = (phiDeg * Math.PI) / 180;
        const sinPhi = Math.sin(phiRad);
        const cosPhi = Math.cos(phiRad);

        const x = R * sinPhi;
        const z = R * (cosPhi - 1); // 0px at center, curves smoothly back into -Z depth on left & right
        const yArc = (1 - cosPhi) * 14; // Gentle vertical film-reel droop toward outer edges

        // Smooth fade into shadow near the outer rim of the reel (1.35 .. 2.15 slots)
        let opacity = 1;
        if (absSlots > 1.35) {
          const t = Math.min(1, (absSlots - 1.35) / 0.8);
          opacity = 1 - t * t * (3 - 2 * t);
        }

        // Cinema spotlight shading: center frame is 100% lit, angled side frames dim smoothly as they curve away
        const shadeEl = shadeRefs.current[i];
        if (shadeEl) {
          const dim = Math.min(0.68, (1 - Math.pow(Math.max(0, cosPhi), 1.6)) * 0.85);
          shadeEl.style.opacity = dim.toFixed(3);
        }

        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${yArc.toFixed(
          2
        )}px, ${z.toFixed(2)}px) rotateY(${phiDeg.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = absSlots < 1.45 ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(tick);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && sectionRef.current
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible && rafId === null) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(tick);
              }
            },
            { rootMargin: '150px' }
          )
        : null;

    if (observer && sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    updateGeometry();
    window.addEventListener('scroll', onPageScroll, { passive: true });
    window.addEventListener('resize', updateGeometry, { passive: true });
    const stageRo =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(updateGeometry)
        : null;
    if (stageRo && stageRef.current) stageRo.observe(stageRef.current);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', onPageScroll);
      window.removeEventListener('resize', updateGeometry);
      if (stageRo) stageRo.disconnect();
      if (observer) observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [total]);

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragTotalMoveRef.current = 0;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    pointerCapturedIdRef.current = null;
    velocityRef.current = 0;
    targetPosRef.current = null;
  };

  const onPointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - dragLastXRef.current;
    const dt = Math.max(0.004, (now - dragLastTimeRef.current) / 1000);

    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
    dragTotalMoveRef.current += Math.abs(dx);

    if (dragTotalMoveRef.current > 6 && !dragMovedRef.current) {
      dragMovedRef.current = true;
      hoveredIdxRef.current = null;
      setHoveredIdx(null);
      setPlayingPreviewIdx(null);
      if (stageRef.current && e.pointerId !== undefined) {
        try {
          stageRef.current.setPointerCapture(e.pointerId);
          pointerCapturedIdRef.current = e.pointerId;
        } catch {}
      }
    }

    const pitchPx = Math.max(180, cardWidthRef.current + 16);
    const deltaSlots = -dx / pitchPx;
    posRef.current += deltaSlots;

    const instantVel = deltaSlots / dt;
    velocityRef.current = velocityRef.current * 0.45 + instantVel * 0.55;
  };

  const finishDrag = (e) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    if (
      pointerCapturedIdRef.current !== null &&
      stageRef.current &&
      e?.pointerId !== undefined
    ) {
      try {
        stageRef.current.releasePointerCapture(pointerCapturedIdRef.current);
      } catch {}
      pointerCapturedIdRef.current = null;
    }

    if (dragMovedRef.current) {
      velocityRef.current = Math.max(-4.2, Math.min(4.2, velocityRef.current));
      resumeAutoAtRef.current = performance.now() + 500;
    }
  };

  const handleCardClick = (vid, idx) => {
    if (dragMovedRef.current) return;
    const currentMod = ((posRef.current % total) + total) % total;
    const dist = Math.abs(wrapSlots(idx - currentMod, total));
    if (dist < 0.38) {
      hoveredIdxRef.current = null;
      setHoveredIdx(null);
      setPlayingPreviewIdx(null);
      onPlayVideo(vid);
    } else {
      glideToIndex(idx);
    }
  };

  const current = videoData[activeIdx] || videoData[0];

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="relative py-7 tablet:py-10 md:py-12 laptop:py-14 desktop:py-16 overflow-hidden rounded-none bg-gradient-to-b from-[#070608]/55 via-[#050508]/78 to-[#030305]/94"
    >
      <div className="max-w-7xl mx-auto px-3.5 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-11 desktop:px-12">
        <div className="flex flex-col tablet:flex-row gap-4 md:gap-6 laptop:gap-8">
          {/* Left Vertical Rail */}
          <div className="hidden tablet:flex flex-col items-center pt-4 w-8 shrink-0 z-20">
            <div className="h-14 w-[1px] bg-white/25 mb-4" />
            <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
              Featured Work
            </span>
          </div>

          {/* Main Showcase Column */}
          <div className="flex-1 min-w-0">
            {/* Mobile Section Label */}
            <div className="flex tablet:hidden items-center gap-3 mb-3">
              <span className="h-[1px] w-8 bg-white/30" />
              <span className="text-[10px] tracking-[0.28em] uppercase text-white/60">
                Featured Work
              </span>
            </div>

            {/* Monumental Roman "SHOWREEL" Backdrop */}
            <div className="relative text-center select-none">
              <div
                aria-hidden="true"
                className="pointer-events-none flex justify-center overflow-hidden -mb-[5.4vw] tablet:-mb-[4.4vw] laptop:-mb-[3.2rem]"
              >
                <span className="font-serif font-light uppercase text-[12.5vw] tablet:text-[10.5vw] laptop:text-[7.2rem] leading-[0.84] tracking-[0.06em] bg-gradient-to-b from-white/[0.17] via-white/[0.08] to-transparent bg-clip-text text-transparent whitespace-nowrap">
                  SHOWREEL
                </span>
              </div>
            </div>

            {/* True 3D Cylindrical Film-Reel Stage (shared 1150px perspective + non-overlapping tangent frames = zero z-index pop) */}
            <div
              ref={stageRef}
              onMouseEnter={() => {
                isStageHoveredRef.current = true;
              }}
              onMouseLeave={(e) => {
                isStageHoveredRef.current = false;
                finishDrag(e);
                hoveredIdxRef.current = null;
                setHoveredIdx(null);
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              style={{
                perspective: '1150px',
                perspectiveOrigin: '50% 44%',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
              }}
              className="relative z-20 w-full overflow-hidden h-[56vw] min-h-[205px] max-h-[305px] tablet:max-h-none tablet:h-[315px] laptop:h-[355px] flex items-start justify-center pt-2 tablet:pt-3 cursor-grab active:cursor-grabbing touch-pan-y select-none"
            >
              {/* Deep Obsidian Stage Floor Shadow */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 42% at 50% 78%, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.56) 55%, transparent 100%)',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] z-0"
              />

              {/* Shared 3D Coordinate Space for the Cylindrical Film Reel */}
              <div
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full h-full flex items-start justify-center"
              >
                {videoData.map((vid, idx) => {
                  const isPlayingInline = playingPreviewIdx === idx;
                  const isFront = activeIdx === idx;

                  return (
                    <div
                      key={vid.embededCode}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => {
                        if (!isDraggingRef.current && idx === activeIdxRef.current) {
                          hoveredIdxRef.current = idx;
                          setHoveredIdx(idx);
                        }
                      }}
                      onMouseLeave={() => {
                        if (hoveredIdxRef.current === idx) {
                          hoveredIdxRef.current = null;
                          setHoveredIdx(null);
                        }
                      }}
                      onClick={() => handleCardClick(vid, idx)}
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        willChange: 'transform, opacity',
                      }}
                      className="group absolute top-2 tablet:top-3 w-[390px] cursor-pointer"
                    >
                      {/* 35mm Film Frame (lightweight border instead of heavy 74px blur shadow on 3D-rotated quads) */}
                      <div className="relative w-full aspect-[16/10.2] rounded-none overflow-hidden bg-[#0b0b0f] border border-white/[0.16]">
                        {/* Top & Bottom 35mm Celluloid Film Strip Borders + Sprocket Perforations */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-black/90 via-black/70 to-transparent z-10"
                        />
                        <SprocketRow position="top" />

                        <FilmThumb vid={vid} />

                        {isPlayingInline && <HoverVideoPreview vid={vid} />}

                        {/* Atmospheric lower vignette for title & bottom sprockets */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/18 to-transparent z-10" />

                        {/* Smooth cinema spotlight falloff on angled side frames */}
                        <div
                          ref={(el) => {
                            shadeRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          style={{ opacity: 0 }}
                          className="pointer-events-none absolute inset-0 bg-[#040406] z-30"
                        />

                        {/* Subtle Play Trigger on Hover */}
                        {!isPlayingInline && isFront && (
                          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="liquid-glass-btn flex h-11 w-11 tablet:h-12 tablet:w-12 items-center justify-center rounded-none text-white shadow-2xl">
                              <FiPlay className="w-4 h-4 ml-0.5" />
                            </div>
                          </div>
                        )}

                        {/* Classical Serif Film Title + Role/Year */}
                        <div className="pointer-events-none absolute inset-x-4 min-[400px]:inset-x-5 tablet:inset-x-8 bottom-[12%] z-20 text-center">
                          <h3 className="font-serif font-normal uppercase text-[12px] min-[400px]:text-[14px] tablet:text-lg laptop:text-[1.35rem] leading-[1.1] tracking-[0.04em] bg-gradient-to-b from-white/95 via-[#dde6f0]/88 to-[#99a8ba]/68 bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] whitespace-normal break-words line-clamp-2 pb-0.5">
                            {vid.title}
                          </h3>
                          <p className="mt-0.5 font-serif text-[9.5px] min-[400px]:text-[10.5px] tablet:text-[11px] font-normal tracking-[0.05em] text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                            {vid.role || 'Director'} / {vid.year || '2024'}
                          </p>
                        </div>

                        <SprocketRow position="bottom" />
                      </div>

                      {/* Contact Grounding Shadow Seam */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'radial-gradient(ellipse 82% 100% at 50% 50%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 58%, transparent 100%)',
                        }}
                        className="pointer-events-none mx-auto -mt-1.5 h-3.5 w-[92%] z-20 relative"
                      />

                      {/* Fitted Glossy Floor Mirror Reflection */}
                      <div
                        aria-hidden="true"
                        style={{
                          WebkitMaskImage:
                            'linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.09) 42%, transparent 82%)',
                          maskImage:
                            'linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.09) 42%, transparent 82%)',
                        }}
                        className="pointer-events-none relative -mt-2 w-full h-[40px] tablet:h-[62px] laptop:h-[70px] overflow-hidden select-none"
                      >
                        <div className="w-full aspect-[16/10.2] rounded-none origin-center -scale-y-100 opacity-75 overflow-hidden bg-[#0b0b0f] relative">
                          <FilmThumb vid={vid} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent z-10" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editorial Info Row + Sharp Liquid Glass Arrow Controls (stable fixed-height caption so section never shifts during continuous reel flow) */}
            <div className="relative z-20 mt-3 pt-4 border-t border-white/15 flex flex-col tablet:flex-row tablet:items-end justify-between gap-4 tablet:gap-5">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] tracking-[0.24em] uppercase text-white/55 font-medium">
                  {current.category} • {current.year}
                </p>
                <h2 className="mt-1 font-serif text-lg min-[390px]:text-xl tablet:text-2xl md:text-3xl laptop:text-[2.1rem] desktop:text-4xl font-medium text-white tracking-[0.01em] truncate">
                  {current.title}
                </h2>
                <p className="mt-1 max-w-xl text-[11.5px] min-[390px]:text-xs md:text-[13px] desktop:text-sm text-white/65 leading-relaxed line-clamp-2 min-h-[2.3rem]">
                  {current.description}
                </p>

                <div className="mt-3.5 flex items-center justify-between tablet:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => onPlayVideo(current)}
                    className="liquid-glass-btn inline-flex items-center gap-3 rounded-none hover:bg-white hover:text-[#111114] px-4 py-2.5 text-[10px] font-semibold tracking-[0.22em] uppercase text-white transition-all duration-300"
                  >
                    <span>Watch Full Video</span>
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Mobile inline arrow switcher */}
                  <div className="flex tablet:hidden items-center gap-2 text-white/80">
                    <button
                      type="button"
                      aria-label="Previous film"
                      onClick={handlePrev}
                      className="liquid-glass-btn flex h-9 w-9 items-center justify-center rounded-none hover:bg-white hover:text-[#111114] transition"
                    >
                      <FiArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next film"
                      onClick={handleNext}
                      className="liquid-glass-btn flex h-9 w-9 items-center justify-center rounded-none hover:bg-white hover:text-[#111114] transition"
                    >
                      <FiArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Tablet / Desktop Controls */}
              <div className="hidden tablet:flex items-center gap-2.5 self-end text-white/80 shrink-0">
                <button
                  type="button"
                  aria-label="Previous film"
                  onClick={handlePrev}
                  className="liquid-glass-btn flex h-10 w-10 items-center justify-center rounded-none hover:bg-white hover:text-[#111114] transition"
                >
                  <FiArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next film"
                  onClick={handleNext}
                  className="liquid-glass-btn flex h-10 w-10 items-center justify-center rounded-none hover:bg-white hover:text-[#111114] transition"
                >
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedWork;
