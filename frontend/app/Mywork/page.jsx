'use client';

import { useState } from 'react';
import Nav from '@/components/Navbar';
import Footer from '@/components/Footer';
import VideoModal from '@/components/VideoModal';
import { videoData } from '@/data/dataContext';
import { FiPlay, FiArrowUp } from 'react-icons/fi';

const ThumbImage = ({ video }) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [src, setSrc] = useState(
    video.isShort
      ? `https://i.ytimg.com/vi/${video.embededCode}/oar2.jpg`
      : `https://img.youtube.com/vi/${video.embededCode}/maxresdefault.jpg`
  );

  if (video.driveId) {
    if (thumbFailed) {
      return (
        <video
          src={`/api/video/${video.driveId}#t=1.5`}
          preload="metadata"
          muted
          playsInline
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 pointer-events-none"
        />
      );
    }
    return (
      <img
        src={`/api/thumbnail/${video.driveId}`}
        alt={video.title}
        onError={() => setThumbFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    );
  }

  return (
    <img
      src={src}
      alt={video.title}
      onLoad={(e) => {
        if (
          e.currentTarget.naturalWidth <= 120 &&
          src.includes('maxresdefault')
        ) {
          setSrc(
            `https://img.youtube.com/vi/${video.embededCode}/hqdefault.jpg`
          );
        }
      }}
      onError={() => {
        if (src.includes('oar2')) {
          setSrc(`https://i.ytimg.com/vi/${video.embededCode}/hq2.jpg`);
        } else if (src.includes('maxresdefault')) {
          setSrc(
            `https://img.youtube.com/vi/${video.embededCode}/hqdefault.jpg`
          );
        }
      }}
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
    />
  );
};

const Page = () => {
  const [activeCat, setActiveCat] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState(null);

  const categories = ['All', ...new Set(videoData.map((vid) => vid.category))];

  const videos =
    activeCat === 'All'
      ? videoData
      : videoData.filter((vid) => vid.category === activeCat);

  return (
    <div className="min-h-screen bg-transparent text-[#f6f2ec] flex flex-col justify-between">
      <Nav />

      <main className="max-w-7xl w-full mx-auto px-3 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-12 desktop:px-14 pt-[4.5rem] min-[390px]:pt-20 md:pt-28 laptop:pt-32 desktop:pt-36 pb-14 tablet:pb-20 laptop:pb-24">
        {/* Page Header */}
        <div className="liquid-glass-panel p-4 min-[390px]:p-5 tablet:p-7 md:p-8 laptop:p-10 mb-6 tablet:mb-9 laptop:mb-12 flex flex-col laptop:flex-row laptop:items-end justify-between gap-5 tablet:gap-7 laptop:gap-8">
          <div>
            <span className="text-[9.5px] tablet:text-[10px] tracking-[0.26em] tablet:tracking-[0.28em] uppercase text-white/55 block mb-2">
              Complete Filmography &amp; Archive
            </span>
            <h1 className="font-display text-[1.85rem] min-[390px]:text-3xl tablet:text-5xl laptop:text-6xl font-bold tracking-tight text-white">
              Selected Works
            </h1>
          </div>

          {/* Sharp Liquid Glass Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 tablet:gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-none px-3 tablet:px-3.5 laptop:px-4 py-1.5 tablet:py-2 text-[10.5px] tablet:text-xs font-medium uppercase tracking-[0.13em] tablet:tracking-[0.14em] transition-all duration-200 ${
                  activeCat === cat
                    ? 'bg-white text-[#111114] shadow-[0_4px_16px_rgba(255,255,255,0.2)]'
                    : 'liquid-glass-btn text-white/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Video Archive Grid — 1-Col Mobile -> 2-Col iPad -> 3-Col Laptop & Desktop */}
        <div className="grid grid-cols-1 tablet:grid-cols-2 laptop:grid-cols-3 gap-4 tablet:gap-5 laptop:gap-6 desktop:gap-7">
          {videos.map((video, idx) => (
            <article
              key={video.embededCode}
              data-testid="openOverlay"
              onClick={() => setSelectedVideo(video)}
              className="liquid-glass-card group rounded-none overflow-hidden transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <ThumbImage video={video} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                <span className="liquid-glass-btn absolute top-3 left-3 rounded-none px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-white/90">
                  {video.category}
                </span>

                <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:opacity-100 transition">
                  <div className="liquid-glass-btn flex h-12 w-12 items-center justify-center rounded-none text-white group-hover:bg-white group-hover:text-[#111114] group-hover:scale-110 transition-all duration-300">
                    <FiPlay className="w-5 h-5 ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-4 tablet:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/45 mb-1.5">
                    <span>#{String(idx + 1).padStart(2, '0')}</span>
                    <span>{video.year || '2024'}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-white group-hover:text-white/90">
                    {video.title}
                  </h2>
                  {video.description && (
                    <p className="mt-2 text-xs text-white/60 leading-relaxed line-clamp-2">
                      {video.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/55 group-hover:text-white transition">
                  <span>{video.role || 'Director'}</span>
                  <span>Watch Full Video →</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Sharp Liquid Glass Back to Top */}
        <div className="mt-12 tablet:mt-16 flex justify-end">
          <a
            href="#"
            className="liquid-glass-btn inline-flex items-center gap-2 rounded-none hover:bg-white hover:text-[#111114] px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-white/85 transition"
          >
            <span>Back to Top</span>
            <FiArrowUp className="w-3.5 h-3.5" />
          </a>
        </div>
      </main>

      <Footer />

      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
};

export default Page;
