import React from 'react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ProgressiveImage } from '../ui/ProgressiveImage';

const GOLDEN_DUST = [
  { left: '9%', top: '18%', size: 4, dur: '6.2s', delay: '0s' },
  { left: '21%', top: '34%', size: 3, dur: '7.4s', delay: '0.9s' },
  { left: '34%', top: '14%', size: 5, dur: '6.8s', delay: '1.7s' },
  { left: '48%', top: '42%', size: 3.5, dur: '8.1s', delay: '0.4s' },
  { left: '61%', top: '22%', size: 4.5, dur: '7.1s', delay: '1.2s' },
  { left: '74%', top: '36%', size: 3, dur: '6.5s', delay: '2.1s' },
  { left: '87%', top: '19%', size: 4, dur: '7.8s', delay: '0.7s' },
  { left: '16%', top: '60%', size: 3.5, dur: '7.3s', delay: '1.5s' },
  { left: '54%', top: '58%', size: 4, dur: '6.7s', delay: '2.4s' },
  { left: '83%', top: '55%', size: 3, dur: '8.4s', delay: '1.0s' },
];

interface DesertAmbientBgProps {
  variant?: 'home' | 'subtle';
}

export const DesertAmbientBg: React.FC<DesertAmbientBgProps> = ({ variant = 'subtle' }) => {
  const isHome = variant === 'home';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#060919]"
    >
      {/* Full-screen desert night illustration with gentle slow zoom */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isHome ? 'animate-ken-burns opacity-95' : 'opacity-25'
        }`}
      >
        <ProgressiveImage
          src={ILLUSTRATIONS.homeDesert}
          alt=""
          decorative
          priority={isHome}
          className="w-full h-full"
          imgClassName="w-full h-full object-cover object-[50%_40%]"
        />
      </div>

      {/* Subtle top edge scrim for HUD readability */}
      <div
        className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${
          isHome ? 'from-[#060919]/75 to-transparent' : 'from-[#060919]/90 to-transparent'
        }`}
      />

      {/* Strong bottom dark veil so foreground cards and text stay crisp */}
      <div
        className="absolute inset-0"
        style={{
          background: isHome
            ? 'linear-gradient(180deg, rgba(6,9,25,0.18) 0%, rgba(6,9,25,0.22) 34%, rgba(6,9,25,0.78) 64%, rgba(6,9,25,0.96) 100%)'
            : 'linear-gradient(180deg, rgba(6,9,25,0.72) 0%, rgba(6,9,25,0.84) 55%, rgba(6,9,25,0.96) 100%)',
        }}
      />

      {/* Floating golden dust motes over the desert */}
      <div className="absolute inset-0">
        {GOLDEN_DUST.map((d, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FDE68A] animate-firefly"
            style={
              {
                left: d.left,
                top: d.top,
                width: `${d.size}px`,
                height: `${d.size}px`,
                opacity: isHome ? 0.85 : 0.35,
                boxShadow: '0 0 10px rgba(245, 197, 66, 0.85)',
                '--ff-duration': d.dur,
                '--ff-delay': d.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
