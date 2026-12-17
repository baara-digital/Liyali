import React from 'react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ProgressiveImage } from '../ui/ProgressiveImage';

interface NightLandscapeProps {
  compact?: boolean;
  children?: React.ReactNode;
}

const DUST_MOTES = [
  { left: '12%', top: '24%', size: 4, dur: '5.8s', delay: '0s' },
  { left: '28%', top: '40%', size: 3, dur: '7.1s', delay: '0.8s' },
  { left: '46%', top: '18%', size: 4.5, dur: '6.4s', delay: '1.6s' },
  { left: '66%', top: '36%', size: 3.5, dur: '7.5s', delay: '0.5s' },
  { left: '84%', top: '22%', size: 4, dur: '6.9s', delay: '1.3s' },
];

export const NightLandscape: React.FC<NightLandscapeProps> = ({
  compact = false,
  children,
}) => {
  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl border border-[#F5C542]/35 bg-[#060919] shadow-2xl"
      style={{ minHeight: compact ? '250px' : '420px' }}
    >
      <div className="absolute inset-0 animate-ken-burns pointer-events-none">
        <ProgressiveImage
          src={ILLUSTRATIONS.homeDesert}
          alt=""
          decorative
          priority
          className="w-full h-full"
          imgClassName="w-full h-full object-cover object-[50%_38%]"
        />
      </div>

      {/* Dark bottom veil keeping typography sharp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,9,25,0.28) 0%, rgba(6,9,25,0.22) 38%, rgba(6,9,25,0.82) 76%, rgba(6,9,25,0.96) 100%)',
        }}
      />

      {/* Golden floating dust */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {DUST_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FDE68A] animate-firefly"
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                boxShadow: '0 0 8px rgba(245, 197, 66, 0.85)',
                '--ff-duration': m.dur,
                '--ff-delay': m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
};
