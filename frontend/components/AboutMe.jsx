'use client';

import { BiLogoInstagram, BiLogoYoutube } from 'react-icons/bi';

const AboutMe = () => {
  return (
    <section id="about" className="relative w-full overflow-hidden">
      <div className="relative z-10 pt-7 tablet:pt-10 laptop:pt-12 pb-0 px-3.5 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-12 desktop:px-14 max-w-6xl mx-auto">
        <div className="flex flex-col tablet:flex-row gap-4 md:gap-6 laptop:gap-8 items-stretch">
          {/* Left Vertical Rail */}
          <div className="hidden tablet:flex flex-col items-center pt-3 pb-8 w-7 laptop:w-8 shrink-0">
            <div className="h-12 laptop:h-14 w-[1px] bg-white/25 mb-3.5" />
            <span className="vertical-label font-sans text-[10px] font-medium uppercase text-white/55">
              About Me
            </span>
          </div>

          {/* Two-Column Editorial Layout starting on iPad (md: 768px+), clean vertical stack on Mobile */}
          <div className="flex-1 relative grid grid-cols-1 md:grid-cols-12 items-center gap-5 md:gap-4 laptop:gap-5">
            {/* Left Text & Socials Column */}
            <div className="md:col-span-7 self-center pb-1 md:py-8 laptop:py-10 relative z-20 flex flex-col justify-center">
              <div>
                <div className="flex tablet:hidden items-center gap-3 mb-3">
                  <span className="h-[1px] w-7 bg-white/30" />
                  <span className="font-sans text-[10px] tracking-[0.28em] uppercase text-white/60">
                    About Me
                  </span>
                </div>

                <h2 className="font-serif font-normal text-[1.85rem] min-[390px]:text-3xl tablet:text-4xl md:text-[2.55rem] laptop:text-[3.1rem] desktop:text-[3.6rem] text-[#f6f2ec] leading-[1.06] tracking-[-0.01em]">
                  <span className="italic">Chawdang Chinmoy</span>
                  <span className="block not-italic text-[#e6bfa3]/85 font-normal text-[1.35rem] min-[390px]:text-2xl tablet:text-[1.75rem] md:text-[1.9rem] laptop:text-[2.25rem] desktop:text-[2.5rem] mt-1">
                    Filmmaker &amp; Editor.
                  </span>
                </h2>

                <p className="mt-3.5 md:mt-4 laptop:mt-5 max-w-[31rem] font-serif text-[14px] min-[390px]:text-[14.5px] md:text-[15px] laptop:text-[16px] desktop:text-[16.5px] text-white/80 leading-relaxed tracking-[0.01em]">
                  Based in Assam, I shoot and edit narrative short films, music
                  videos, and live event aftermovies. I love being hands-on
                  through the entire process, from framing shots on location to
                  shaping the pacing, sound, and mood in the final cut.
                </p>

                <p className="mt-2.5 md:mt-3 max-w-[31rem] font-serif text-[14px] min-[390px]:text-[14.5px] md:text-[15px] laptop:text-[16px] desktop:text-[16.5px] text-white/65 leading-relaxed tracking-[0.01em]">
                  Every project is a chance to capture real energy and turn it
                  into a visual piece people remember.
                </p>
              </div>

              {/* Sharp Liquid Glass Social Icons (YouTube & Instagram) */}
              <div className="mt-5 md:mt-6 laptop:mt-7 pt-4 md:pt-5 border-t border-white/15 max-w-[31rem] flex items-center gap-2.5">
                <a
                  href="https://www.youtube.com/@FreakyFrames."
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="liquid-glass-btn flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-none text-white/80 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoYoutube className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/freakyframes.cine"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="liquid-glass-btn flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-none text-white/80 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoInstagram className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Cameraman Cutout proportioned per screen tier */}
            <div className="md:col-span-5 self-end relative z-10 flex justify-center md:pl-3 laptop:pl-6 desktop:pl-10 items-end select-none pointer-events-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 bottom-4 top-10 bg-[radial-gradient(ellipse_at_48%_52%,rgba(230,191,163,0.12)_0%,rgba(246,242,236,0.04)_42%,transparent_72%)]"
              />

              <div
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.34) 6%, rgba(0,0,0,0.78) 15%, #000 25%, #000 100%)',
                  maskImage:
                    'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.34) 6%, rgba(0,0,0,0.78) 15%, #000 25%, #000 100%)',
                }}
                className="relative max-w-full"
              >
                <img
                  src="/assets/5.png"
                  alt="Chawdang Chinmoy filming with cinema gimbal rig"
                  draggable={false}
                  className="block h-[290px] min-[390px]:h-[335px] tablet:h-[375px] md:h-[395px] laptop:h-[480px] desktop:h-[530px] w-auto max-w-full laptop:max-w-none object-contain object-bottom brightness-[0.95] contrast-[1.04] saturate-[0.96]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
