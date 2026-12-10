'use client';

import { useState } from 'react';
import Link from 'next/link';
import { videoData } from '@/data/dataContext';
import { FiArrowRight, FiPlay } from 'react-icons/fi';

const categories = [
  'All',
  'Short Film',
  'Music Video',
  'Promo',
  'Shorts',
  'Special',
];

const CardThumb = ({ vid }) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [ytSrc, setYtSrc] = useState(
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
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
        />
      );
    }
    return (
      <img
        src={`/api/thumbnail/${vid.driveId}`}
        alt={vid.title}
        onError={() => setThumbFailed(true)}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
    );
  }

  return (
    <img
      src={ytSrc}
      alt={vid.title}
      onLoad={(e) => {
        if (
          e.currentTarget.naturalWidth <= 120 &&
          ytSrc.includes('maxresdefault')
        ) {
          setYtSrc(`https://img.youtube.com/vi/${vid.embededCode}/hqdefault.jpg`);
        }
      }}
      onError={() => {
        if (ytSrc.includes('oar2')) {
          setYtSrc(`https://i.ytimg.com/vi/${vid.embededCode}/hq2.jpg`);
        } else if (ytSrc.includes('maxresdefault')) {
          setYtSrc(`https://img.youtube.com/vi/${vid.embededCode}/hqdefault.jpg`);
        } else if (ytSrc.includes('hqdefault') || ytSrc.includes('hq2')) {
          setYtSrc(`https://img.youtube.com/vi/${vid.embededCode}/0.jpg`);
        }
      }}
      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  );
};

const MyWork = ({ onPlayVideo }) => {
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered =
    activeCategory === 'All'
      ? videoData.slice(0, 6)
      : videoData.filter((v) => v.category === activeCategory).slice(0, 6);

  return (
    <section
      id="work"
      className="relative py-8 tablet:py-12 md:py-14 laptop:py-16 desktop:py-20 px-3.5 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-12 desktop:px-14 max-w-7xl mx-auto"
    >
      <div className="flex flex-col tablet:flex-row gap-4 md:gap-6 laptop:gap-10">
        {/* Left Vertical Rail */}
        <div className="hidden tablet:flex flex-col items-center pt-2 w-7 laptop:w-8 shrink-0">
          <div className="h-12 laptop:h-14 w-[1px] bg-white/25 mb-3.5" />
          <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
            Archive
          </span>
        </div>

        <div className="flex-1 min-w-0">
          {/* Mobile Section Label */}
          <div className="flex tablet:hidden items-center gap-3 mb-2.5">
            <span className="h-[1px] w-7 bg-white/30" />
            <span className="text-[10px] tracking-[0.28em] uppercase text-white/60">
              Archive
            </span>
          </div>

          {/* Header + Filter Bar + ALL WORK CTA */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 tablet:mb-8 laptop:mb-10">
            <div>
              <span className="text-[9.5px] tablet:text-[10px] tracking-[0.24em] tablet:tracking-[0.26em] uppercase text-white/50 block mb-1.5 tablet:mb-2">
                Frames &amp; Chronicles
              </span>
              <h2 className="font-serif text-[1.85rem] min-[390px]:text-3xl tablet:text-4xl laptop:text-[2.85rem] desktop:text-5xl font-medium text-white tracking-[0.01em]">
                Visual Anthology
              </h2>

              <div className="mt-3.5 tablet:mt-4 laptop:mt-5 flex flex-wrap items-center gap-y-1.5 text-[10px] tablet:text-[10.5px] laptop:text-[11px] uppercase tracking-[0.14em] tablet:tracking-[0.18em] laptop:tracking-[0.2em]">
                {categories.map((cat, idx) => (
                  <div key={cat} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`py-1 transition-colors duration-200 ${
                        activeCategory === cat
                          ? 'text-white font-semibold'
                          : 'text-white/50 hover:text-white/85'
                      }`}
                    >
                      {cat}
                    </button>
                    {idx < categories.length - 1 && (
                      <span className="mx-1.5 min-[390px]:mx-2 tablet:mx-2.5 laptop:mx-3 text-white/20">
                        |
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/Mywork"
              className="liquid-glass-btn shrink-0 self-start md:self-end inline-flex items-center gap-2.5 tablet:gap-3 rounded-none hover:bg-white hover:text-[#111114] px-3.5 tablet:px-4 py-2 tablet:py-2.5 text-[10px] font-semibold tracking-[0.2em] tablet:tracking-[0.22em] uppercase text-white transition"
            >
              <span>All Work</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 1-Col Mobile -> 2-Col iPad -> 3-Col Laptop & Desktop Grid */}
          <div className="grid grid-cols-1 tablet:grid-cols-2 laptop:grid-cols-3 gap-3.5 min-[390px]:gap-4 md:gap-5 laptop:gap-5">
            {filtered.map((vid) => (
              <div
                key={vid.embededCode}
                data-testid="overlay"
                onClick={() => onPlayVideo && onPlayVideo(vid)}
                className="liquid-glass-card group relative overflow-hidden rounded-none transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <CardThumb vid={vid} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-black/20 to-transparent opacity-80 group-hover:opacity-65 transition" />
                  <div className="liquid-glass-btn absolute top-2.5 right-2.5 tablet:top-3 tablet:right-3 flex h-8 w-8 tablet:h-9 tablet:w-9 items-center justify-center rounded-none text-white group-hover:bg-white group-hover:text-[#111114] transition">
                    <FiPlay className="w-3 h-3 tablet:w-3.5 tablet:h-3.5 ml-0.5" />
                  </div>
                </div>

                <div className="p-3.5 tablet:p-4">
                  <span className="text-[9.5px] tablet:text-[10px] tracking-[0.2em] tablet:tracking-[0.22em] uppercase text-white/50 block">
                    {vid.category} • {vid.year}
                  </span>
                  <h3 className="mt-1 font-display text-[15px] tablet:text-base font-semibold text-white group-hover:text-white/90 truncate">
                    {vid.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MyWork;
