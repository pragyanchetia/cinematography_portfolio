'use client';

import { useEffect, useRef } from 'react';
import { registerShrink } from '@/lib/scrollShrink';

// GPU-isolated sharp-edged Liquid Glass architectural frame (contain: layout style prevents external reflows)
const FloatSection = ({ children, className = '' }) => {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => registerShrink(outerRef.current, innerRef.current), []);

  return (
    <div
      ref={outerRef}
      style={{ contain: 'layout style' }}
      className="relative px-2.5 min-[390px]:px-3.5 tablet:px-5 md:px-7 laptop:px-9 desktop:px-10 my-4 min-[390px]:my-5 tablet:my-7 md:my-9 laptop:my-11 desktop:my-14"
    >
      <div
        ref={innerRef}
        style={{
          willChange: 'transform',
          transform: 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <div
          className={`liquid-glass-panel group relative mx-auto max-w-[84rem] rounded-none transition-colors duration-300 overflow-hidden ${className}`}
        >
          {/* Static Prismatic Diagonal Liquid Glass Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.075] via-[#e6bfa3]/[0.02] to-black/20"
          />
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default FloatSection;
