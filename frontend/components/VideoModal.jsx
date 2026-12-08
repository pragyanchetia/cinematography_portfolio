'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { HiX } from 'react-icons/hi';
import {
  FiPlay,
  FiPause,
  FiVolume2,
  FiVolumeX,
  FiMaximize,
  FiMinimize,
  FiRotateCcw,
  FiRotateCw,
} from 'react-icons/fi';

const SPEEDS = [1, 1.25, 1.5, 2];

const formatTime = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const CustomDrivePlayer = ({ driveId, title }) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const hideControlsTimer = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  const revealControls = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2600);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
    revealControls();
  }, [revealControls]);

  const skipBy = useCallback(
    (delta) => {
      const v = videoRef.current;
      if (!v || !Number.isFinite(v.duration)) return;
      v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + delta));
      revealControls();
    },
    [revealControls]
  );

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    revealControls();
  }, [revealControls]);

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    const v = videoRef.current;
    setVolume(val);
    if (v) {
      v.volume = val;
      v.muted = val === 0;
      setIsMuted(val === 0);
    }
    revealControls();
  };

  const cycleSpeed = () => {
    const nextIdx = (speedIdx + 1) % SPEEDS.length;
    setSpeedIdx(nextIdx);
    if (videoRef.current) {
      videoRef.current.playbackRate = SPEEDS[nextIdx];
    }
    revealControls();
  };

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
    revealControls();
  }, [revealControls]);

  const seekFromPointer = (clientX) => {
    const bar = progressBarRef.current;
    const v = videoRef.current;
    if (!bar || !v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    v.currentTime = ratio * v.duration;
    setCurrentTime(v.currentTime);
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    };
  }, []);

  useEffect(() => {
    const handleKeys = (e) => {
      if (
        e.target &&
        ['INPUT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName) &&
        e.key === ' '
      ) {
        return;
      }
      if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        skipBy(-5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        skipBy(5);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [togglePlay, skipBy, toggleMute, toggleFullscreen]);

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (isPlaying) setShowControls(false);
      }}
      className="relative w-full aspect-video bg-black select-none group overflow-hidden"
    >
      <video
        ref={videoRef}
        src={`/api/video/${driveId}`}
        autoPlay
        playsInline
        preload="auto"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          if (v.buffered.length > 0 && v.duration > 0) {
            const end = v.buffered.end(v.buffered.length - 1);
            setBufferedPct(Math.min(100, (end / v.duration) * 100));
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
          revealControls();
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        aria-label={title}
        className="h-full w-full object-contain bg-black cursor-pointer"
      />

      {/* Center Buffering Ring or Paused Play Trigger */}
      {isBuffering ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-12 rounded-full border-2 border-white/20 border-t-white animate-spin" />
        </div>
      ) : (
        !isPlaying && (
          <button
            type="button"
            aria-label="Play video"
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/25 transition"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#121217]/85 border border-white/30 text-white shadow-[0_12px_40px_rgba(0,0,0,0.65)] hover:scale-105 transition-transform">
              <FiPlay className="w-6 h-6 ml-1" />
            </span>
          </button>
        )
      )}

      {/* Custom Cinema Control Bar */}
      <div
        className={`absolute inset-x-0 bottom-0 pt-10 pb-3 px-4 tablet:px-5 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-300 ${
          showControls || !isPlaying
            ? 'opacity-100'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Interactive Scrubber Timeline */}
        <div
          ref={progressBarRef}
          role="slider"
          aria-label="Seek timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onPointerDown={(e) => {
            seekFromPointer(e.clientX);
            const onMove = (ev) => seekFromPointer(ev.clientX);
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          }}
          className="group/bar relative h-4 flex items-center cursor-pointer mb-2"
        >
          <div className="relative w-full h-1 group-hover/bar:h-1.5 bg-white/20 rounded-full overflow-hidden transition-all">
            {/* Buffered Range */}
            <div
              style={{ width: `${bufferedPct}%` }}
              className="absolute inset-y-0 left-0 bg-white/30 rounded-full"
            />
            {/* Played Progress */}
            <div
              style={{ width: `${progressPct}%` }}
              className="absolute inset-y-0 left-0 bg-white rounded-full"
            />
          </div>
          {/* Playhead Thumb */}
          <span
            style={{ left: `${progressPct}%` }}
            className="absolute -translate-x-1/2 h-3 w-3 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] scale-0 group-hover/bar:scale-100 transition-transform"
          />
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2.5 tablet:gap-3.5">
            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={togglePlay}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#111114] hover:bg-white/90 transition"
            >
              {isPlaying ? (
                <FiPause className="w-3.5 h-3.5" />
              ) : (
                <FiPlay className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              aria-label="Rewind 10 seconds"
              onClick={() => skipBy(-10)}
              className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              aria-label="Forward 10 seconds"
              onClick={() => skipBy(10)}
              className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
            >
              <FiRotateCw className="w-3.5 h-3.5" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                onClick={toggleMute}
                className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
              >
                {isMuted || volume === 0 ? (
                  <FiVolumeX className="w-4 h-4" />
                ) : (
                  <FiVolume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                aria-label="Volume"
                onChange={handleVolumeChange}
                className="hidden tablet:block w-16 h-1 accent-white bg-white/25 rounded-lg cursor-pointer"
              />
            </div>

            {/* Mono Timecode */}
            <span className="font-mono text-[11px] tracking-wider text-white/75">
              {formatTime(currentTime)}{' '}
              <span className="text-white/35">/</span> {formatTime(duration)}
            </span>
          </div>

          {/* Right Controls: Speed + Fullscreen */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleSpeed}
              className="rounded-md border border-white/15 bg-white/[0.08] hover:bg-white/15 px-2 py-1 font-mono text-[10px] tracking-wider text-white/85 transition"
            >
              {SPEEDS[speedIdx]}x
            </button>

            <button
              type="button"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={toggleFullscreen}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            >
              {isFullscreen ? (
                <FiMinimize className="w-4 h-4" />
              ) : (
                <FiMaximize className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const VideoModal = ({ video, onClose }) => {
  useEffect(() => {
    if (!video) return;

    // Pause full-page background video while modal is active so GPU decodes a single stream
    window.dispatchEvent(
      new CustomEvent('portfolio:modal-state', { detail: { open: true } })
    );

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      window.dispatchEvent(
        new CustomEvent('portfolio:modal-state', { detail: { open: false } })
      );
    };
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      data-testid="overlay"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07070a]/92 p-3 tablet:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: video.isShort
            ? 'min(92vw, 420px, calc((92dvh - 7.5rem) * 9 / 16))'
            : 'min(94vw, 920px, calc((92dvh - 7.5rem) * 16 / 9))',
          maxHeight: '92dvh',
        }}
        className="relative w-full flex flex-col rounded-2xl bg-[#141112] border border-[#f6f2ec]/15 shadow-[0_30px_100px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="shrink-0 flex items-center justify-between gap-4 px-4 tablet:px-6 py-3 border-b border-white/10 bg-[#18181d]">
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/50 block">
              {video.category} {video.year ? `• ${video.year}` : ''}
            </span>
            <h3 className="font-display text-sm tablet:text-base font-semibold text-white tracking-wide mt-0.5 truncate">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close video player"
            onClick={onClose}
            className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white hover:text-black transition"
          >
            <HiX className="w-4 h-4" />
          </button>
        </div>

        {/* Custom Google Drive Cinema Player (or YouTube fallback for legacy items) */}
        {video.driveId ? (
          <CustomDrivePlayer driveId={video.driveId} title={video.title} />
        ) : (
          <div
            className={`relative w-full ${
              video.isShort ? 'aspect-[9/16]' : 'aspect-video'
            } bg-black min-h-0`}
          >
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${video.embededCode}?${
                video.embedSi ? `si=${encodeURIComponent(video.embedSi)}&` : ''
              }autoplay=1&rel=0&modestbranding=1`}
              title={video.title || 'YouTube video player'}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        )}

        {video.description && (
          <div className="shrink-0 px-4 tablet:px-6 py-2.5 text-xs text-white/65 bg-[#141418] border-t border-white/5 line-clamp-2">
            {video.description}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoModal;
