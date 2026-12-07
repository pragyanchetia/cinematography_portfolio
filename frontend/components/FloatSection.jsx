'use client';

import { useEffect, useRef } from 'react';
import { registerShrink } from '@/lib/scrollShrink';

// Unified floating frosted-glass architectural frame for each section with clean breathing room
// so sections never overlap while keeping scrolling natural.
const FloatSection = ({ children, className = '' }) => {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => registerShrink(outerRef.current, innerRef.current), []);

  return (
    <div
      ref={outerRef}
      className="relative px-3 tablet:px-6 laptop:px-10 my-6 tablet:my-9 laptop:my-11"
    >
      <div ref={innerRef}>
        <div
          className={`group relative mx-auto max-w-[84rem] rounded-2xl tablet:rounded-3xl border border-white/[0.14] bg-[#09090e]/[0.64] backdrop-blur-md backdrop-saturate-125 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.11),0_20px_60px_rgba(0,0,0,0.42)] transition-[transform,border-color,background-color] duration-500 ease-out hover:-translate-y-1 hover:border-white/[0.22] hover:bg-[#09090e]/[0.70] overflow-hidden ${className}`}
        >
          {/* Subtle glass surface sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl tablet:rounded-3xl bg-gradient-to-br from-white/[0.045] via-transparent to-black/20"
          />
          {/* Opacity-only hover shadow layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl tablet:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_28px_80px_rgba(0,0,0,0.58)]"
          />
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default FloatSection;
