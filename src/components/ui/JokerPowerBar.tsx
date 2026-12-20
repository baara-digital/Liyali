import React, { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { JokerPowerId, PlayerState } from '../../game/engine';
import { getAllJokerStatuses, JokerStatus } from '../../game/jokers';
import { GameIcon } from '../art/GameAssets';

interface JokerPowerBarProps {
  state: PlayerState;
  availableIds?: JokerPowerId[];
  activeIds?: Partial<Record<JokerPowerId, boolean>>;
  disabledIds?: Partial<Record<JokerPowerId, boolean>>;
  onUseJoker: (jokerId: JokerPowerId) => void;
  compact?: boolean;
  label?: string;
}

export const JokerPowerBar: React.FC<JokerPowerBarProps> = ({
  state,
  availableIds = ['reading', 'translation', 'fifty_fifty', 'shield'],
  activeIds = {},
  disabledIds = {},
  onUseJoker,
  compact = false,
  label = 'Aides du Bazar',
}) => {
  const [lockedNotice, setLockedNotice] = useState<JokerStatus | null>(null);
  const statuses = getAllJokerStatuses(state).filter((s) => availableIds.includes(s.id));

  const handlePress = (joker: JokerStatus) => {
    if (!joker.unlocked) {
      setLockedNotice((prev) => (prev?.id === joker.id ? null : joker));
      return;
    }
    if (joker.uses <= 0) {
      setLockedNotice(joker);
      return;
    }
    if (activeIds[joker.id] || disabledIds[joker.id]) {
      return;
    }
    setLockedNotice(null);
    onUseJoker(joker.id);
  };

  return (
    <div data-testid="joker-power-bar" className={compact ? 'space-y-1.5' : 'space-y-2'}>
      {!compact && (
        <div className="flex items-center justify-between gap-2 px-0.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]/90">
            {label}
          </p>
          {activeIds.shield && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#34D399]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Bouclier actif</span>
            </span>
          )}
        </div>
      )}

      <div
        className={
          compact
            ? 'flex flex-wrap items-center gap-1.5'
            : 'grid grid-cols-2 sm:grid-cols-4 gap-2'
        }
      >
        {statuses.map((joker) => {
          const isActive = Boolean(activeIds[joker.id]);
          const isExhausted = joker.unlocked && joker.uses <= 0;
          const isDisabled = Boolean(disabledIds[joker.id]);

          let btnStyle =
            'border-white/15 bg-[#0A0E24]/85 text-[#94A3B8] hover:border-[#F5C542]/45';
          if (isActive) {
            btnStyle =
              'border-[#2DD4BF] bg-[#0F2C3D] text-[#CCFBF1] shadow-[0_0_12px_rgba(45,212,191,0.28)]';
          } else if (joker.unlocked && !isExhausted) {
            btnStyle =
              'border-[#F5C542]/50 bg-[#171842] text-[#FDE68A] hover:border-[#FEF08A] active:scale-[0.98]';
          } else if (isExhausted) {
            btnStyle =
              'border-[#FB923C]/40 bg-[#2B1912]/80 text-[#FED7AA] hover:border-[#FB923C]/70';
          }

          return (
            <button
              key={joker.id}
              type="button"
              data-testid={`joker-btn-${joker.id}`}
              data-joker-unlocked={joker.unlocked ? 'true' : 'false'}
              aria-pressed={isActive}
              aria-label={
                joker.unlocked
                  ? `${joker.name} (${joker.uses} charge${joker.uses > 1 ? 's' : ''})`
                  : `${joker.name} (verrouillé)`
              }
              disabled={isDisabled && joker.unlocked}
              onClick={() => handlePress(joker)}
              className={`${
                compact
                  ? 'min-h-[36px] px-2.5 py-1 rounded-xl text-[11px]'
                  : 'min-h-[42px] px-2.5 py-2 rounded-xl text-xs w-full'
              } border font-bold inline-flex items-center justify-between gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-default ${btnStyle}`}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <GameIcon
                  name={joker.iconName}
                  stripBeige={joker.iconName === 'carpet'}
                  className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} shrink-0 ${
                    joker.unlocked ? '' : 'grayscale opacity-50'
                  }`}
                />
                <span className="truncate">{joker.shortLabel}</span>
              </span>

              {!joker.unlocked ? (
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
              ) : (
                <span
                  className={`text-[10px] font-extrabold tabular-nums shrink-0 ${
                    isExhausted ? 'text-[#FB923C]' : isActive ? 'text-[#5EEAD4]' : 'text-[#F5C542]'
                  }`}
                >
                  {isActive ? 'Actif' : `×${joker.uses}`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {lockedNotice && (
        <div
          role="status"
          data-testid="joker-locked-notice"
          className="rounded-xl border border-[#F5C542]/35 bg-[#12163D]/95 px-3 py-2 text-[11px] sm:text-xs text-[#FDE68A] flex items-start justify-between gap-2"
        >
          <span className="leading-snug">
            <strong className="text-[#FFF5D6]">{lockedNotice.name} :</strong>{' '}
            {lockedNotice.unlocked && lockedNotice.uses <= 0
              ? 'Plus de charges ! Recharge cet objet dans la Boutique du Bazar (5 pièces d’or) ou réussis un quiz.'
              : lockedNotice.unlockHint}
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            aria-label="Fermer le message d'aide"
            className="text-[#FDE68A]/75 hover:text-white cursor-pointer shrink-0 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
