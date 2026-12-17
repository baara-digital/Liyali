import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { PlayerState } from '../../game/engine';
import {
  DesertBackdropKey,
  getDesertBackdropStage,
  PathChapterId,
  ResolvedPathStage,
} from '../../game/learningPath';
import { SpeechStatus } from '../../utils/speech';
import { SculptedPathMedallion } from '../art/SculptedPathMedallion';
import { StageExerciseView } from './StageExerciseView';

interface PathPoint {
  x: number;
  y: number;
  labelSide: 'left' | 'right';
}

const NODE_COORDS: PathPoint[] = [
  { x: 120, y: 84, labelSide: 'right' },
  { x: 280, y: 222, labelSide: 'left' },
  { x: 120, y: 360, labelSide: 'right' },
  { x: 280, y: 498, labelSide: 'left' },
  { x: 140, y: 636, labelSide: 'right' },
];

const SEGMENT_PATHS = [
  'M 120 84 C 225 110, 290 155, 280 222',
  'M 280 222 C 270 289, 130 293, 120 360',
  'M 120 360 C 110 427, 270 431, 280 498',
  'M 280 498 C 290 564, 195 595, 140 636',
];

const DESERT_BACKDROP_IMAGES: Record<DesertBackdropKey, string> = {
  oasis: ILLUSTRATIONS.decorOasis,
  dunes: ILLUSTRATIONS.decorDunes,
  caverne: ILLUSTRATIONS.decorCaverne,
  palais: ILLUSTRATIONS.decorPalais,
};

interface RecentPathReward {
  completedStageId: string;
  completedLevel: number;
  unlockedStageId: string | null;
  unlockedLevel: number | null;
  stageTitle: string;
}

interface DesertLearningPathProps {
  chapterId: PathChapterId;
  stages: ResolvedPathStage[];
  selectedStageId: string;
  onSelectStage: (stageId: string) => void;
  state: PlayerState;
  onSpeak: (text: string, slow: boolean) => void;
  onSpeechStatus: (status: SpeechStatus) => void;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onCompleteStage: (stageId: string, itemIds: string[]) => void;
  onStartQuiz: (quizId: 'prologue_quiz' | 'aladin_1_quiz', useOasisQuiz?: boolean) => void;
  onExerciseOpenChange?: (open: boolean) => void;
  onStageRewardCelebration?: (title: string, subtitle?: string) => void;
}

export const DesertLearningPath: React.FC<DesertLearningPathProps> = ({
  chapterId,
  stages,
  selectedStageId,
  onSelectStage,
  state,
  onSpeak,
  onSpeechStatus,
  onMarkTraced,
  onCreditMastery,
  onCompleteStage,
  onStartQuiz,
  onExerciseOpenChange,
  onStageRewardCelebration,
}) => {
  const [activeExerciseStageId, setActiveExerciseStageId] = useState<string | null>(null);
  const [lockedNoticeStageId, setLockedNoticeStageId] = useState<string | null>(null);
  const [recentReward, setRecentReward] = useState<RecentPathReward | null>(null);
  const rewardTimerRef = useRef<number | null>(null);

  const onExerciseOpenChangeRef = useRef(onExerciseOpenChange);
  onExerciseOpenChangeRef.current = onExerciseOpenChange;

  useEffect(() => {
    setActiveExerciseStageId(null);
    setLockedNoticeStageId(null);
    onExerciseOpenChangeRef.current?.(false);
  }, [chapterId]);

  useEffect(() => {
    return () => {
      if (rewardTimerRef.current !== null) {
        window.clearTimeout(rewardTimerRef.current);
      }
    };
  }, []);

  const openExerciseForStage = (stage: ResolvedPathStage) => {
    if (stage.status === 'locked') {
      setLockedNoticeStageId(stage.id);
      return;
    }
    setLockedNoticeStageId(null);
    onSelectStage(stage.id);
    setActiveExerciseStageId(stage.id);
    onExerciseOpenChange?.(true);
  };

  const closeExerciseToMap = () => {
    setActiveExerciseStageId(null);
    onExerciseOpenChange?.(false);
  };

  const handleStageMiniQuizSuccess = (stage: ResolvedPathStage) => {
    onCompleteStage(stage.id, stage.itemIds);
    const nextStage = stages.find((s) => s.levelNumber === stage.levelNumber + 1) ?? null;
    if (nextStage) {
      onSelectStage(nextStage.id);
    }

    setActiveExerciseStageId(null);
    onExerciseOpenChange?.(false);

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

  const exerciseStage = activeExerciseStageId
    ? stages.find((s) => s.id === activeExerciseStageId) ?? null
    : null;

  if (exerciseStage) {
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
        onStageMiniQuizSuccess={handleStageMiniQuizSuccess}
        onStartQuiz={onStartQuiz}
      />
    );
  }

  const activeOrSelectedId =
    stages.find((s) => s.id === selectedStageId && s.status !== 'locked')?.id ??
    stages.find((s) => s.status === 'active')?.id ??
    stages[0]?.id;

  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const backdrop = getDesertBackdropStage(stages, selectedStageId);
  const backdropSrc = DESERT_BACKDROP_IMAGES[backdrop.key];

  return (
    <div className="mx-auto max-w-xl">
      <div
        data-testid="desert-learning-path"
        className="relative w-full overflow-hidden rounded-3xl border-2 border-[#F5C542]/50 bg-[#060919] shadow-[0_18px_48px_rgba(3,5,18,0.85)]"
      >
        {/* LAYER 0: Full-Bleed Vertical Stage Illustration + Protective Dark Scrim */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img
            key={backdrop.key}
            src={backdropSrc}
            alt={backdrop.alt}
            data-testid="desert-path-backdrop"
            data-backdrop-key={backdrop.key}
            data-backdrop-stage={backdrop.stageLevel}
            decoding="async"
            className="w-full h-full object-cover object-center transition-opacity duration-500"
          />
          {/* Subtle dark veil preserving artwork richness while keeping path, text & labels legible */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#050817]/38"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#060919]/82 via-[#060919]/25 to-[#060919]/78"
          />
        </div>

        {/* Header Ribbon over Full-Bleed Artwork */}
        <div className="relative z-20 px-4 pt-3.5 pb-1.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2DD4BF] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              {chapterId === 'prologue' ? 'Parcours du Prologue' : 'Parcours · Conte 1 : Aladin'}
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#FDE68A] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              {chapterId === 'prologue' ? 'La route des 5 clés' : 'La traversée de l’oasis'}
            </h2>
          </div>
          <span className="rounded-full bg-[#060919]/70 border border-[#F5C542]/40 px-2.5 py-0.5 text-xs font-bold text-[#FDE68A] tabular-nums backdrop-blur-sm">
            {completedCount}/5 étapes
          </span>
        </div>

        {/* Short Reward Banner upon returning from a validated mini-quiz */}
        {recentReward && (
          <div
            role="status"
            data-testid="path-reward-banner"
            className="animate-stage-unlock relative z-20 mx-3.5 mt-1.5 rounded-2xl border border-[#10B981]/65 bg-gradient-to-r from-[#064E3B]/95 via-[#065F46]/95 to-[#0F2C3D]/95 px-3.5 py-2.5 text-xs font-bold text-[#ECFDF5] shadow-[0_0_24px_rgba(16,185,129,0.45)] flex items-center justify-between gap-2 overflow-hidden"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#FDE68A] shrink-0" />
              <span className="truncate sm:whitespace-normal">
                Niveau {recentReward.completedLevel} validé !{' '}
                {recentReward.unlockedLevel
                  ? `Niveau ${recentReward.unlockedLevel} débloqué sur le chemin.`
                  : 'Toutes les étapes précédentes sont validées.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRecentReward(null)}
              aria-label="Fermer la récompense"
              className="text-[#D1FAE5]/80 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {lockedNoticeStageId && (
          <div
            role="status"
            className="relative z-20 mx-3.5 mt-1.5 rounded-xl border border-[#FB923C]/50 bg-[#2C1810]/90 px-3 py-1.5 text-xs font-semibold text-[#FFEDD5] flex items-center justify-between gap-2"
          >
            <span>Réussis d&apos;abord l&apos;étape précédente pour débloquer celle-ci.</span>
            <button
              type="button"
              onClick={() => setLockedNoticeStageId(null)}
              aria-label="Fermer l'avis"
              className="text-[#FFEDD5]/80 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Coordinated S-Path Canvas (400 x 720 coordinate system) */}
        <div className="relative w-full h-[548px] sm:h-[612px]">
          {/* LAYER 1: Dotted Golden S-Curve Path with soft dark contrast halo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 720"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {SEGMENT_PATHS.map((d, idx) => {
              const segmentUnlocked = stages[idx]?.status === 'completed';
              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(5, 8, 23, 0.56)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={segmentUnlocked ? 'rgba(245, 197, 66, 0.35)' : 'rgba(245, 197, 66, 0.16)'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={segmentUnlocked ? '#FDE68A' : 'rgba(245, 197, 66, 0.65)'}
                    strokeWidth="4.2"
                    strokeDasharray="10 10"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </svg>

          {/* LAYER 2: 5 Zigzag Sculpted Round Medallions */}
          {stages.map((stage, idx) => {
            const coord = NODE_COORDS[idx] ?? NODE_COORDS[0];
            const leftPct = `${(coord.x / 400) * 100}%`;
            const topPct = `${(coord.y / 720) * 100}%`;
            const isSelected = activeOrSelectedId === stage.id && stage.status !== 'locked';
            const isRightLabel = coord.labelSide === 'right';
            const isJustCompleted = recentReward?.completedStageId === stage.id;
            const isJustUnlocked = recentReward?.unlockedStageId === stage.id;

            const medallionSizeClasses =
              stage.status === 'completed'
                ? 'w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] hover:scale-105 active:scale-95 cursor-pointer'
                : stage.status === 'active'
                ? 'w-[80px] h-[80px] sm:w-[88px] sm:h-[88px] hover:scale-105 active:scale-95 cursor-pointer'
                : 'w-[68px] h-[68px] sm:w-[74px] sm:h-[74px] opacity-90 cursor-not-allowed';

            const stateHint =
              stage.status === 'completed'
                ? 'Validé · Réviser'
                : stage.status === 'active'
                ? 'Étape en cours'
                : 'Verrouillé';

            return (
              <div
                key={stage.id}
                style={{ left: leftPct, top: topPct }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              >
                <div className="relative flex items-center justify-center">
                  {stage.status === 'active' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -m-3 rounded-full bg-[#F5C542]/40 blur-lg animate-lamp-glow pointer-events-none"
                    />
                  )}

                  {stage.status === 'completed' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -m-1.5 rounded-full bg-[#10B981]/25 blur-md pointer-events-none"
                    />
                  )}

                  {(isJustCompleted || isJustUnlocked) && (
                    <span
                      aria-hidden="true"
                      className="animate-sparkle-burst absolute -inset-3 rounded-full border-2 border-[#FDE68A]/85 pointer-events-none"
                    />
                  )}

                  <button
                    type="button"
                    data-testid={`path-node-${stage.levelNumber}`}
                    data-stage-status={stage.status}
                    aria-label={`Étape ${stage.levelNumber} : ${stage.title} (${stateHint})`}
                    onClick={() => openExerciseForStage(stage)}
                    className={`relative rounded-full inline-flex items-center justify-center transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2DD4BF] ${medallionSizeClasses} ${
                      isSelected ? 'drop-shadow-[0_0_16px_rgba(253,230,138,0.65)]' : ''
                    } ${isJustCompleted || isJustUnlocked ? 'animate-stage-unlock' : ''}`}
                  >
                    <SculptedPathMedallion
                      idKey={stage.id}
                      status={stage.status}
                      levelNumber={stage.levelNumber}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => openExerciseForStage(stage)}
                    className={`absolute top-1/2 -translate-y-1/2 w-[144px] sm:w-[174px] rounded-2xl px-2.5 py-1.5 backdrop-blur-sm border transition ${
                      isRightLabel
                        ? 'left-full ml-2.5 sm:ml-3.5 text-left'
                        : 'right-full mr-2.5 sm:mr-3.5 text-right'
                    } ${
                      stage.status === 'completed'
                        ? 'bg-[#082E28]/85 border-[#10B981]/50 hover:border-[#F5C542] cursor-pointer'
                        : stage.status === 'active'
                        ? 'bg-[#19153D]/92 border-[#F5C542]/70 shadow-lg cursor-pointer'
                        : 'bg-[#0C1026]/80 border-white/10 opacity-75 cursor-not-allowed'
                    }`}
                  >
                    <div
                      className={`flex items-baseline gap-1.5 ${
                        isRightLabel ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      <span
                        className="font-arabic text-lg sm:text-xl leading-none text-[#FDE68A] whitespace-nowrap shrink-0"
                        lang="ar"
                      >
                        {stage.arabicBadge}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#F8F4E8] truncate">
                        {stage.title}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] font-semibold text-[#D6CEBA] truncate">
                      {stage.status === 'completed'
                        ? '✓ Validé · Réviser'
                        : stage.status === 'active'
                        ? stage.subtitle
                        : 'Niveau verrouillé'}
                    </p>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
