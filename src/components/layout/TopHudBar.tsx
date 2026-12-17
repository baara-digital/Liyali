import React from 'react';
import { computeRank, PlayerState } from '../../game/engine';
import { GameIcon, HeroPortrait, RankMedallion } from '../art/GameAssets';

interface TopHudBarProps {
  state: PlayerState;
}

export const TopHudBar: React.FC<TopHudBarProps> = ({ state }) => {
  const rankInfo = computeRank(state);

  return (
    <header className="sticky top-0 z-30 h-[54px] w-full border-b border-[#F5C542]/25 bg-[#070B1E]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-6">
        {/* Hero Portrait + Coins */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <HeroPortrait
            avatarId={state.hero.avatarId}
            className="w-8 h-8 sm:w-9 sm:h-9"
          />
          <div
            className="flex items-center gap-1.5 min-w-0"
            aria-label={`${state.coins} pièces d'or`}
          >
            <GameIcon name="coin" className="w-6 h-6 sm:w-7 sm:h-7" />
            <span className="text-sm font-extrabold text-[#FDE68A] tabular-nums whitespace-nowrap">
              {state.coins}
            </span>
            <span className="hidden sm:inline text-xs text-[#D6CEBA]">pièces</span>
          </div>
        </div>

        {/* Energy (max 5) */}
        <div
          className="flex items-center gap-1.5 sm:gap-2 shrink-0"
          aria-label={`Énergie : ${state.energy} sur ${state.maxEnergy}`}
        >
          <div className="flex items-center gap-0.5 sm:gap-1" aria-hidden="true">
            {Array.from({ length: state.maxEnergy }).map((_, i) => {
              const active = i < state.energy;
              return (
                <span
                  key={i}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                    active
                      ? 'border-[#FB923C]/55 bg-[#FB923C]/15'
                      : 'border-white/10 bg-white/5 opacity-30 grayscale'
                  }`}
                >
                  <GameIcon name="flame" className="w-4 h-4" />
                </span>
              );
            })}
          </div>
          <span className="text-xs font-bold text-[#FDBA74] tabular-nums whitespace-nowrap">
            {state.energy}/{state.maxEnergy}
          </span>
        </div>

        {/* Rank Medallion + Rank Name */}
        <div
          className="flex items-center gap-1.5 min-w-0 justify-end"
          aria-label={`Rang : ${rankInfo.rank}`}
        >
          <RankMedallion rank={rankInfo.rank} className="w-6 h-6 sm:w-7 sm:h-7" />
          <span className="text-xs sm:text-sm font-bold text-[#CCFBF1] truncate max-w-[90px] sm:max-w-none">
            {rankInfo.rank}
          </span>
        </div>
      </div>
    </header>
  );
};
