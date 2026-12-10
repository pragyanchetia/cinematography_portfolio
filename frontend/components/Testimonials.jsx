'use client';

const testimonials = [
  {
    quote:
      'A visual feast! The way you blend storytelling with stunning visuals is truly remarkable.',
    author: 'Creative Collaborator',
    project: 'Narrative & Promo Production',
  },
  {
    quote: 'I am constantly amazed by the emotion your videos evoke.',
    author: 'Music Video Client',
    project: 'Assamese Visuals',
  },
  {
    quote: 'Your videos are a breath of fresh air — crisp pacing and atmosphere.',
    author: 'Event Organizer',
    project: 'PBH Official Aftermovie',
  },
  {
    quote:
      'Your videos have this magical ability to transport me to different worlds. Truly captivating!',
    author: 'Audience Review',
    project: 'Short Film Screening',
  },
];

const loopItems = [...testimonials, ...testimonials];

const Testimonials = () => {
  return (
    <section
      id="reviews"
      className="relative py-10 tablet:py-20 px-4 tablet:px-8 laptop:px-14 max-w-7xl mx-auto"
    >
      <div className="flex flex-col tablet:flex-row gap-6 laptop:gap-10">
        {/* Left Vertical Rail */}
        <div className="hidden tablet:flex flex-col items-center pt-2 w-8 shrink-0">
          <div className="h-14 w-[1px] bg-white/25 mb-4" />
          <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
            Reviews
          </span>
        </div>

        <div className="flex-1 min-w-0">
          {/* Mobile Section Label */}
          <div className="flex tablet:hidden items-center gap-3 mb-3">
            <span className="h-[1px] w-8 bg-white/30" />
            <span className="text-[10px] tracking-[0.28em] uppercase text-white/60">
              Reviews
            </span>
          </div>

          <div className="mb-8 tablet:mb-10">
            <span className="text-[10px] tracking-[0.26em] uppercase text-white/50 block mb-2">
              Client &amp; Audience Words
            </span>
            <h2 className="font-serif text-3xl tablet:text-5xl font-medium text-white tracking-[0.01em]">
              Testimonials
            </h2>
          </div>

          {/* Auto-Scrolling Seamless Marquee — Sharp Liquid Glass Slabs */}
          <div
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
            }}
            className="relative overflow-hidden"
          >
            <div className="animate-testimonial-marquee gap-4 tablet:gap-5 py-1">
              {loopItems.map((item, idx) => (
                <article
                  key={`${item.author}-${idx}`}
                  aria-hidden={idx >= testimonials.length}
                  className="liquid-glass-card relative w-[78vw] max-w-[330px] tablet:w-[400px] tablet:max-w-none shrink-0 rounded-none p-5 min-[400px]:p-6 tablet:p-8 flex flex-col justify-between overflow-hidden"
                >
                  <span className="pointer-events-none select-none absolute -top-5 right-5 font-serif text-[5.5rem] tablet:text-[6.5rem] leading-none text-white/[0.06]">
                    &ldquo;
                  </span>

                  <blockquote className="relative z-10 font-serif text-base min-[400px]:text-lg tablet:text-2xl text-white/90 leading-snug">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <div className="mt-6 tablet:mt-7 pt-4 tablet:pt-5 border-t border-white/15">
                    <div className="font-display text-xs tablet:text-sm font-semibold uppercase tracking-wider text-white">
                      {item.author}
                    </div>
                    <div className="text-xs text-white/50 mt-0.5">
                      {item.project}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
