import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { JokerPowerId, PlayerState } from '../../game/engine';
import {
  AlphabetMapSummary,
  DesertBackdropKey,
  getDesertBackdropStage,
  PathChapterId,
  ResolvedPathStage,
} from '../../game/learningPath';
import { getLockedStageNotice } from '../../game/lessonPhases';
import { SpeechStatus } from '../../utils/speech';
import { StageExerciseView } from './StageExerciseView';

const DESERT_BACKDROP_IMAGES: Record<DesertBackdropKey, string> = {
  oasis: ILLUSTRATIONS.decorOasis,
  dunes: ILLUSTRATIONS.decorDunes,
  caverne: ILLUSTRATIONS.decorCaverne,
  palais: ILLUSTRATIONS.decorPalais,
  palais_etoile: ILLUSTRATIONS.decorPalais,
};

/**
 * Tailored vertical focal point so each 941x1672 painted illustration frames its
 * main landmark (palms, dunes, cave arch, palace domes) cleanly in a panoramic banner.
 */
const BACKDROP_OBJECT_POSITIONS: Record<DesertBackdropKey, string> = {
  oasis: 'object-[50%_30%]',
  dunes: 'object-[50%_28%]',
  caverne: 'object-[50%_26%]',
  palais: 'object-[50%_32%]',
  palais_etoile: 'object-[50%_26%]',
};

const BACKDROP_SUBTITLES: Record<DesertBackdropKey, string> = {
  oasis: 'Les premières clés au bord de l’oasis',
  dunes: 'Poursuis la piste dorée des dunes',
  caverne: 'Les sons précieux de la caverne secrète',
  palais: 'Les lettres royales du premier palais',
  palais_etoile: 'Les dernières lettres sous le ciel étoilé',
};

function getStageLettersPreview(
  stage: ResolvedPathStage,
  alphabetMapMeta?: AlphabetMapSummary
): string {
  const cards = stage.cards ?? [];
  if (cards.length > 0) {
    return cards.map((card) => card.arabic).join('  ');
  }
  return alphabetMapMeta?.arabicPreview ?? stage.arabicBadge;
}

interface RecentPathReward {
  completedStageId: string;
  completedLevel: number;
  unlockedStageId: string | null;
  unlockedLevel: number | null;
  stageTitle: string;
}

interface DesertLearningPathProps {
  chapterId: PathChapterId;
  alphabetMapMeta?: AlphabetMapSummary;
  stages: ResolvedPathStage[];
  selectedStageId: string;
  onSelectStage: (stageId: string) => void;
  state: PlayerState;
  onSpeak: (text: string, slow: boolean) => void;
  onSpeechStatus: (status: SpeechStatus) => void;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onCompleteStage: (stageId: string, itemIds: string[]) => void;
  onFailStageExam: (stageId: string) => void;
  onCompleteStageExamPassed?: (stage: ResolvedPathStage, heartsRemaining: number) => void;
  nextAlphabetMapLabel?: string;
  onAdvanceToNextMap?: () => void;
  onExerciseOpenChange?: (open: boolean) => void;
  onStageRewardCelebration?: (title: string, subtitle?: string) => void;
  onConsumeJoker?: (jokerId: JokerPowerId) => boolean;
}

export const DesertLearningPath: React.FC<DesertLearningPathProps> = ({
  chapterId,
  alphabetMapMeta,
  stages,
  selectedStageId,
  onSelectStage,
  state,
  onSpeak,
  onSpeechStatus,
  onMarkTraced,
  onCreditMastery,
  onCompleteStage,
  onFailStageExam,
  onCompleteStageExamPassed,
  nextAlphabetMapLabel,
  onAdvanceToNextMap,
  onExerciseOpenChange,
  onConsumeJoker,
}) => {
  const [activeExerciseStageId, setActiveExerciseStageId] = useState<string | null>(null);
  const [lockedNoticeMessage, setLockedNoticeMessage] = useState<string | null>(null);
  const [recentReward, setRecentReward] = useState<RecentPathReward | null>(null);
  const rewardTimerRef = useRef<number | null>(null);

  const onExerciseOpenChangeRef = useRef(onExerciseOpenChange);
  onExerciseOpenChangeRef.current = onExerciseOpenChange;

  useEffect(() => {
    setActiveExerciseStageId(null);
    setLockedNoticeMessage(null);
    onExerciseOpenChangeRef.current?.(false);
  }, [chapterId]);

  useEffect(() => {
    return () => {
      if (rewardTimerRef.current !== null) {
        window.clearTimeout(rewardTimerRef.current);
      }
    };
  }, []);

  const isMapLocked = alphabetMapMeta?.status === 'locked';

  const openExerciseForStage = (stage: ResolvedPathStage) => {
    if (isMapLocked) {
      setLockedNoticeMessage("Valide d'abord l'étape précédente pour débloquer ce parcours.");
      return;
    }
    if (stage.status === 'locked') {
      const prevStage = stages.find((s) => s.levelNumber === stage.levelNumber - 1);
      setLockedNoticeMessage(getLockedStageNotice(prevStage?.id, state));
      return;
    }
    setLockedNoticeMessage(null);
    onSelectStage(stage.id);
    setActiveExerciseStageId(stage.id);
    onExerciseOpenChange?.(true);
  };

  const closeExerciseToMap = () => {
    setActiveExerciseStageId(null);
    onExerciseOpenChange?.(false);
  };

  const handleStageExamPassed = (stage: ResolvedPathStage, heartsRemaining: number) => {
    onCompleteStage(stage.id, stage.itemIds);
    onCompleteStageExamPassed?.(stage, heartsRemaining);
    const nextStage = stages.find((s) => s.levelNumber === stage.levelNumber + 1) ?? null;
    if (nextStage) {
      onSelectStage(nextStage.id);
    }

    const reward: RecentPathReward = {
      completedStageId: stage.id,
      completedLevel: stage.levelNumber,
      unlockedStageId: nextStage?.id ?? null,
      unlockedLevel: nextStage?.levelNumber ?? null,
      stageTitle: stage.title,
    };
    setRecentReward(reward);

    if (rewardTimerRef.current !== null) {
      window.clearTimeout(rewardTimerRef.current);
    }
    rewardTimerRef.current = window.setTimeout(() => {
      setRecentReward(null);
    }, 3400);
  };

  const handleAdvanceNextMap = onAdvanceToNextMap
    ? () => {
        setActiveExerciseStageId(null);
        onExerciseOpenChange?.(false);
        onAdvanceToNextMap();
      }
    : undefined;

  const exerciseStage = activeExerciseStageId
    ? stages.find((s) => s.id === activeExerciseStageId) ?? null
    : null;

  if (exerciseStage) {
    const isFinalLevel = exerciseStage.levelNumber === stages.length;
    return (
      <StageExerciseView
        chapterId={chapterId}
        stage={exerciseStage}
        totalStages={stages.length}
        state={state}
        onBackToPath={closeExerciseToMap}
        onSpeak={onSpeak}
        onSpeechStatus={onSpeechStatus}
        onMarkTraced={onMarkTraced}
        onCreditMastery={onCreditMastery}
        onStageExamPassed={handleStageExamPassed}
        onStageExamFailed={onFailStageExam}
        onConsumeJoker={onConsumeJoker}
        nextAlphabetMapLabel={isFinalLevel ? nextAlphabetMapLabel : undefined}
        onAdvanceToNextMap={isFinalLevel ? handleAdvanceNextMap : undefined}
      />
    );
  }

  const completedCount = isMapLocked
    ? 0
    : stages.filter((s) => s.status === 'completed').length;
  const totalLevels = stages.length || 5;
  const progressPercent = Math.round((completedCount / totalLevels) * 100);
  const backdrop = getDesertBackdropStage(stages, selectedStageId, chapterId);
  const backdropSrc = DESERT_BACKDROP_IMAGES[backdrop.key];
  const objectPosition = BACKDROP_OBJECT_POSITIONS[backdrop.key];
  const stepSubtitle = BACKDROP_SUBTITLES[backdrop.key];

  return (
    <div data-testid="desert-learning-path" className="mx-auto max-w-xl space-y-4">
      {/* PART 1: Clean Panoramic Banner (zero buttons overlaid on the illustration) */}
      <section className="overflow-hidden rounded-3xl border border-[#F5C542]/40 bg-[#0A0E26] shadow-[0_14px_38px_rgba(3,5,18,0.68)]">
        <div className="relative h-40 sm:h-48 w-full overflow-hidden bg-[#060919]">
          <img
            key={backdrop.key}
            src={backdropSrc}
            alt={backdrop.alt}
            data-testid="desert-path-backdrop"
            data-backdrop-key={backdrop.key}
            data-backdrop-stage={backdrop.stageLevel}
            decoding="async"
            className={`w-full h-full object-cover ${objectPosition} transition-opacity duration-300 ${
              backdrop.key === 'palais_etoile' ? 'brightness-90 saturate-125' : ''
            }`}
          />
          {backdrop.key === 'palais_etoile' && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(18,12,56,0.44)_0%,rgba(67,56,202,0.18)_52%,rgba(10,14,38,0.4)_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_24%,rgba(196,181,253,0.32),transparent_42%),radial-gradient(circle_at_24%_18%,rgba(253,230,138,0.2),transparent_36%)]"
              />
            </>
          )}
          {/* Subtle bottom fade connecting the artwork into the title strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A0E26] via-[#0A0E26]/45 to-transparent"
          />
        </div>

        {/* Step Title, Arabic Preview & Progress Bar */}
        <div className="px-4 sm:px-5 pt-2.5 pb-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 text-xs text-[#2DD4BF] font-semibold">
                <span>
                  {alphabetMapMeta ? `Étape ${alphabetMapMeta.stepNumber} sur 5` : 'Parcours'}
                </span>
                {alphabetMapMeta && (
                  <>
                    <span aria-hidden="true" className="text-[#2DD4BF]/50">
                      ·
                    </span>
                    <span className="tabular-nums">{alphabetMapMeta.letterCount} lettres</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FDE68A] leading-tight">
                {alphabetMapMeta ? alphabetMapMeta.shortName : 'L’oasis'}
              </h2>
              <p className="text-xs sm:text-sm text-[#D6CEBA]">{stepSubtitle}</p>
            </div>

            {alphabetMapMeta && (
              <div className="shrink-0 text-right pt-0.5">
                <p
                  className="font-arabic text-xl sm:text-2xl leading-none text-[#FFF5D6]"
                  lang="ar"
                  dir="rtl"
                >
                  {alphabetMapMeta.arabicPreview}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#D6CEBA]">Progression de l&apos;étape</span>
              <span className="font-bold text-[#FDE68A] tabular-nums">
                {completedCount}/{totalLevels} niveaux ({progressPercent}%)
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`Progression de l'étape ${alphabetMapMeta?.shortName ?? ''}`}
              aria-valuemin={0}
              aria-valuemax={totalLevels}
              aria-valuenow={completedCount}
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#151A3A] border border-white/10"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F5C542] via-[#FDE047] to-[#34D399] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Reward & Locked Notices */}
      {recentReward && (
        <div
          role="status"
          data-testid="path-reward-banner"
          className="animate-stage-unlock rounded-2xl border border-[#10B981]/55 bg-[#064E3B]/90 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#ECFDF5] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#FDE68A] shrink-0" />
            <span className="leading-snug">
              Niveau {recentReward.completedLevel} validé !{' '}
              {recentReward.unlockedLevel
                ? `Niveau ${recentReward.unlockedLevel} débloqué.`
                : 'Parcours terminé !'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRecentReward(null)}
            aria-label="Fermer la récompense"
            className="text-[#D1FAE5]/80 hover:text-white cursor-pointer shrink-0 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {lockedNoticeMessage && (
        <div
          role="status"
          data-testid="locked-stage-notice"
          className="rounded-2xl border border-[#FB923C]/55 bg-[#2C1810]/90 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FFEDD5] flex items-center justify-between gap-2"
        >
          <span className="leading-snug">{lockedNoticeMessage}</span>
          <button
            type="button"
            onClick={() => setLockedNoticeMessage(null)}
            aria-label="Fermer l'avis"
            className="text-[#FFEDD5]/80 hover:text-white cursor-pointer shrink-0 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* PART 2: 5 Vertically Stacked Level Cards Connected by a Golden Progress Line */}
      <ol
        aria-label={`Niveaux de l'étape ${alphabetMapMeta?.shortName ?? ''}`}
        className="space-y-0"
      >
        {stages.map((stage, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === stages.length - 1;
          const effectiveStatus: ResolvedPathStage['status'] = isMapLocked ? 'locked' : stage.status;
          const isCompleted = effectiveStatus === 'completed';
          const isActive = effectiveStatus === 'active';
          const isLocked = effectiveStatus === 'locked';
          const isJustCompleted = !isMapLocked && recentReward?.completedStageId === stage.id;
          const isJustUnlocked = !isMapLocked && recentReward?.unlockedStageId === stage.id;

          const topLineActive = !isMapLocked && !isFirst && stages[idx - 1]?.status === 'completed';
          const bottomLineActive = !isMapLocked && !isLast && isCompleted;
          const lettersPreview = getStageLettersPreview(stage, alphabetMapMeta);

          const stateHint = isCompleted
            ? 'Validé · Réviser'
            : isActive
            ? 'Commencer'
            : 'Verrouillé';

          return (
            <li key={stage.id} className="relative flex items-stretch gap-2.5 sm:gap-3.5">
              {/* Left Golden Vertical Timeline & Numbered Badge */}
              <div
                aria-hidden="true"
                className="relative flex w-10 sm:w-11 shrink-0 flex-col items-center"
              >
                {/* Upper golden connector segment */}
                <span
                  className={`w-[2.5px] flex-1 ${
                    isFirst
                      ? 'bg-transparent'
                      : topLineActive
                      ? 'bg-gradient-to-b from-[#F5C542] to-[#FDE68A]'
                      : 'bg-[#F5C542]/28'
                  }`}
                />

                {/* Numbered Level Badge (1..5) */}
                <span
                  className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full font-display text-sm sm:text-base font-bold tabular-nums transition-transform ${
                    isCompleted
                      ? 'bg-gradient-to-b from-[#34D399] to-[#059669] text-[#042F22] border-2 border-[#FDE68A]/75 shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                      : isActive
                      ? 'bg-gradient-to-b from-[#FEF08A] via-[#F5C542] to-[#C88412] text-[#241304] ring-4 ring-[#F5C542]/20 shadow-[0_0_16px_rgba(245,197,66,0.42)]'
                      : 'bg-[#0F142F] text-[#94A3B8] border border-[#F5C542]/30'
                  } ${isJustCompleted || isJustUnlocked ? 'animate-stage-unlock' : ''}`}
                >
                  {stage.levelNumber}
                </span>

                {/* Lower golden connector segment */}
                <span
                  className={`w-[2.5px] flex-1 ${
                    isLast
                      ? 'bg-transparent'
                      : bottomLineActive
                      ? 'bg-gradient-to-b from-[#FDE68A] to-[#F5C542]'
                      : 'bg-[#F5C542]/28'
                  }`}
                />
              </div>

              {/* Main Level Card */}
              <div className="flex-1 min-w-0 py-1.5 sm:py-2">
                <button
                  type="button"
                  data-testid={`path-node-${stage.levelNumber}`}
                  data-stage-status={effectiveStatus}
                  aria-label={`Niveau ${stage.levelNumber} : ${stage.title} (${stateHint})`}
                  onClick={() => openExerciseForStage(stage)}
                  className={`w-full min-h-[78px] sm:min-h-[84px] rounded-2xl px-3.5 sm:px-4 py-3 text-left flex items-center justify-between gap-3 transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1A1744] via-[#14183E] to-[#111635] border-2 border-[#F5C542]/80 shadow-[0_10px_26px_rgba(3,5,18,0.58)] hover:border-[#FEF08A] active:scale-[0.99] cursor-pointer'
                      : isCompleted
                      ? 'bg-[#0B1C28]/90 border border-[#10B981]/45 hover:border-[#F5C542]/65 active:scale-[0.99] cursor-pointer'
                      : 'bg-[#0A0E24]/80 border border-white/10 opacity-90 hover:border-[#F5C542]/35 cursor-pointer'
                  }`}
                >
                  {/* Center: Clear Lesson Title + Relevant Arabic Letters */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="space-y-0.5">
                      <h3
                        className={`font-display text-sm sm:text-base font-bold leading-snug ${
                          isActive
                            ? 'text-[#FDE68A]'
                            : isCompleted
                            ? 'text-[#ECFDF5]'
                            : 'text-[#CBD5E1]'
                        }`}
                      >
                        {stage.title}
                      </h3>
                      <p
                        className={`text-[11px] sm:text-xs leading-snug ${
                          isLocked ? 'text-[#94A3B8]' : 'text-[#D6CEBA]'
                        }`}
                      >
                        {stage.subtitle}
                      </p>
                    </div>

                    <p
                      className={`font-arabic text-lg sm:text-xl leading-relaxed tracking-wide truncate ${
                        isActive
                          ? 'text-[#FFF7D6]'
                          : isCompleted
                          ? 'text-[#A7F3D0]'
                          : 'text-[#94A3B8]'
                      }`}
                      lang="ar"
                      dir="rtl"
                    >
                      {lettersPreview}
                    </p>
                  </div>

                  {/* Right Action Control */}
                  <div className="shrink-0 flex items-center justify-center">
                    {isActive ? (
                      <span className="gold-cta inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 sm:px-4 py-2 font-display text-xs sm:text-sm font-bold whitespace-nowrap shrink-0">
                        Commencer
                      </span>
                    ) : isCompleted ? (
                      <span
                        title="Niveau terminé · Toucher pour réviser"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981]/20 border border-[#34D399]/65 text-[#34D399]"
                      >
                        <Check className="w-5 h-5 stroke-[2.75]" />
                      </span>
                    ) : (
                      <span
                        title="Niveau verrouillé"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/5 border border-white/15 text-[#94A3B8]"
                      >
                        <Lock className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
