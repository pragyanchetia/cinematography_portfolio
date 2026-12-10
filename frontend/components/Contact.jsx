'use client';

import { FiArrowUpRight } from 'react-icons/fi';
import { openMailModal } from '@/components/MailModal';

const Contact = () => {
  return (
    <section
      id="contact"
      className="relative py-8 tablet:py-12 md:py-14 laptop:py-16 desktop:py-20 px-3.5 min-[390px]:px-4 tablet:px-6 md:px-8 laptop:px-12 desktop:px-14 max-w-7xl mx-auto"
    >
      <div className="flex flex-col tablet:flex-row gap-4 md:gap-6 laptop:gap-10">
        {/* Left Vertical Rail */}
        <div className="hidden tablet:flex flex-col items-center pt-2 w-7 laptop:w-8 shrink-0">
          <div className="h-12 laptop:h-14 w-[1px] bg-white/25 mb-3.5" />
          <span className="vertical-label text-[10px] font-medium uppercase text-white/55">
            Next
          </span>
        </div>

        <div className="flex-1 flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-7 laptop:gap-8">
          <div>
            <div className="flex tablet:hidden items-center gap-3 mb-2.5">
              <span className="h-[1px] w-7 bg-white/30" />
              <span className="text-[10px] tracking-[0.28em] uppercase text-white/60">
                Next
              </span>
            </div>

            <span className="text-[9.5px] tablet:text-[10px] tracking-[0.22em] tablet:tracking-[0.28em] uppercase text-white/50 block mb-2.5 tablet:mb-3">
              Collaborations • Visuals • Conversations
            </span>
            <h2 className="font-serif text-[1.7rem] min-[390px]:text-[1.95rem] tablet:text-4xl md:text-[2.6rem] laptop:text-[3.15rem] desktop:text-6xl font-normal text-[#f6f2ec] tracking-[0.01em] leading-[1.08]">
              Got a moment, an idea, or just a hello?
              <span className="block italic text-[#e6bfa3]/85 font-normal mt-1">
                Let&apos;s start a conversation.
              </span>
            </h2>
          </div>

          <button
            type="button"
            data-testid="contact"
            onClick={openMailModal}
            className="group shrink-0 inline-flex items-center justify-between md:justify-start gap-3.5 tablet:gap-4 w-full min-[420px]:w-auto self-start md:self-end rounded-none bg-white text-[#111114] pl-5 tablet:pl-6 laptop:pl-7 pr-2.5 tablet:pr-3 laptop:pr-3.5 py-3 tablet:py-3.5 laptop:py-4 text-[11px] tablet:text-xs laptop:text-sm font-semibold uppercase tracking-[0.16em] hover:bg-[#e6bfa3] transition-all duration-300 shadow-[0_16px_40px_rgba(0,0,0,0.45)] cursor-pointer"
          >
            <span>Send A Mail</span>
            <span className="flex h-7 w-7 tablet:h-8 tablet:w-8 items-center justify-center rounded-none bg-[#111114] text-white transition-transform duration-300 group-hover:rotate-45">
              <FiArrowUpRight className="w-3.5 h-3.5 tablet:w-4 tablet:h-4" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Contact;
