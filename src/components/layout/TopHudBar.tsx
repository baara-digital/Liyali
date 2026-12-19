import React from 'react';
import { Cloud, Loader2 } from 'lucide-react';
import { computeRank, PlayerState } from '../../game/engine';
import type { CloudSyncStatus } from '../../services/firebaseSync';
import { GameIcon, HeroPortrait, RankMedallion } from '../art/GameAssets';
import { MusicToggleButton } from '../ui/MusicToggleButton';

interface TopHudBarProps {
  state: PlayerState;
  onOpenCloudSync?: () => void;
  cloudSyncStatus?: CloudSyncStatus;
  cloudUserEmail?: string | null;
}

export const TopHudBar: React.FC<TopHudBarProps> = ({
  state,
  onOpenCloudSync,
  cloudSyncStatus = 'unconfigured',
  cloudUserEmail,
}) => {
  const rankInfo = computeRank(state);
  const isSynced = cloudSyncStatus === 'synced';
  const isSyncing = cloudSyncStatus === 'syncing';
  const hasError = cloudSyncStatus === 'error';

  return (
    <header className="sticky top-0 z-30 h-[54px] w-full border-b border-[#F5C542]/25 bg-[#070B1E]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6">
        {/* Hero Portrait + Coins */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <HeroPortrait
            avatarId={state.hero.avatarId}
            className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
          />
          <div
            className="flex items-center gap-1 sm:gap-1.5 min-w-0"
            aria-label={`${state.coins} pièces d'or`}
          >
            <GameIcon name="coin" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
            <span className="text-sm font-extrabold text-[#FDE68A] tabular-nums whitespace-nowrap">
              {state.coins}
            </span>
            <span className="hidden sm:inline text-xs text-[#D6CEBA]">pièces</span>
          </div>
        </div>

        {/* Energy (max 5) */}
        <div
          className="flex items-center gap-1 sm:gap-2 shrink-0"
          aria-label={`Énergie : ${state.energy} sur ${state.maxEnergy}`}
        >
          <div className="flex items-center gap-0.5 sm:gap-1" aria-hidden="true">
            {Array.from({ length: state.maxEnergy }).map((_, i) => {
              const active = i < state.energy;
              return (
                <span
                  key={i}
                  className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border transition ${
                    active
                      ? 'border-[#FB923C]/55 bg-[#FB923C]/15'
                      : 'border-white/10 bg-white/5 opacity-30 grayscale'
                  }`}
                >
                  <GameIcon name="flame" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </span>
              );
            })}
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-[#FDBA74] tabular-nums whitespace-nowrap">
            {state.energy}/{state.maxEnergy}
          </span>
        </div>

        {/* Rank Medallion + Discreet Cloud Sync Button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 justify-end">
          <div
            className="flex items-center gap-1.5 min-w-0 justify-end"
            aria-label={`Rang : ${rankInfo.rank}`}
          >
            <RankMedallion rank={rankInfo.rank} className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
            <span className="hidden sm:inline text-xs sm:text-sm font-bold text-[#CCFBF1] truncate">
              {rankInfo.rank}
            </span>
          </div>

          <MusicToggleButton />

          {onOpenCloudSync && (
            <button
              type="button"
              data-testid="header-cloud-sync-btn"
              onClick={onOpenCloudSync}
              title={
                cloudUserEmail
                  ? `Synchronisé (${cloudUserEmail})`
                  : 'Sauvegarder / Synchroniser mon compte'
              }
              aria-label="Sauvegarder / Synchroniser mon compte"
              className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2DD4BF]/35 bg-[#0F2C3D]/85 text-[#99F6E4] hover:border-[#2DD4BF] hover:bg-[#134057] transition cursor-pointer"
            >
              {isSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Cloud className="w-4 h-4" />
              )}
              {(isSynced || hasError) && (
                <span
                  aria-hidden="true"
                  className={`absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#070B1E] ${
                    isSynced ? 'bg-[#10B981]' : 'bg-[#FB923C]'
                  }`}
                />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
