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
    <div className="min-h-screen bg-transparent text-[#f2f2f3] flex flex-col justify-between">
      <Nav />

      <main className="max-w-7xl w-full mx-auto px-4 tablet:px-8 laptop:px-14 pt-32 tablet:pt-40 pb-24">
        {/* Page Header */}
        <div className="border-b border-white/10 pb-10 flex flex-col laptop:flex-row laptop:items-end justify-between gap-8">
          <div>
            <span className="text-[10px] tracking-[0.28em] uppercase text-white/45 block mb-3">
              Complete Filmography &amp; Archive
            </span>
            <h1 className="font-display text-4xl tablet:text-6xl font-bold tracking-tight text-white">
              Selected Works
            </h1>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-all duration-200 ${
                  activeCat === cat
                    ? 'bg-white text-[#111114]'
                    : 'bg-white/[0.06] text-white/70 border border-white/10 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Video Archive Grid */}
        <div className="mt-12 grid grid-cols-1 tablet:grid-cols-2 laptop:grid-cols-3 gap-7">
          {videos.map((video, idx) => (
            <article
              key={video.embededCode}
              data-testid="openOverlay"
              onClick={() => setSelectedVideo(video)}
              className="group rounded-xl overflow-hidden bg-[#131011]/78 backdrop-blur-sm border border-[#f6f2ec]/15 hover:border-[#e6bfa3]/40 transition-all duration-300 cursor-pointer flex flex-col shadow-[0_16px_45px_rgba(0,0,0,0.42)]"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <ThumbImage video={video} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                <span className="absolute top-3.5 left-3.5 rounded-full bg-black/70 border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/80">
                  {video.category}
                </span>

                <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:opacity-100 transition">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/65 border border-white/25 text-white group-hover:bg-white group-hover:text-[#111114] group-hover:scale-110 transition-all duration-300">
                    <FiPlay className="w-5 h-5 ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/40 mb-1.5">
                    <span>#{String(idx + 1).padStart(2, '0')}</span>
                    <span>{video.year || '2024'}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-white group-hover:text-white/90">
                    {video.title}
                  </h2>
                  {video.description && (
                    <p className="mt-2 text-xs text-white/55 leading-relaxed line-clamp-2">
                      {video.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/50 group-hover:text-white transition">
                  <span>{video.role || 'Director'}</span>
                  <span>Watch Film →</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Back to Top */}
        <div className="mt-16 flex justify-end">
          <a
            href="#"
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] hover:bg-white hover:text-[#111114] border border-white/15 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-white/80 transition"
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
