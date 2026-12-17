import React from 'react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ProgressiveImage } from '../ui/ProgressiveImage';

interface MarketBackdropProps {
  children?: React.ReactNode;
}

export const MarketBackdrop: React.FC<MarketBackdropProps> = ({ children }) => {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-[#F5C542]/45 shadow-2xl bg-[#1A0D18]">
      <div className="absolute inset-0 pointer-events-none">
        <ProgressiveImage
          src={ILLUSTRATIONS.comicP1}
          alt=""
          decorative
          priority
          className="w-full h-full"
          imgClassName="w-full h-full object-cover object-center"
        />
      </div>

      {/* Left & bottom dark gradient scrim for crisp readable copy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0E091B]/88 via-[#0E091B]/52 to-transparent pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0E091B]/88 via-[#0E091B]/30 to-transparent pointer-events-none"
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
};
