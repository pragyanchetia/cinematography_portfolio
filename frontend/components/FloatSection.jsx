'use client';

import { useEffect, useRef } from 'react';
import { registerShrink } from '@/lib/scrollShrink';

// Unified floating warm-smoked frosted-glass frame harmonized with the evening video backdrop
const FloatSection = ({ children, className = '' }) => {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => registerShrink(outerRef.current, innerRef.current), []);

  return (
    <div
      ref={outerRef}
      className="relative px-3 tablet:px-6 laptop:px-10 my-7 tablet:my-10 laptop:my-14"
    >
      <div ref={innerRef}>
        <div
          className={`group relative mx-auto max-w-[84rem] rounded-2xl tablet:rounded-3xl border border-[#f6f2ec]/[0.14] bg-[#0e0b0c]/[0.50] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_0_rgba(246,242,236,0.13),0_22px_64px_rgba(0,0,0,0.48)] transition-[transform,border-color,background-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#e6bfa3]/[0.28] hover:bg-[#0e0b0c]/[0.58] overflow-hidden ${className}`}
        >
          {/* Warm evening specular glass sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl tablet:rounded-3xl bg-gradient-to-br from-[#e6bfa3]/[0.055] via-white/[0.015] to-black/25"
          />
          {/* Opacity-only hover shadow layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl tablet:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_30px_84px_rgba(0,0,0,0.62)]"
          />
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default FloatSection;
