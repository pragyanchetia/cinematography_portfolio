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
      className="relative py-14 tablet:py-20 px-4 tablet:px-8 laptop:px-14 max-w-7xl mx-auto"
    >
      <div className="flex flex-col tablet:flex-row gap-6 laptop:gap-10">
        {/* Left Vertical Rail */}
        <div className="hidden tablet:flex flex-col items-center pt-2 w-8 shrink-0">
          <div className="h-14 w-[1px] bg-white/25 mb-4" />
          <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
            Archive
          </span>
        </div>

        <div className="flex-1">
          {/* Header + Filter Bar + ALL WORK CTA */}
          <div className="flex flex-col laptop:flex-row laptop:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[10px] tracking-[0.26em] uppercase text-white/45 block mb-2">
                Frames &amp; Chronicles
              </span>
              <h2 className="font-serif text-3xl tablet:text-5xl font-medium text-white tracking-[0.01em]">
                Visual Anthology
              </h2>

              <div className="mt-5 flex flex-wrap items-center gap-y-2 text-[11px] uppercase tracking-[0.2em]">
                {categories.map((cat, idx) => (
                  <div key={cat} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`transition-colors duration-200 ${
                        activeCategory === cat
                          ? 'text-white font-semibold'
                          : 'text-white/45 hover:text-white/80'
                      }`}
                    >
                      {cat}
                    </button>
                    {idx < categories.length - 1 && (
                      <span className="mx-3 text-white/20">|</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/Mywork"
              className="self-start laptop:self-end inline-flex items-center gap-3 rounded-sm bg-white/[0.07] hover:bg-white hover:text-[#111114] border border-white/15 px-4 py-2.5 text-[10px] font-semibold tracking-[0.22em] uppercase text-white transition"
            >
              <span>All Work</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Compact 3-Column Editorial Grid */}
          <div className="grid grid-cols-1 tablet:grid-cols-2 laptop:grid-cols-3 gap-5">
            {filtered.map((vid) => (
              <div
                key={vid.embededCode}
                data-testid="overlay"
                onClick={() => onPlayVideo && onPlayVideo(vid)}
                className="group relative overflow-hidden rounded-md bg-[#131011]/78 backdrop-blur-sm border border-[#f6f2ec]/15 hover:border-[#e6bfa3]/40 transition-colors cursor-pointer shadow-[0_16px_40px_rgba(0,0,0,0.42)]"
              >
                <div className="relative aspect-video overflow-hidden bg-black">
                  <CardThumb vid={vid} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-black/20 to-transparent opacity-80 group-hover:opacity-65 transition" />
                  <div className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 border border-white/20 text-white group-hover:bg-white group-hover:text-[#111114] transition">
                    <FiPlay className="w-3.5 h-3.5 ml-0.5" />
                  </div>
                </div>

                <div className="p-4">
                  <span className="text-[10px] tracking-[0.22em] uppercase text-white/45 block">
                    {vid.category} • {vid.year}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-white group-hover:text-white/90 truncate">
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
