'use client';

import { FiArrowUpRight } from 'react-icons/fi';

const Contact = () => {
  return (
    <section
      id="contact"
      className="relative py-14 tablet:py-20 px-4 tablet:px-8 laptop:px-14 max-w-7xl mx-auto"
    >
      <div className="flex flex-col tablet:flex-row gap-6 laptop:gap-10">
        {/* Left Vertical Rail */}
        <div className="hidden tablet:flex flex-col items-center pt-2 w-8 shrink-0">
          <div className="h-14 w-[1px] bg-white/25 mb-4" />
          <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
            Next
          </span>
        </div>

        <div className="flex-1 flex flex-col laptop:flex-row laptop:items-end justify-between gap-8">
          <div>
            <span className="text-[10px] tracking-[0.28em] uppercase text-white/50 block mb-3">
              Collaborations • Visuals • Conversations
            </span>
            <h2 className="font-serif text-3xl tablet:text-5xl laptop:text-6xl font-normal text-[#f6f2ec] tracking-[0.01em] leading-[1.06]">
              Got a moment, an idea, or just a hello?
              <span className="block italic text-[#e6bfa3]/80 font-normal mt-1">
                Let&apos;s start a conversation.
              </span>
            </h2>
          </div>

          <a
            data-testid="contact"
            href="mailto:chinmoygogoi427@gmail.com?subject=Let's%20Connect"
            className="group inline-flex items-center gap-4 self-start laptop:self-end rounded-full bg-white text-[#111114] px-7 py-4 text-xs tablet:text-sm font-semibold uppercase tracking-[0.16em] hover:bg-white/90 transition-all duration-300 shadow-[0_16px_40px_rgba(255,255,255,0.12)]"
          >
            <span>Send A Mail</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111114] text-white transition-transform duration-300 group-hover:rotate-45">
              <FiArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
