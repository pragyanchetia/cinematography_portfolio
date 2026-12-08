'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { videoData } from '@/data/dataContext';
import { FiArrowLeft, FiArrowRight, FiPlay } from 'react-icons/fi';

const SPROCKET_COUNT = 13;

const SprocketRow = ({ position = 'top' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-x-[4.5%] z-20 flex items-center justify-between ${
      position === 'top' ? 'top-[3.8%]' : 'bottom-[3.8%]'
    }`}
  >
    {Array.from({ length: SPROCKET_COUNT }).map((_, i) => {
      const t = i / (SPROCKET_COUNT - 1);
      const arch = 4 * t * (1 - t);
      const offsetPx = position === 'top' ? -arch * 8.5 : arch * 8.5;
      return (
        <span
          key={i}
          style={{ transform: `translateY(${offsetPx.toFixed(1)}px)` }}
          className="block w-2.5 h-3 tablet:w-3.5 tablet:h-4 laptop:w-[17px] laptop:h-[19px] rounded-[3px] bg-[#070709] shadow-[inset_0_1px_2px_rgba(255,255,255,0.16)]"
        />
      );
    })}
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

const wrapDeg = (deg) => ((deg + 180) % 360 + 360) % 360 - 180;

const FeaturedWork = ({ onPlayVideo }) => {
  const total = videoData.length;
  const stepDeg = 360 / total;

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [playingPreviewIdx, setPlayingPreviewIdx] = useState(null);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const shadeRefs = useRef([]);
  const hoverTimerRef = useRef(null);

  // Continuous horizontal cylindrical state (60/120fps GPU animation)
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const targetAngleRef = useRef(null);
  const autoSpeedMixRef = useRef(1);
  const resumeAutoAtRef = useRef(0);

  const isStageHoveredRef = useRef(false);
  const hoveredIdxRef = useRef(null);
  const hoverMixRef = useRef(new Array(total).fill(0));

  const isDraggingRef = useRef(false);
  const pointerCapturedIdRef = useRef(null);
  const dragLastXRef = useRef(0);
  const dragTotalMoveRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const dragMovedRef = useRef(false);
  const radiusXRef = useRef(460);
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
    }, 140);

    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, [hoveredIdx]);

  const glideToIndex = useCallback(
    (index) => {
      const desired = index * stepDeg;
      const currentMod = ((angleRef.current % 360) + 360) % 360;
      const diff = wrapDeg(desired - currentMod);
      velocityRef.current = 0;
      targetAngleRef.current = angleRef.current + diff;
      resumeAutoAtRef.current = performance.now() + 2500;
    },
    [stepDeg]
  );

  const snapToNearest = useCallback(() => {
    const nearestSlot = Math.round(angleRef.current / stepDeg);
    targetAngleRef.current = nearestSlot * stepDeg;
    resumeAutoAtRef.current = performance.now() + 2200;
  }, [stepDeg]);

  const handlePrev = () => {
    const nextIdx = (activeIdxRef.current - 1 + total) % total;
    glideToIndex(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (activeIdxRef.current + 1) % total;
    glideToIndex(nextIdx);
  };

  useEffect(() => {
    let rafId = null;
    let isVisible = true;
    let lastTime = performance.now();
    let stageWidth = stageRef.current ? stageRef.current.offsetWidth : 1040;
    const VISUAL_SLOT_DEG = 40; // Fixed 40° visual spacing so 3-card stage stays crisp at any video count
    const AUTO_DEG_PER_SEC = stepDeg / 5.0; // Consistent 5s auto-advance per film

    const updateStageWidth = () => {
      if (stageRef.current) {
        stageWidth = stageRef.current.offsetWidth;
        radiusXRef.current = Math.min(stageWidth * 0.4, 430);
      }
    };

    const tick = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const anyHovered =
        isStageHoveredRef.current || hoveredIdxRef.current !== null;

      if (!isDraggingRef.current) {
        const snapVel = 18 * (stepDeg / 40);
        if (Math.abs(velocityRef.current) > 0.2) {
          angleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-dt * 4.5);
          if (Math.abs(velocityRef.current) < snapVel) {
            velocityRef.current = 0;
            snapToNearest();
          }
        } else if (targetAngleRef.current !== null) {
          const remaining = targetAngleRef.current - angleRef.current;
          if (Math.abs(remaining) < 0.12) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += remaining * Math.min(1, dt * 7.0);
          }
        } else {
          const paused = anyHovered || now < resumeAutoAtRef.current;
          const desiredSpeed = paused ? 0 : 1;
          autoSpeedMixRef.current +=
            (desiredSpeed - autoSpeedMixRef.current) * Math.min(1, dt * 4.5);
          angleRef.current += AUTO_DEG_PER_SEC * autoSpeedMixRef.current * dt;
        }
      }

      const normalized = ((angleRef.current % 360) + 360) % 360;
      const nearest =
        ((Math.round(normalized / stepDeg) % total) + total) % total;
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIdx(nearest);
      }

      const radiusX = radiusXRef.current;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const targetHover = hoveredIdxRef.current === i ? 1 : 0;
        const prevHover = hoverMixRef.current[i] ?? 0;
        hoverMixRef.current[i] =
          prevHover + (targetHover - prevHover) * Math.min(1, dt * 8.5);
        const hMix = hoverMixRef.current[i];

        const relSlots = wrapDeg(i * stepDeg - normalized) / stepDeg;
        const relDeg = relSlots * VISUAL_SLOT_DEG;
        const absDeg = Math.abs(relDeg);

        // Only front card and immediate left/right peeking side cards are visible (matches Filmnotec reference)
        if (absDeg > 68 && hMix < 0.01) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          continue;
        }

        const rad = (relDeg * Math.PI) / 180;
        const cos = Math.max(0, Math.cos(rad));
        const sin = Math.sin(rad);

        const x = sin * radiusX;
        const rotY = -sin * 46 * (1 - 0.35 * hMix);
        const baseScale = 0.64 + 0.36 * Math.pow(cos, 1.35);
        const scale = baseScale + 0.045 * hMix;

        // Keep video cards 100% solid opaque (never see-through); darken angled side cards via opaque black shade
        const shadeEl = shadeRefs.current[i];
        if (shadeEl) {
          const dim = Math.max(0, (1 - Math.pow(cos, 1.35)) * 0.6 * (1 - hMix));
          shadeEl.style.opacity = dim.toFixed(3);
        }

        el.style.visibility = 'visible';
        el.style.transform = `perspective(1350px) translate3d(${x.toFixed(
          2
        )}px, 0px, 0px) scale(${scale.toFixed(3)}) rotateY(${rotY.toFixed(
          2
        )}deg)`;
        el.style.opacity = '1';
        el.style.zIndex = String(Math.round(cos * 100 + hMix * 30));
        el.style.pointerEvents = absDeg < 54 ? 'auto' : 'none';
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

    updateStageWidth();
    window.addEventListener('resize', updateStageWidth, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', updateStageWidth);
      if (observer) observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [snapToNearest, stepDeg, total]);

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragTotalMoveRef.current = 0;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    pointerCapturedIdRef.current = null;
    velocityRef.current = 0;
    targetAngleRef.current = null;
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
      if (stageRef.current && e.pointerId !== undefined) {
        try {
          stageRef.current.setPointerCapture(e.pointerId);
          pointerCapturedIdRef.current = e.pointerId;
        } catch {}
      }
    }

    const degPerPx =
      (stepDeg / 40) * (180 / Math.PI / Math.max(240, radiusXRef.current));
    const deltaDeg = -dx * degPerPx;
    angleRef.current += deltaDeg;

    const instantVel = deltaDeg / dt;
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
      const idleMs = performance.now() - dragLastTimeRef.current;
      const snapVel = 18 * (stepDeg / 40);
      const maxVel = 260 * (stepDeg / 40);
      if (idleMs > 90 || Math.abs(velocityRef.current) < snapVel) {
        velocityRef.current = 0;
        snapToNearest();
      } else {
        velocityRef.current = Math.max(-maxVel, Math.min(maxVel, velocityRef.current));
      }
      resumeAutoAtRef.current = performance.now() + 2400;
    }
  };

  const handleCardClick = (vid, idx) => {
    if (dragMovedRef.current) return;
    if (idx === activeIdxRef.current) {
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
      className="relative py-12 tablet:py-16 overflow-hidden rounded-3xl bg-gradient-to-b from-[#0c090a]/20 via-[#090708]/42 to-[#060506]/74"
    >
      {/* Barrel-Curved 35mm SVG Clip Path */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="filmBarrelClip" clipPathUnits="objectBoundingBox">
            <path d="M 0.018,0.048 Q 0.5,-0.032 0.982,0.048 Q 1.014,0.5 0.982,0.952 Q 0.5,1.032 0.018,0.952 Q -0.014,0.5 0.018,0.048 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="max-w-7xl mx-auto px-4 tablet:px-8 laptop:px-14">
        <div className="flex flex-col tablet:flex-row gap-6 laptop:gap-10">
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

            {/* Monumental Roman "SHOWREEL" Backdrop (scaled slightly smaller) */}
            <div className="relative text-center select-none">
              <div
                aria-hidden="true"
                className="pointer-events-none flex justify-center overflow-hidden -mb-[5.8vw] tablet:-mb-[4.8vw] laptop:-mb-[3.6rem]"
              >
                <span className="font-serif font-light uppercase text-[13vw] tablet:text-[11.5vw] laptop:text-[7.8rem] leading-[0.84] tracking-[0.06em] bg-gradient-to-b from-white/[0.17] via-white/[0.08] to-transparent bg-clip-text text-transparent whitespace-nowrap">
                  SHOWREEL
                </span>
              </div>
            </div>

            {/* Horizontal 3D Cylindrical Barrel Film-Strip Stage + Glossy Floor Reflection */}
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
              className="relative z-20 w-full h-[245px] tablet:h-[355px] laptop:h-[410px] flex items-start justify-center pt-2 tablet:pt-3 cursor-grab active:cursor-grabbing touch-pan-y select-none"
            >
              {/* Deep Obsidian Stage Floor Shadow */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 68% 42% at 50% 78%, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.55) 55%, transparent 100%)',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] z-0"
              />

              <div className="relative w-full h-full flex items-start justify-center">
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
                      style={{ willChange: 'transform, opacity' }}
                      className="group absolute top-2 tablet:top-3 w-[74vw] tablet:w-[53vw] laptop:w-[515px] cursor-pointer"
                    >
                      {/* Main Barrel-Curved 35mm Film Frame */}
                      <div
                        style={{ clipPath: 'url(#filmBarrelClip)' }}
                        className="relative w-full aspect-[16/10.2] overflow-hidden bg-[#0c0c10] shadow-[0_32px_90px_rgba(0,0,0,0.95)]"
                      >
                        <SprocketRow position="top" />

                        <div className="pointer-events-none absolute inset-x-0 top-0 h-[15%] bg-gradient-to-b from-black/55 to-transparent z-10" />

                        <FilmThumb vid={vid} />

                        {isPlayingInline && <HoverVideoPreview vid={vid} />}

                        {/* Atmospheric lower vignette for title legibility */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/15 z-10" />

                        {/* Solid dark cinema lighting shade for angled side cards (keeps cards 100% non-transparent) */}
                        <div
                          ref={(el) => {
                            shadeRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          style={{ opacity: 0 }}
                          className="pointer-events-none absolute inset-0 bg-[#050508] z-30"
                        />

                        {/* Subtle Play Trigger on Hover when not yet streaming */}
                        {!isPlayingInline && isFront && (
                          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 border border-white/30 text-white shadow-2xl">
                              <FiPlay className="w-5 h-5 ml-0.5" />
                            </div>
                          </div>
                        )}

                        {/* Classical Serif Film Title + Role/Year — fits thumbnail cleanly & wraps multi-line when long */}
                        <div className="pointer-events-none absolute inset-x-7 tablet:inset-x-11 bottom-[11.5%] z-20 text-center">
                          <h3 className="font-serif font-normal uppercase text-base tablet:text-2xl laptop:text-[1.7rem] leading-[1.1] tracking-[0.04em] bg-gradient-to-b from-white/95 via-[#dde6f0]/88 to-[#99a8ba]/68 bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] whitespace-normal break-words pb-0.5">
                            {vid.title}
                          </h3>
                          <p className="mt-1 font-serif text-[11px] tablet:text-xs font-normal tracking-[0.05em] text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                            {vid.role || 'Director'} / {vid.year || '2024'}
                          </p>
                        </div>

                        <SprocketRow position="bottom" />
                      </div>

                      {/* Contact Grounding Shadow Seam directly under curved bottom edge */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'radial-gradient(ellipse 82% 100% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 58%, transparent 100%)',
                        }}
                        className="pointer-events-none mx-auto -mt-2 h-5 w-[92%] z-20 relative"
                      />

                      {/* Glossy Floor Mirror Reflection (upside-down sprockets, frame & serif title fading into black) */}
                      <div
                        aria-hidden="true"
                        style={{
                          WebkitMaskImage:
                            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.14) 38%, transparent 78%)',
                          maskImage:
                            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.14) 38%, transparent 78%)',
                        }}
                        className="pointer-events-none relative -mt-3.5 w-full h-[64px] tablet:h-[96px] laptop:h-[112px] overflow-hidden select-none"
                      >
                        <div
                          style={{ clipPath: 'url(#filmBarrelClip)' }}
                          className="w-full aspect-[16/10.2] origin-center -scale-y-100 blur-[0.7px] brightness-75 overflow-hidden bg-[#0c0c10] relative"
                        >
                          <FilmThumb vid={vid} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent z-10" />
                          <div className="absolute inset-x-7 tablet:inset-x-11 bottom-[11.5%] z-20 text-center">
                            <span className="block font-serif font-normal uppercase text-base tablet:text-2xl laptop:text-[1.7rem] leading-[1.1] tracking-[0.04em] text-white/65 whitespace-normal break-words">
                              {vid.title}
                            </span>
                          </div>
                          <SprocketRow position="bottom" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editorial Info Row + Arrow Controls */}
            <div className="relative z-20 mt-2 pt-4 border-t border-white/10 flex flex-col tablet:flex-row tablet:items-end justify-between gap-5">
              <div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-white/50 font-medium">
                  {current.category} • {current.year}
                </p>
                <h2 className="mt-1 font-serif text-2xl tablet:text-4xl font-medium text-white tracking-[0.01em]">
                  {current.title}
                </h2>
                <p className="mt-1 max-w-xl text-xs tablet:text-sm text-white/60 leading-relaxed min-h-[2rem]">
                  {current.description}
                </p>

                <button
                  type="button"
                  onClick={() => onPlayVideo(current)}
                  className="mt-3 inline-flex items-center gap-3 rounded-sm bg-white/[0.08] hover:bg-white hover:text-[#111114] border border-white/15 px-4 py-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-white transition-all duration-300"
                >
                  <span>View Film</span>
                  <FiArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Right Controls: Clean Arrow Switcher */}
              <div className="flex items-center gap-3 self-end text-white/70">
                <button
                  type="button"
                  aria-label="Previous film"
                  onClick={handlePrev}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-white hover:text-[#111114] transition"
                >
                  <FiArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next film"
                  onClick={handleNext}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-white hover:text-[#111114] transition"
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
