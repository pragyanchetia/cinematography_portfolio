'use client';

import {
  BiLogoFacebook,
  BiLogoInstagram,
  BiLogoLinkedin,
  BiLogoYoutube,
} from 'react-icons/bi';

const AboutMe = () => {
  return (
    <section id="about" className="relative w-full overflow-hidden">
      <div className="relative z-10 pt-10 tablet:pt-12 laptop:pt-12 pb-0 px-4 tablet:px-8 laptop:px-14 max-w-6xl mx-auto">
        <div className="flex flex-col tablet:flex-row gap-6 laptop:gap-8 items-stretch">
          {/* Left Vertical Rail */}
          <div className="hidden tablet:flex flex-col items-center pt-4 pb-10 w-8 shrink-0">
            <div className="h-14 w-[1px] bg-white/25 mb-4" />
            <span className="vertical-label font-sans text-[10px] font-medium uppercase text-white/55">
              About Me
            </span>
          </div>

          {/* Balanced Two-Column Layout: Compact Bottom Spacing & Full Character Coverage */}
          <div className="flex-1 relative grid grid-cols-1 laptop:grid-cols-12 items-center gap-6 laptop:gap-4">
            {/* Left Text & Socials Column */}
            <div className="laptop:col-span-7 self-center pb-4 tablet:pb-8 laptop:py-10 relative z-20 flex flex-col justify-center">
              <div>
                <div className="flex tablet:hidden items-center gap-3 mb-4">
                  <span className="h-[1px] w-8 bg-white/30" />
                  <span className="font-sans text-[10px] tracking-[0.28em] uppercase text-white/60">
                    About Me
                  </span>
                </div>

                <h2 className="font-serif font-normal text-3xl tablet:text-5xl laptop:text-[3.35rem] desktop:text-[3.65rem] text-[#f6f2ec] leading-[1.06] tracking-[-0.01em]">
                  <span className="italic">Chawdang Chinmoy</span>
                  <span className="block not-italic text-[#e6bfa3]/85 font-normal text-2xl tablet:text-4xl laptop:text-[2.5rem] mt-1.5">
                    Filmmaker &amp; Editor.
                  </span>
                </h2>

                <p className="mt-5 max-w-[31rem] font-serif text-[15px] tablet:text-[16.5px] text-white/75 leading-relaxed tracking-[0.01em]">
                  Based in Assam, I shoot and edit narrative short films, music
                  videos, and live event aftermovies. I love being hands-on
                  through the entire process, from framing shots on location to
                  shaping the pacing, sound, and mood in the final cut.
                </p>

                <p className="mt-3 max-w-[31rem] font-serif text-[15px] tablet:text-[16.5px] text-white/60 leading-relaxed tracking-[0.01em]">
                  Every project is a chance to capture real energy and turn it
                  into a visual piece people remember.
                </p>
              </div>

              {/* Social Icons */}
              <div className="mt-7 pt-5 border-t border-white/10 max-w-[31rem] flex items-center gap-3">
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoYoutube className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/freakyframes.cine"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoInstagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.facebook.com/profile.php/?id=61552144665740"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoFacebook className="w-4 h-4" />
                </a>
                <a
                  href="https://www.linkedin.com/in/chawdang-chinmoy-45ba91266"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white hover:text-[#111114] transition"
                >
                  <BiLogoLinkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Cameraman Cutout: Shifted Slightly Right & Atmospherically Blended into Section */}
            <div className="laptop:col-span-5 self-end relative z-10 flex justify-center laptop:justify-center laptop:pl-6 desktop:pl-8 items-end select-none pointer-events-none">
              <div
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 95% 96% at 52% 44%, #000 68%, rgba(0,0,0,0.78) 86%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 95% 96% at 52% 44%, #000 68%, rgba(0,0,0,0.78) 86%, transparent 100%)',
                }}
                className="relative"
              >
                <div
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.32) 6%, rgba(0,0,0,0.75) 14%, #000 24%, #000 100%)',
                    maskImage:
                      'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.32) 6%, rgba(0,0,0,0.75) 14%, #000 24%, #000 100%)',
                  }}
                >
                  <img
                    src="/assets/about-cutout-4.png"
                    alt="Chawdang Chinmoy filming with cinema rig"
                    draggable={false}
                    className="block h-[390px] tablet:h-[450px] laptop:h-[495px] desktop:h-[520px] w-auto max-w-none object-contain object-bottom brightness-[0.88] contrast-[1.03] saturate-[0.90] opacity-[0.94]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
