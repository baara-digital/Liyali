import React from 'react';
import { GameIcon } from '../art/GameAssets';

export interface CelebrationState {
  id: number;
  kind: 'coins' | 'power' | 'both';
  title: string;
  subtitle?: string;
}

export const CelebrationOverlay: React.FC<{
  celebration: CelebrationState | null;
}> = ({ celebration }) => {
  if (!celebration) return null;

  const showCoins = celebration.kind === 'coins' || celebration.kind === 'both';
  const showGenie = celebration.kind === 'power' || celebration.kind === 'both';

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center px-4"
    >
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#F5C542]/80 bg-[#12163D] px-5 py-3.5 shadow-[0_14px_38px_rgba(3,5,18,0.85)] max-w-sm w-full text-center">
        {/* Golden sparkles burst */}
        {showCoins && (
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {[15, 32, 50, 72, 86].map((left, i) => (
              <span
                key={i}
                className="animate-sparkle-burst absolute bottom-2 h-2.5 w-2.5 rounded-full bg-[#F5C542]"
                style={{
                  left: `${left}%`,
                  animationDelay: `${i * 0.08}s`,
                  boxShadow: '0 0 10px #FDE68A',
                }}
              />
            ))}
          </div>
        )}

        {/* Genie mist plume */}
        {showGenie && (
          <div
            aria-hidden="true"
            className="animate-genie-mist absolute inset-0 bg-gradient-to-t from-[#2DD4BF]/25 via-[#818CF8]/15 to-transparent pointer-events-none"
          />
        )}

        <div className="relative z-10 flex items-center justify-center gap-2 text-[#FDE68A] font-display text-sm font-bold">
          <GameIcon name={showCoins ? 'coin' : 'lamp'} className="w-6 h-6" />
          <span>{celebration.title}</span>
        </div>
        {celebration.subtitle && (
          <p className="relative z-10 mt-1 text-xs text-[#D6CEBA]">{celebration.subtitle}</p>
        )}
      </div>
    </div>
  );
};
