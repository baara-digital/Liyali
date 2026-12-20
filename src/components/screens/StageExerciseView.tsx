import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SpeakerIcon } from '../ui/SpeakerIcon';
import { getLessonItemIllustration } from '../../data/illustrations';
import { JokerPowerId, PlayerState } from '../../game/engine';
import { getEliminatedOptionIds, getFirstLetterHint } from '../../game/jokers';
import { PathChapterId, ResolvedPathStage } from '../../game/learningPath';
import {
  buildBlindTrainingQuestions,
  buildFinalExamQuestions,
  buildPairMicroQuestions,
  evaluateExamOutcome,
  getStageLessonItems,
  groupItemsIntoPairs,
  INSUFFICIENT_HEARTS_MESSAGE,
  isPhase1DiscoveryComplete,
  MAX_EXAM_HEARTS,
} from '../../game/lessonPhases';
import { SpeechStatus } from '../../utils/speech';
import { JokerPowerBar } from '../ui/JokerPowerBar';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { WritingCanvas } from '../ui/WritingCanvas';

type LessonPhase = 'discovery' | 'training' | 'exam';

interface StageExerciseViewProps {
  chapterId: PathChapterId;
  stage: ResolvedPathStage;
  totalStages: number;
  state: PlayerState;
  onBackToPath: () => void;
  onSpeak: (text: string, slow: boolean) => void;
  onSpeechStatus: (status: SpeechStatus) => void;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onStageExamPassed: (stage: ResolvedPathStage, heartsRemaining: number) => void;
  onStageExamFailed: (stageId: string) => void;
  onConsumeJoker?: (jokerId: JokerPowerId) => boolean;
  nextAlphabetMapLabel?: string;
  onAdvanceToNextMap?: () => void;
}

export const StageExerciseView: React.FC<StageExerciseViewProps> = ({
  chapterId,
  stage,
  totalStages,
  state,
  onBackToPath,
  onSpeak,
  onMarkTraced,
  onCreditMastery,
  onStageExamPassed,
  onStageExamFailed,
  onConsumeJoker,
  nextAlphabetMapLabel,
  onAdvanceToNextMap,
}) => {
  const items = useMemo(() => getStageLessonItems(stage), [stage.id]);
  const pairs = useMemo(() => groupItemsIntoPairs(items), [items]);
  const trainingQuestions = useMemo(() => buildBlindTrainingQuestions(items), [items]);
  const examQuestions = useMemo(() => buildFinalExamQuestions(stage, items), [stage.id, items]);

  const [phase, setPhase] = useState<LessonPhase>('discovery');

  // Phase 1: Découverte 2 par 2 en petits cycles (Découverte -> 2 micro-questions)
  const [pairIdx, setPairIdx] = useState(0);
  const [pairStep, setPairStep] = useState<'learn' | 'practice'>('learn');
  const [selectedInPair, setSelectedInPair] = useState(0);
  const [completedPairIndices, setCompletedPairIndices] = useState<number[]>([]);
  const [pairQuizIdx, setPairQuizIdx] = useState(0);
  const [pairQuizSelected, setPairQuizSelected] = useState<string | null>(null);
  const [pairQuizFeedback, setPairQuizFeedback] = useState<{ correct: boolean } | null>(null);
  const [tracedLocalIds, setTracedLocalIds] = useState<Record<string, boolean>>({});

  // Phase 2: Entraînement aveugle (6 questions mélangées)
  const [trainingIdx, setTrainingIdx] = useState(0);
  const [trainingSelected, setTrainingSelected] = useState<string | null>(null);
  const [trainingFeedback, setTrainingFeedback] = useState<{ correct: boolean } | null>(null);

  // Phase 3: Examen final (3 cœurs, 5 questions sans aide)
  const [examIdx, setExamIdx] = useState(0);
  const [examHearts, setExamHearts] = useState(MAX_EXAM_HEARTS);
  const [examSelected, setExamSelected] = useState<string | null>(null);
  const [examFeedback, setExamFeedback] = useState<{ correct: boolean; shielded?: boolean } | null>(null);
  const [examFinishedHearts, setExamFinishedHearts] = useState<number | null>(null);

  // Per-question joker state (resets on question change)
  const [readingClueActive, setReadingClueActive] = useState(false);
  const [translationClueActive, setTranslationClueActive] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [firstLetterClue, setFirstLetterClue] = useState('');
  const [shieldActive, setShieldActive] = useState(false);

  const clearQuestionJokers = () => {
    setReadingClueActive(false);
    setTranslationClueActive(false);
    setEliminatedIds([]);
    setFirstLetterClue('');
  };

  const onSpeakRef = useRef(onSpeak);
  onSpeakRef.current = onSpeak;
  const lastAutoSpokenKeyRef = useRef<string | null>(null);

  const resetLesson = () => {
    lastAutoSpokenKeyRef.current = null;
    setPhase('discovery');
    setPairIdx(0);
    setPairStep('learn');
    setSelectedInPair(0);
    setCompletedPairIndices([]);
    setPairQuizIdx(0);
    setPairQuizSelected(null);
    setPairQuizFeedback(null);
    setTrainingIdx(0);
    setTrainingSelected(null);
    setTrainingFeedback(null);
    setExamIdx(0);
    setExamHearts(MAX_EXAM_HEARTS);
    setExamSelected(null);
    setExamFeedback(null);
    setExamFinishedHearts(null);
    clearQuestionJokers();
    setShieldActive(false);
  };

  useEffect(() => {
    resetLesson();
  }, [stage.id]);

  const safePairIdx = Math.min(pairIdx, Math.max(0, pairs.length - 1));
  const currentPair = pairs[safePairIdx] ?? [];
  const pairQuestions = useMemo(
    () => buildPairMicroQuestions(currentPair, safePairIdx),
    [currentPair, safePairIdx]
  );
  const currentPairQ = pairQuestions[pairQuizIdx] ?? null;
  const isCurrentPairCompleted = completedPairIndices.includes(safePairIdx);
  const allPairsCompleted = isPhase1DiscoveryComplete(completedPairIndices, pairs.length);
  const firstIncompletePairIdx = pairs.findIndex((_, idx) => !completedPairIndices.includes(idx));
  const highestUnlockedPairIdx =
    firstIncompletePairIdx === -1 ? Math.max(0, pairs.length - 1) : firstIncompletePairIdx;

  // Auto-play audio strictly once per pure listening question in Phase 1 practice, Phase 2 & Phase 3
  const currentTrainingQ = trainingQuestions[trainingIdx] ?? null;
  const currentExamQ = examQuestions[examIdx] ?? null;

  useEffect(() => {
    if (phase === 'discovery' && pairStep === 'practice' && currentPairQ?.kind === 'listening') {
      const key = `pair:${currentPairQ.id}`;
      if (lastAutoSpokenKeyRef.current !== key) {
        lastAutoSpokenKeyRef.current = key;
        onSpeakRef.current(currentPairQ.speechText, false);
      }
    } else if (phase === 'training' && currentTrainingQ?.kind === 'listening') {
      const key = `training:${currentTrainingQ.id}`;
      if (lastAutoSpokenKeyRef.current !== key) {
        lastAutoSpokenKeyRef.current = key;
        onSpeakRef.current(currentTrainingQ.speechText, false);
      }
    } else if (
      phase === 'exam' &&
      examFinishedHearts === null &&
      currentExamQ?.kind === 'listening'
    ) {
      const key = `exam:${currentExamQ.id}`;
      if (lastAutoSpokenKeyRef.current !== key) {
        lastAutoSpokenKeyRef.current = key;
        onSpeakRef.current(currentExamQ.speechText, false);
      }
    }
  }, [
    phase,
    pairStep,
    pairQuizIdx,
    currentPairQ,
    trainingIdx,
    examIdx,
    examFinishedHearts,
    currentTrainingQ,
    currentExamQ,
  ]);

  const safeCardInPair = Math.min(selectedInPair, Math.max(0, currentPair.length - 1));
  const activeTraceItem = currentPair[safeCardInPair] ?? currentPair[0] ?? items[0];

  const heroIllustration = getLessonItemIllustration(
    activeTraceItem?.masteryItemId ?? stage.itemIds[0] ?? 'letter_ba',
    chapterId === 'aladin_1' ? 'aladin_1' : 'prologue'
  );

  const isTraceDone = (itemId: string, masteryItemId?: string) =>
    Boolean(tracedLocalIds[itemId]) ||
    (masteryItemId ? state.tracedLetters.includes(masteryItemId) : false);

  const handleSelectPair = (nextIdx: number) => {
    if (nextIdx > highestUnlockedPairIdx) return;
    setPairIdx(nextIdx);
    setPairStep('learn');
    setSelectedInPair(0);
    setPairQuizIdx(0);
    setPairQuizSelected(null);
    setPairQuizFeedback(null);
    const firstCard = pairs[nextIdx]?.[0];
    if (firstCard) {
      onSpeak(firstCard.speechText, false);
    }
  };

  const startPairPractice = () => {
    setPairStep('practice');
    setPairQuizIdx(0);
    setPairQuizSelected(null);
    setPairQuizFeedback(null);
  };

  const handleAnswerPairQuiz = (optionId: string) => {
    if (!currentPairQ || pairQuizFeedback) return;
    setPairQuizSelected(optionId);
    const isCorrect = optionId === currentPairQ.correctOptionId;
    setPairQuizFeedback({ correct: isCorrect });
    if (pairQuizIdx + 1 >= pairQuestions.length) {
      setCompletedPairIndices((prev) => (prev.includes(safePairIdx) ? prev : [...prev, safePairIdx]));
    }
  };

  const handleNextPairQuiz = () => {
    clearQuestionJokers();
    if (pairQuizIdx + 1 < pairQuestions.length) {
      setPairQuizIdx((idx) => idx + 1);
      setPairQuizSelected(null);
      setPairQuizFeedback(null);
    } else if (safePairIdx + 1 < pairs.length) {
      handleSelectPair(safePairIdx + 1);
    } else if (allPairsCompleted) {
      startTrainingPhase();
    }
  };

  const startTrainingPhase = () => {
    if (!allPairsCompleted) return;
    clearQuestionJokers();
    setPhase('training');
    setTrainingIdx(0);
    setTrainingSelected(null);
    setTrainingFeedback(null);
  };

  const startExamPhase = () => {
    clearQuestionJokers();
    setShieldActive(false);
    setPhase('exam');
    setExamIdx(0);
    setExamHearts(MAX_EXAM_HEARTS);
    setExamSelected(null);
    setExamFeedback(null);
    setExamFinishedHearts(null);
  };

  const handleAnswerTraining = (optionId: string) => {
    if (!currentTrainingQ || trainingFeedback) return;
    setTrainingSelected(optionId);
    const isCorrect = optionId === currentTrainingQ.correctOptionId;
    setTrainingFeedback({ correct: isCorrect });
  };

  const handleNextTraining = () => {
    clearQuestionJokers();
    if (trainingIdx + 1 < trainingQuestions.length) {
      setTrainingIdx((idx) => idx + 1);
      setTrainingSelected(null);
      setTrainingFeedback(null);
    } else {
      startExamPhase();
    }
  };

  const handleAnswerExam = (optionId: string) => {
    if (!currentExamQ || examFeedback || examFinishedHearts !== null) return;
    setExamSelected(optionId);
    const isCorrect = optionId === currentExamQ.correctOptionId;
    if (!isCorrect) {
      if (shieldActive) {
        setShieldActive(false);
        setExamFeedback({ correct: false, shielded: true });
        return;
      }
      setExamHearts((h) => Math.max(0, h - 1));
    }
    setExamFeedback({ correct: isCorrect });
  };

  const handleNextExam = () => {
    clearQuestionJokers();
    if (examIdx + 1 < examQuestions.length) {
      setExamIdx((idx) => idx + 1);
      setExamSelected(null);
      setExamFeedback(null);
    } else {
      const outcome = evaluateExamOutcome(examHearts);
      setExamFinishedHearts(examHearts);
      if (outcome.passed) {
        onStageExamPassed(stage, examHearts);
      } else {
        onStageExamFailed(stage.id);
      }
    }
  };

  const activateJokerForQuestion = (
    jokerId: JokerPowerId,
    options: { id: string; label: string }[],
    correctOptionId: string
  ) => {
    if (!onConsumeJoker) return;
    if (!onConsumeJoker(jokerId)) return;
    if (jokerId === 'reading') {
      setReadingClueActive(true);
    } else if (jokerId === 'translation') {
      setTranslationClueActive(true);
    } else if (jokerId === 'fifty_fifty') {
      const eliminated = getEliminatedOptionIds(options, correctOptionId, 2);
      if (eliminated.length > 0) {
        setEliminatedIds(eliminated);
      }
      if (eliminated.length < 2) {
        const rightOpt = options.find((o) => o.id === correctOptionId);
        if (rightOpt) setFirstLetterClue(getFirstLetterHint(rightOpt.label));
      }
    } else if (jokerId === 'shield') {
      setShieldActive(true);
    }
  };

  const phaseNumber = phase === 'discovery' ? 1 : phase === 'training' ? 2 : 3;

  return (
    <section
      data-testid="stage-exercise-view"
      data-lesson-phase={phase}
      aria-label={`Leçon du niveau ${stage.levelNumber} : ${stage.title}`}
      className="mx-auto max-w-2xl space-y-3"
    >
      {/* Top Bar: Back to Desert Path + Stage Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="back-to-path-btn"
          onClick={onBackToPath}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#F5C542]/35 bg-[#12163D] text-xs sm:text-sm font-bold text-[#FDE68A] hover:border-[#F5C542] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Retour au parcours</span>
        </button>

        <div className="text-right min-w-0">
          <p className="text-[11px] font-extrabold text-[#2DD4BF] tabular-nums">
            Niveau {stage.levelNumber}/{totalStages} ·{' '}
            {stage.status === 'completed' ? 'Validé ✓' : 'En cours'}
          </p>
          <h2 className="font-display text-sm sm:text-base font-bold text-[#FDE68A] truncate">
            {stage.title}
          </h2>
        </div>
      </div>

      {/* Main Lesson Card */}
      <div className="arabesque-panel rounded-3xl overflow-hidden border-2 border-[#F5C542]/45 shadow-2xl">
        {/* Compact Header Banner + 3-Phase Stepper / Hearts in Exam */}
        <div className="relative h-20 sm:h-24 w-full">
          <ProgressiveImage
            src={heroIllustration}
            alt={`Illustration du niveau ${stage.levelNumber} : ${stage.title}`}
            priority
            className="w-full h-full"
            imgClassName="w-full h-full object-cover object-[50%_20%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D112E] via-[#0D112E]/65 to-[#060919]/35"
          />
          <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#F8F4E8] truncate">
                {phase === 'discovery'
                  ? 'Phase 1 · Découverte 2 par 2'
                  : phase === 'training'
                  ? 'Phase 2 · Entraînement sans aide'
                  : 'Phase 3 · Examen final'}
              </p>
              <p className="text-[11px] text-[#D6CEBA] truncate">
                {phase === 'discovery'
                  ? stage.ruleBanner ?? stage.subtitle
                  : phase === 'training'
                  ? '6 questions mélangées · écoute & lecture pures'
                  : '5 questions sans aide · minimum 2 cœurs requis'}
              </p>
            </div>

            {phase === 'exam' ? (
              <div
                data-testid="exam-hearts"
                data-hearts={examHearts}
                aria-label={`Vies restantes : ${examHearts} sur ${MAX_EXAM_HEARTS}`}
                className="flex items-center gap-1.5 rounded-xl bg-[#090D24]/90 border border-[#F5C542]/35 px-2.5 py-1.5 shrink-0"
              >
                {Array.from({ length: MAX_EXAM_HEARTS }).map((_, idx) => {
                  const alive = idx < examHearts;
                  return (
                    <Heart
                      key={idx}
                      aria-hidden="true"
                      className={`w-4 h-4 transition-transform ${
                        alive
                          ? 'text-[#FB7185] fill-[#FB7185] scale-100'
                          : 'text-[#64748B] scale-90 opacity-45'
                      }`}
                    />
                  );
                })}
                <span className="text-xs font-extrabold text-[#F8F4E8] tabular-nums ml-0.5 whitespace-nowrap">
                  {examHearts}/3
                </span>
              </div>
            ) : (
              <span className="text-xs font-extrabold text-[#2DD4BF] tabular-nums whitespace-nowrap shrink-0">
                Phase {phaseNumber}/3
              </span>
            )}
          </div>
        </div>

        {/* Clean Phase Step Indicator (unboxed typographic progress) */}
        <div
          aria-label="Progression des 3 phases"
          className="px-4 pt-3 pb-1 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold border-b border-white/10"
        >
          <span className={phase === 'discovery' ? 'text-[#F5C542]' : 'text-[#34D399]'}>
            1. Découverte {phaseNumber > 1 ? '✓' : ''}
          </span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span
            className={
              phase === 'training'
                ? 'text-[#F5C542]'
                : phaseNumber > 2
                ? 'text-[#34D399]'
                : 'text-[#94A3B8]'
            }
          >
            2. Entraînement {phaseNumber > 2 ? '✓' : ''}
          </span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className={phase === 'exam' ? 'text-[#F5C542]' : 'text-[#94A3B8]'}>
            3. Examen (3 cœurs)
          </span>
        </div>

        <div className="p-3.5 sm:p-5 space-y-4">
          {/* ================================================================
              PHASE 1 : DÉCOUVERTE 2 PAR 2 (3 cycles : Découvrir + 2 questions)
              ================================================================ */}
          {phase === 'discovery' && (
            <div data-testid="phase-discovery-panel" className="space-y-3.5">
              {/* Cycle Header & Locked/Completed Step Tabs */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#2DD4BF] tabular-nums">
                  Cycle {safePairIdx + 1}/{pairs.length} ·{' '}
                  {pairStep === 'learn'
                    ? `${currentPair.length} ${
                        stage.levelNumber === 5 ? 'mot' : 'lettre'
                      }${currentPair.length > 1 ? 's' : ''} à découvrir`
                    : `Mini-exercice ${pairQuizIdx + 1}/${pairQuestions.length}`}
                </span>
                {pairs.length > 1 && (
                  <div className="flex items-center gap-1" role="tablist" aria-label="Cycles de 2 lettres">
                    {pairs.map((p, idx) => {
                      const isCurrent = idx === safePairIdx;
                      const isDone = completedPairIndices.includes(idx);
                      const isLocked = idx > highestUnlockedPairIdx;
                      return (
                        <button
                          key={p[0]?.id ?? idx}
                          type="button"
                          role="tab"
                          data-testid={`pair-tab-${idx}`}
                          data-pair-status={isDone ? 'completed' : isLocked ? 'locked' : 'active'}
                          aria-selected={isCurrent}
                          disabled={isLocked}
                          onClick={() => handleSelectPair(idx)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums ${
                            isCurrent
                              ? 'bg-[#F5C542] text-[#1F1206] cursor-pointer'
                              : isDone
                              ? 'bg-[#064E3B]/80 text-[#D1FAE5] border border-[#10B981]/55 hover:border-[#F5C542] cursor-pointer'
                              : isLocked
                              ? 'bg-[#0D122C] text-[#64748B] border border-white/10 cursor-not-allowed'
                              : 'bg-[#090D24] text-[#FDE68A] border border-[#F5C542]/45 hover:border-[#F5C542] cursor-pointer'
                          }`}
                        >
                          <span>
                            {idx * 2 + 1}–{idx * 2 + p.length}
                          </span>
                          {isDone ? (
                            <Check className="w-3 h-3 text-[#34D399]" aria-hidden="true" />
                          ) : isLocked ? (
                            <Lock className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {pairStep === 'learn' ? (
                <>
                  {/* 2 Cards Side-by-Side */}
                  <div
                    data-testid="discovery-pair-grid"
                    className={`grid gap-2.5 ${
                      currentPair.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {currentPair.map((item, idx) => {
                      const isTraceTarget = idx === safeCardInPair;
                      const traced = isTraceDone(item.id, item.masteryItemId);
                      return (
                        <div
                          key={item.id}
                          data-testid={`discovery-card-${idx}`}
                          className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                            isTraceTarget
                              ? 'bg-[#11163A] border-[#F5C542]/70 shadow-[0_0_18px_rgba(245,197,66,0.16)]'
                              : 'bg-[#090D24]/85 border-white/15'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="font-arabic text-4xl sm:text-5xl text-[#FDE68A] leading-[1.4] shrink-0"
                                lang="ar"
                              >
                                {item.arabic}
                              </span>
                              <div className="min-w-0">
                                {state.showReadingHints && (
                                  <p className="text-sm font-extrabold text-[#2DD4BF] truncate">
                                    {item.shortSound}
                                  </p>
                                )}
                                {(!state.showReadingHints ||
                                  item.pronunciationLabel.toLowerCase() !==
                                    item.shortSound.toLowerCase()) && (
                                  <p className="text-xs text-[#E2D9C5] leading-snug">
                                    {state.showReadingHints &&
                                    item.pronunciationLabel
                                      .toLowerCase()
                                      .startsWith(`${item.shortSound.toLowerCase()} — `)
                                      ? item.pronunciationLabel.slice(item.shortSound.length + 3)
                                      : item.pronunciationLabel}
                                  </p>
                                )}
                              </div>
                            </div>

                            {traced && (
                              <span className="text-xs font-bold text-[#34D399] inline-flex items-center gap-1 shrink-0">
                                <Check className="w-3.5 h-3.5" />
                                <span>Tracé</span>
                              </span>
                            )}
                          </div>

                          {/* Visual Tip (position des points / voyelle) */}
                          <div className="rounded-xl bg-[#070B1F] border border-[#F5C542]/20 px-3 py-2 flex items-start gap-2">
                            <Eye className="w-4 h-4 text-[#F5C542] shrink-0 mt-0.5" />
                            <p className="text-xs text-[#EFE0BA] leading-snug">
                              <span className="font-bold text-[#FDE68A]">Astuce visuelle : </span>
                              {item.visualTip}
                            </p>
                          </div>

                          {/* Audio + Select for Quick Finger Tracing */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(item.speechText, false)}
                              className="flex-1 min-h-[40px] px-2.5 py-1.5 rounded-xl gold-cta font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <SpeakerIcon speechText={item.speechText} slow={false} className="w-3.5 h-3.5 shrink-0" />
                              <span>Écouter</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onSpeak(item.speechText, true)}
                              className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-xs inline-flex items-center justify-center gap-1 hover:bg-[#134057] cursor-pointer whitespace-nowrap"
                            >
                              <SpeakerIcon
                                speechText={item.speechText}
                                slow={true}
                                className="w-3.5 h-3.5 shrink-0"
                                idleIcon={<RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                              />
                              <span>Lent</span>
                            </button>
                            {currentPair.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setSelectedInPair(idx)}
                                className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                                  isTraceTarget
                                    ? 'border-[#F5C542] bg-[#281E09] text-[#FDE68A]'
                                    : 'border-white/20 bg-[#0D1234] text-[#D6CEBA] hover:border-[#F5C542]/50'
                                }`}
                              >
                                {isTraceTarget ? 'Au tracé' : 'Tracer'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Finger Tracing for the active letter in the pair */}
                  {activeTraceItem && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#D6CEBA]">
                        <span>
                          Tracé rapide au doigt :{' '}
                          <strong className="text-[#FDE68A] font-arabic text-base mx-1" lang="ar">
                            {activeTraceItem.arabic}
                          </strong>
                          {state.showReadingHints && (
                            <span className="text-[#2DD4BF] font-bold">
                              ({activeTraceItem.shortSound})
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">De droite à gauche</span>
                      </div>

                      <WritingCanvas
                        key={`${stage.id}-${activeTraceItem.id}-${activeTraceItem.tracingChar}`}
                        letter={activeTraceItem.tracingChar}
                        letterName={`${activeTraceItem.shortSound} (${activeTraceItem.arabic})`}
                        onSuccess={() => {
                          setTracedLocalIds((prev) => ({ ...prev, [activeTraceItem.id]: true }));
                          if (activeTraceItem.masteryItemId) {
                            onMarkTraced(activeTraceItem.masteryItemId);
                            onCreditMastery([activeTraceItem.masteryItemId]);
                          }
                        }}
                      />
                    </div>
                  )}

                  {/* Cycle Progress Hint + Action Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      {safePairIdx > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleSelectPair(safePairIdx - 1)}
                          aria-label="Paire précédente"
                          className="min-h-[44px] px-3 rounded-xl border border-white/15 bg-[#090D24] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Précédente</span>
                        </button>
                      ) : (
                        <span className="text-[11px] sm:text-xs font-semibold text-[#D6CEBA] tabular-nums">
                          Cycles validés : {completedPairIndices.length}/{pairs.length}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {!isCurrentPairCompleted ? (
                        <button
                          type="button"
                          data-testid="start-pair-quiz-btn"
                          onClick={startPairPractice}
                          className="min-h-[44px] px-4 py-2 rounded-xl gold-cta font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span>Tester ces {currentPair.length} lettres</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            data-testid="start-pair-quiz-btn"
                            onClick={startPairPractice}
                            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-white/20 bg-[#0D1234] text-xs font-bold text-[#D6CEBA] hover:border-[#F5C542]/50 cursor-pointer whitespace-nowrap"
                          >
                            Refaire les 2 questions
                          </button>
                          {safePairIdx < pairs.length - 1 && (
                            <button
                              type="button"
                              data-testid="next-pair-btn"
                              onClick={() => handleSelectPair(safePairIdx + 1)}
                              className="min-h-[44px] px-4 py-2 rounded-xl gold-cta font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <span>Paire suivante</span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </button>
                          )}
                          {allPairsCompleted && (
                            <button
                              type="button"
                              data-testid="start-training-btn"
                              onClick={startTrainingPhase}
                              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                safePairIdx === pairs.length - 1
                                  ? 'gold-cta font-display'
                                  : 'border border-[#10B981]/55 bg-[#064E3B]/80 text-[#D1FAE5] hover:bg-[#065F46]'
                              }`}
                            >
                              <span>Passer à l&apos;entraînement</span>
                              <ArrowRight className="w-4 h-4 shrink-0" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                /* Sub-step B: 2 Immediate Micro-Questions STRICTLY on the 2 letters of this cycle */
                currentPairQ && (
                  <div data-testid="pair-practice-panel" className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        data-testid="pair-review-btn"
                        onClick={() => setPairStep('learn')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-white/15 bg-[#090D24] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1 hover:border-[#F5C542]/50 cursor-pointer whitespace-nowrap"
                      >
                        <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Revoir les 2 lettres</span>
                      </button>
                      <span className="text-xs font-bold text-[#D6CEBA]">
                        {currentPairQ.kind === 'listening' ? 'Écoute' : 'Lecture'} · Uniquement ce duo
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#F8F4E8]">
                      {currentPairQ.prompt}
                    </h3>

                    {currentPairQ.kind === 'listening' ? (
                      <div className="rounded-2xl bg-[#090D24] border border-[#F5C542]/30 p-5 flex flex-col items-center justify-center gap-3 text-center">
                        <p className="text-xs text-[#D6CEBA]">
                          Appuie pour écouter puis choisis parmi ces 2 lettres :
                        </p>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onSpeak(currentPairQ.speechText, false)}
                            className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                          >
                            <SpeakerIcon speechText={currentPairQ.speechText} slow={false} className="w-4 h-4 shrink-0" />
                            <span>Écouter</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onSpeak(currentPairQ.speechText, true)}
                            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#134057] cursor-pointer whitespace-nowrap"
                          >
                            <SpeakerIcon
                              speechText={currentPairQ.speechText}
                              slow={true}
                              className="w-3.5 h-3.5 shrink-0"
                              idleIcon={<RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            />
                            <span>Lent</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="parchment-card rounded-2xl py-6 px-4 text-center">
                        <p
                          className="font-arabic text-5xl sm:text-6xl leading-[1.45] text-[#2A190E]"
                          lang="ar"
                        >
                          {currentPairQ.arabicDisplay}
                        </p>
                      </div>
                    )}

                    <JokerPowerBar
                      state={state}
                      availableIds={['reading', 'translation', 'fifty_fifty']}
                      activeIds={{
                        reading: readingClueActive,
                        translation: translationClueActive,
                        fifty_fifty: eliminatedIds.length > 0 || Boolean(firstLetterClue),
                      }}
                      disabledIds={{
                        reading: Boolean(pairQuizFeedback),
                        translation: Boolean(pairQuizFeedback),
                        fifty_fifty: Boolean(pairQuizFeedback),
                      }}
                      onUseJoker={(jokerId) =>
                        activateJokerForQuestion(
                          jokerId,
                          currentPairQ.options,
                          currentPairQ.correctOptionId
                        )
                      }
                    />

                    {(readingClueActive || translationClueActive || firstLetterClue) && (
                      <div className="rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D]/80 px-3.5 py-2.5 text-xs text-[#CCFBF1] space-y-1">
                        {readingClueActive && (
                          <p>
                            <strong className="text-[#5EEAD4]">Phonétique :</strong>{' '}
                            {currentPairQ.reminder.pronunciation}
                          </p>
                        )}
                        {translationClueActive && (
                          <p>
                            <strong className="text-[#FDE68A]">Indice :</strong>{' '}
                            {currentPairQ.reminder.visualTip}
                          </p>
                        )}
                        {firstLetterClue && (
                          <p>
                            <strong className="text-[#FDE68A]">Lampe :</strong> commence par «{' '}
                            <span className="font-bold">{firstLetterClue}</span> »
                          </p>
                        )}
                      </div>
                    )}

                    <div
                      data-testid="pair-quiz-options"
                      className={`grid gap-2.5 ${
                        currentPairQ.kind === 'listening' ? 'grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {currentPairQ.options.map((opt) => {
                        const isEliminated = eliminatedIds.includes(opt.id);
                        const isChosen = pairQuizSelected === opt.id;
                        const isRight = opt.id === currentPairQ.correctOptionId;
                        let cls =
                          'border-[#F5C542]/30 bg-[#121740] text-[#F8F4E8] hover:border-[#F5C542]';
                        if (isEliminated && !pairQuizFeedback) {
                          cls = 'border-white/5 bg-[#090D24]/40 text-[#64748B] line-through opacity-35';
                        } else if (pairQuizFeedback) {
                          if (isRight) {
                            cls = 'border-[#10B981] bg-[#064E3B] text-[#ECFDF5]';
                          } else if (isChosen && !pairQuizFeedback.correct) {
                            cls = 'border-[#F87171] bg-[#45141B] text-[#FECACA]';
                          } else {
                            cls = 'border-white/10 bg-[#0B102B] text-[#94A3B8] opacity-65';
                          }
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(pairQuizFeedback) || isEliminated}
                            onClick={() => handleAnswerPairQuiz(opt.id)}
                            className={`min-h-[56px] rounded-xl border px-3 py-2 text-center transition cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span
                              className={
                                opt.isArabic
                                  ? 'font-arabic text-3xl leading-[1.45] block'
                                  : 'text-sm sm:text-base font-bold block'
                              }
                              lang={opt.isArabic ? 'ar' : 'fr'}
                            >
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {pairQuizFeedback && (
                      <div className="space-y-3">
                        {pairQuizFeedback.correct ? (
                          <div
                            role="status"
                            className="rounded-2xl border border-[#10B981]/60 bg-[#064E3B]/80 px-4 py-3 text-xs sm:text-sm font-semibold text-[#D1FAE5] flex items-center gap-2.5"
                          >
                            <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                            <span>
                              Bravo !{' '}
                              <strong className="font-arabic text-lg mx-1" lang="ar">
                                {currentPairQ.reminder.arabic}
                              </strong>{' '}
                              ({currentPairQ.reminder.pronunciation})
                            </span>
                          </div>
                        ) : (
                          <div
                            role="status"
                            data-testid="pair-visual-reminder"
                            className="rounded-2xl border border-[#FB923C]/65 bg-[#33190D]/90 p-4 space-y-2 text-[#FFEDD5]"
                          >
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDBA74]">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>Rappel visuel</span>
                            </div>
                            <div className="flex items-center gap-3.5">
                              <span
                                className="font-arabic text-4xl leading-[1.4] text-[#FDE68A] shrink-0"
                                lang="ar"
                              >
                                {currentPairQ.reminder.arabic}
                              </span>
                              <div className="space-y-0.5 text-xs sm:text-sm">
                                <p className="font-extrabold text-[#F8F4E8]">
                                  {currentPairQ.reminder.pronunciation}
                                </p>
                                <p className="text-[#FED7AA]">{currentPairQ.reminder.visualTip}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end">
                          {pairQuizIdx + 1 < pairQuestions.length ? (
                            <button
                              type="button"
                              data-testid="pair-quiz-next-btn"
                              onClick={handleNextPairQuiz}
                              className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <span>Question suivante</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : safePairIdx < pairs.length - 1 ? (
                            <button
                              type="button"
                              data-testid="next-pair-btn"
                              onClick={handleNextPairQuiz}
                              className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <span>Paire suivante</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              data-testid="start-training-btn"
                              onClick={handleNextPairQuiz}
                              className="min-h-[46px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                              <Sparkles className="w-4 h-4" />
                              <span>Passer à l&apos;entraînement</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {/* ================================================================
              PHASE 2 : ENTRAÎNEMENT AVEUGLE (6 questions, sans grille/latin)
              ================================================================ */}
          {phase === 'training' && currentTrainingQ && (
            <div data-testid="phase-training-panel" className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#2DD4BF] tabular-nums">
                  Question {trainingIdx + 1}/{trainingQuestions.length}
                </span>
                <span className="font-bold text-[#D6CEBA]">
                  {currentTrainingQ.kind === 'listening' ? 'Écoute pure' : 'Lecture pure'} · Sans
                  antisèche
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#F8F4E8]">
                {currentTrainingQ.prompt}
              </h3>

              {/* Pure Listening Stimulus (Audio ONLY, no Arabic or Latin hint) */}
              {currentTrainingQ.kind === 'listening' ? (
                <div className="rounded-2xl bg-[#090D24] border border-[#F5C542]/30 p-5 flex flex-col items-center justify-center gap-3 text-center">
                  <p className="text-xs text-[#D6CEBA]">
                    Écoute le son sans indice visuel :
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSpeak(currentTrainingQ.speechText, false)}
                      className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <SpeakerIcon speechText={currentTrainingQ.speechText} slow={false} className="w-4 h-4 shrink-0" />
                      <span>Écouter le son</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSpeak(currentTrainingQ.speechText, true)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#134057] cursor-pointer whitespace-nowrap"
                    >
                      <SpeakerIcon
                        speechText={currentTrainingQ.speechText}
                        slow={true}
                        className="w-3.5 h-3.5 shrink-0"
                        idleIcon={<RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      />
                      <span>Lent</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Pure Reading Stimulus (Arabic ONLY, no Latin hint) */
                <div className="parchment-card rounded-2xl py-6 px-4 text-center">
                  <p
                    className="font-arabic text-5xl sm:text-6xl leading-[1.45] text-[#2A190E]"
                    lang="ar"
                  >
                    {currentTrainingQ.arabicDisplay}
                  </p>
                </div>
              )}

              <JokerPowerBar
                state={state}
                availableIds={['reading', 'translation', 'fifty_fifty']}
                activeIds={{
                  reading: readingClueActive,
                  translation: translationClueActive,
                  fifty_fifty: eliminatedIds.length > 0 || Boolean(firstLetterClue),
                }}
                disabledIds={{
                  reading: Boolean(trainingFeedback),
                  translation: Boolean(trainingFeedback),
                  fifty_fifty: Boolean(trainingFeedback),
                }}
                onUseJoker={(jokerId) =>
                  activateJokerForQuestion(
                    jokerId,
                    currentTrainingQ.options,
                    currentTrainingQ.correctOptionId
                  )
                }
              />

              {(readingClueActive || translationClueActive || firstLetterClue) && (
                <div className="rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D]/80 px-3.5 py-2.5 text-xs text-[#CCFBF1] space-y-1">
                  {readingClueActive && (
                    <p>
                      <strong className="text-[#5EEAD4]">Phonétique :</strong>{' '}
                      {currentTrainingQ.reminder.pronunciation}
                    </p>
                  )}
                  {translationClueActive && (
                    <p>
                      <strong className="text-[#FDE68A]">Indice :</strong>{' '}
                      {currentTrainingQ.reminder.visualTip}
                    </p>
                  )}
                  {firstLetterClue && (
                    <p>
                      <strong className="text-[#FDE68A]">Lampe :</strong> commence par «{' '}
                      <span className="font-bold">{firstLetterClue}</span> »
                    </p>
                  )}
                </div>
              )}

              {/* Answer Options (zero Latin hints on Arabic options) */}
              <div
                data-testid="training-options"
                className={`grid gap-2.5 ${
                  currentTrainingQ.kind === 'listening'
                    ? currentTrainingQ.options.some((o) => o.label.length > 4)
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {currentTrainingQ.options.map((opt) => {
                  const isEliminated = eliminatedIds.includes(opt.id);
                  const isChosen = trainingSelected === opt.id;
                  const isRight = opt.id === currentTrainingQ.correctOptionId;
                  let cls =
                    'border-[#F5C542]/30 bg-[#121740] text-[#F8F4E8] hover:border-[#F5C542]';
                  if (isEliminated && !trainingFeedback) {
                    cls = 'border-white/5 bg-[#090D24]/40 text-[#64748B] line-through opacity-35';
                  } else if (trainingFeedback) {
                    if (isRight) {
                      cls = 'border-[#10B981] bg-[#064E3B] text-[#ECFDF5]';
                    } else if (isChosen && !trainingFeedback.correct) {
                      cls = 'border-[#F87171] bg-[#45141B] text-[#FECACA]';
                    } else {
                      cls = 'border-white/10 bg-[#0B102B] text-[#94A3B8] opacity-65';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(trainingFeedback) || isEliminated}
                      onClick={() => handleAnswerTraining(opt.id)}
                      className={`min-h-[54px] rounded-xl border px-3 py-2 text-center transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span
                        className={
                          opt.isArabic
                            ? 'font-arabic text-3xl leading-[1.45] block'
                            : 'text-sm sm:text-base font-bold block'
                        }
                        lang={opt.isArabic ? 'ar' : 'fr'}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback: Correct OR Error with Rapid Visual Reminder */}
              {trainingFeedback && (
                <div className="space-y-3">
                  {trainingFeedback.correct ? (
                    <div
                      role="status"
                      className="rounded-2xl border border-[#10B981]/60 bg-[#064E3B]/80 px-4 py-3 text-xs sm:text-sm font-semibold text-[#D1FAE5] flex items-center gap-2.5"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                      <span>
                        Exact !{' '}
                        <strong className="font-arabic text-lg mx-1" lang="ar">
                          {currentTrainingQ.reminder.arabic}
                        </strong>{' '}
                        ({currentTrainingQ.reminder.pronunciation})
                      </span>
                    </div>
                  ) : (
                    <div
                      role="status"
                      data-testid="training-visual-reminder"
                      className="rounded-2xl border border-[#FB923C]/65 bg-[#33190D]/90 p-4 space-y-2 text-[#FFEDD5]"
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDBA74]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Rapide rappel visuel</span>
                      </div>
                      <div className="flex items-center gap-3.5">
                        <span
                          className="font-arabic text-4xl leading-[1.4] text-[#FDE68A] shrink-0"
                          lang="ar"
                        >
                          {currentTrainingQ.reminder.arabic}
                        </span>
                        <div className="space-y-0.5 text-xs sm:text-sm">
                          <p className="font-extrabold text-[#F8F4E8]">
                            {currentTrainingQ.reminder.pronunciation}
                          </p>
                          <p className="text-[#FED7AA]">{currentTrainingQ.reminder.visualTip}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    {trainingIdx + 1 < trainingQuestions.length ? (
                      <button
                        type="button"
                        data-testid="training-next-btn"
                        onClick={handleNextTraining}
                        className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Question suivante</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid="start-exam-btn"
                        onClick={handleNextTraining}
                        className="min-h-[46px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Passer à l&apos;examen final</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              PHASE 3 : EXAMEN FINAL (3 cœurs, 5 questions sans aucune aide)
              ================================================================ */}
          {phase === 'exam' && examFinishedHearts === null && currentExamQ && (
            <div data-testid="phase-exam-panel" className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#F5C542] tabular-nums">
                  Question {examIdx + 1}/{examQuestions.length}
                </span>
                <span className="font-semibold text-[#D6CEBA]">
                  Examen sans aide · {examHearts}/3 cœurs
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#F8F4E8]">
                {currentExamQ.prompt}
              </h3>

              {currentExamQ.kind === 'listening' ? (
                <div className="rounded-2xl bg-[#090D24] border border-[#F5C542]/30 p-5 flex flex-col items-center justify-center gap-3 text-center">
                  <p className="text-xs text-[#D6CEBA]">
                    Écoute l&apos;extrait audio et choisis la réponse correspondante :
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSpeak(currentExamQ.speechText, false)}
                      className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <SpeakerIcon speechText={currentExamQ.speechText} slow={false} className="w-4 h-4 shrink-0" />
                      <span>Écouter</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSpeak(currentExamQ.speechText, true)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#134057] cursor-pointer whitespace-nowrap"
                    >
                      <SpeakerIcon
                        speechText={currentExamQ.speechText}
                        slow={true}
                        className="w-3.5 h-3.5 shrink-0"
                        idleIcon={<RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      />
                      <span>Lent</span>
                    </button>
                  </div>
                </div>
              ) : currentExamQ.arabicDisplay ? (
                <div className="parchment-card rounded-2xl py-6 px-4 text-center">
                  <p
                    className="font-arabic text-5xl sm:text-6xl leading-[1.45] text-[#2A190E]"
                    lang="ar"
                  >
                    {currentExamQ.arabicDisplay}
                  </p>
                </div>
              ) : null}

              <JokerPowerBar
                state={state}
                availableIds={['reading', 'translation', 'fifty_fifty', 'shield']}
                activeIds={{
                  reading: readingClueActive,
                  translation: translationClueActive,
                  fifty_fifty: eliminatedIds.length > 0 || Boolean(firstLetterClue),
                  shield: shieldActive,
                }}
                disabledIds={{
                  reading: Boolean(examFeedback),
                  translation: Boolean(examFeedback),
                  fifty_fifty: Boolean(examFeedback),
                  shield: Boolean(examFeedback),
                }}
                onUseJoker={(jokerId) =>
                  activateJokerForQuestion(
                    jokerId,
                    currentExamQ.options,
                    currentExamQ.correctOptionId
                  )
                }
              />

              {(readingClueActive || translationClueActive || firstLetterClue) && (
                <div className="rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D]/80 px-3.5 py-2.5 text-xs text-[#CCFBF1] space-y-1">
                  {readingClueActive && (
                    <p>
                      <strong className="text-[#5EEAD4]">Phonétique :</strong>{' '}
                      {currentExamQ.reminder.pronunciation}
                    </p>
                  )}
                  {translationClueActive && (
                    <p>
                      <strong className="text-[#FDE68A]">Indice :</strong>{' '}
                      {currentExamQ.reminder.visualTip}
                    </p>
                  )}
                  {firstLetterClue && (
                    <p>
                      <strong className="text-[#FDE68A]">Lampe :</strong> commence par «{' '}
                      <span className="font-bold">{firstLetterClue}</span> »
                    </p>
                  )}
                </div>
              )}

              <div
                data-testid="exam-options"
                className={`grid gap-2.5 ${
                  currentExamQ.options.every((o) => o.isArabic)
                    ? currentExamQ.options.length === 4
                      ? 'grid-cols-2'
                      : currentExamQ.options.some((o) => o.label.length > 4)
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-3'
                    : 'grid-cols-1'
                }`}
              >
                {currentExamQ.options.map((opt) => {
                  const isEliminated = eliminatedIds.includes(opt.id);
                  const isChosen = examSelected === opt.id;
                  const isRight = opt.id === currentExamQ.correctOptionId;
                  let cls =
                    'border-[#F5C542]/30 bg-[#121740] text-[#F8F4E8] hover:border-[#F5C542]';
                  if (isEliminated && !examFeedback) {
                    cls = 'border-white/5 bg-[#090D24]/40 text-[#64748B] line-through opacity-35';
                  } else if (examFeedback) {
                    if (isChosen && examFeedback.correct) {
                      cls = 'border-[#10B981] bg-[#064E3B] text-[#ECFDF5]';
                    } else if (isChosen && !examFeedback.correct) {
                      cls = 'border-[#F87171] bg-[#45141B] text-[#FECACA]';
                    } else if (isRight && examFeedback.correct) {
                      cls = 'border-[#10B981] bg-[#064E3B] text-[#ECFDF5]';
                    } else {
                      cls = 'border-white/10 bg-[#0B102B] text-[#94A3B8] opacity-65';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(examFeedback) || isEliminated}
                      onClick={() => handleAnswerExam(opt.id)}
                      className={`min-h-[54px] rounded-xl border px-3 py-2 text-center transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span
                        className={
                          opt.isArabic
                            ? 'font-arabic text-3xl leading-[1.45] block'
                            : 'text-sm sm:text-base font-bold block'
                        }
                        lang={opt.isArabic ? 'ar' : 'fr'}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Exam Feedback: tracks heart loss or shield save & advances */}
              {examFeedback && (
                <div
                  role="status"
                  className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    examFeedback.correct
                      ? 'border-[#10B981]/60 bg-[#064E3B]/80 text-[#D1FAE5]'
                      : examFeedback.shielded
                      ? 'border-[#2DD4BF]/65 bg-[#0F2C3D]/90 text-[#CCFBF1]'
                      : 'border-[#FB7185]/60 bg-[#3F121D]/90 text-[#FFE4E6]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                    {examFeedback.correct ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                        <span>Bonne réponse !</span>
                      </>
                    ) : examFeedback.shielded ? (
                      <>
                        <Sparkles className="w-5 h-5 text-[#5EEAD4] shrink-0" />
                        <span>Bouclier activé ! Aucun cœur perdu ({examHearts}/3).</span>
                      </>
                    ) : (
                      <>
                        <Heart className="w-5 h-5 text-[#FB7185] shrink-0" />
                        <span>
                          Mauvaise réponse (-1 cœur · {examHearts}/3 restant
                          {examHearts > 1 ? 's' : ''})
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid="exam-next-btn"
                    onClick={handleNextExam}
                    className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {examIdx + 1 < examQuestions.length
                        ? 'Question suivante'
                        : 'Terminer l’examen'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              PHASE 3 RESULT : PASS (>= 2 cœurs) OR FAIL (< 2 cœurs)
              ================================================================ */}
          {phase === 'exam' && examFinishedHearts !== null && (
            <div className="py-2">
              {examFinishedHearts >= 2 ? (
                <div
                  data-testid="exam-result-pass"
                  className="rounded-2xl border border-[#10B981]/65 bg-[#064E3B]/45 p-5 text-center space-y-4"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {Array.from({ length: MAX_EXAM_HEARTS }).map((_, idx) => (
                      <Heart
                        key={idx}
                        aria-hidden="true"
                        className={`w-6 h-6 ${
                          idx < examFinishedHearts
                            ? 'text-[#FB7185] fill-[#FB7185]'
                            : 'text-[#64748B] opacity-40'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#34D399]">
                      Niveau validé · {examFinishedHearts}/3 cœurs
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#FDE68A]">
                      {stage.title} maîtrisé !
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D1FAE5] max-w-md mx-auto">
                      Tu as réussi l’examen final avec {examFinishedHearts} cœurs : le niveau suivant
                      est débloqué sur la carte du désert.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {onAdvanceToNextMap && nextAlphabetMapLabel && (
                      <button
                        type="button"
                        data-testid="advance-next-alphabet-map-btn"
                        onClick={onAdvanceToNextMap}
                        className="min-h-[46px] px-5 py-2.5 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Passer à {nextAlphabetMapLabel}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="exam-return-path-btn"
                      onClick={onBackToPath}
                      className={`min-h-[46px] px-6 py-2.5 rounded-xl font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
                        onAdvanceToNextMap && nextAlphabetMapLabel
                          ? 'border border-[#F5C542]/45 bg-[#12163D] text-[#FDE68A]'
                          : 'gold-cta'
                      }`}
                    >
                      <span>Retour au parcours</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  data-testid="exam-result-fail"
                  className="rounded-2xl border border-[#FB7185]/60 bg-[#3B121D]/75 p-5 text-center space-y-4"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {Array.from({ length: MAX_EXAM_HEARTS }).map((_, idx) => (
                      <Heart
                        key={idx}
                        aria-hidden="true"
                        className={`w-6 h-6 ${
                          idx < examFinishedHearts
                            ? 'text-[#FB7185] fill-[#FB7185]'
                            : 'text-[#64748B] opacity-40'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#FDA4AF]">
                      Examen non validé · {examFinishedHearts}/3 cœur
                      {examFinishedHearts > 1 ? 's' : ''}
                    </p>
                    <p className="text-sm font-bold text-[#FFE4E6] max-w-md mx-auto leading-relaxed">
                      {INSUFFICIENT_HEARTS_MESSAGE}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      data-testid="exam-retry-btn"
                      onClick={resetLesson}
                      className="min-h-[46px] px-5 py-2.5 rounded-xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Réviser la leçon</span>
                    </button>
                    <button
                      type="button"
                      data-testid="exam-return-path-btn"
                      onClick={onBackToPath}
                      className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#F5C542]/35 bg-[#12163D] text-[#FDE68A] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Retour au parcours</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
