import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Volume2,
  PenTool,
  Check,
  Lock,
  X,
} from 'lucide-react';
import {
  LEARNING_ITEMS,
  QuizQuestion,
} from '../../data/content';
import { ILLUSTRATIONS } from '../../data/illustrations';
import {
  computeRank,
  JokerPowerId,
  PlayerState,
  PowerId,
  QuizSessionState,
  stepQuizSession,
} from '../../game/engine';
import { getEliminatedOptionIds, getFirstLetterHint } from '../../game/jokers';
import {
  ALL_ARABIC_LETTERS,
  ALPHABET_MAPS,
  AlphabetMapId,
  PathChapterId,
  ResolvedPathStage,
  resolveAlphabetMapSummaries,
  resolveLearningPath,
} from '../../game/learningPath';
import { getLockedStageNotice } from '../../game/lessonPhases';
import { getArabicSpeechStatus, speakArabic, SpeechStatus } from '../../utils/speech';
import { AudioPlayButton } from '../ui/AudioPlayButton';
import { JokerPowerBar } from '../ui/JokerPowerBar';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { WritingCanvas } from '../ui/WritingCanvas';
import { GameIcon, RankMedallion } from '../art/GameAssets';
import { DesertLearningPath } from './DesertLearningPath';
import { WritingStudio } from './WritingStudio';

export type LearnSubTab = 'lecons' | 'prononciation' | 'ecriture';

interface ApprendreScreenProps {
  state: PlayerState;
  initialSubTab?: LearnSubTab;
  onToggleReadingHints: () => void;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onCompletePathStage: (stageId: string, itemIds: string[]) => void;
  onFailPathStage: (stageId: string) => void;
  onRewardCoins: (amount: number, reason: string) => void;
  onRewardReviewCoin: (amount: number, reason: string) => { awarded: number; dailyEarned: number };
  onUsePower: (powerId: PowerId) => boolean;
  onConsumeJoker?: (jokerId: JokerPowerId) => boolean;
  onRecordWritingLetterError: (letterId: string) => void;
  onSetWritingReviewRound: (round: number) => void;
  onRecordFailedReviewWord: (wordId: string) => void;
  onClearFailedReviewWord: (wordId: string) => void;
  onCompleteQuiz: (quizId: 'prologue_quiz' | 'aladin_1_quiz') => void;
  onStageRewardCelebration?: (title: string, subtitle?: string) => void;
}

export const ApprendreScreen: React.FC<ApprendreScreenProps> = ({
  state,
  initialSubTab = 'lecons',
  onToggleReadingHints,
  onMarkTraced,
  onCreditMastery,
  onCompletePathStage,
  onFailPathStage,
  onRewardCoins,
  onRewardReviewCoin,
  onUsePower,
  onConsumeJoker,
  onRecordWritingLetterError,
  onSetWritingReviewRound,
  onRecordFailedReviewWord,
  onClearFailedReviewWord,
  onCompleteQuiz,
  onStageRewardCelebration,
}) => {
  const [subTab, setSubTab] = useState<LearnSubTab>(initialSubTab);
  const [lessonTrack, setLessonTrack] = useState<'alphabet' | 'aladin_1'>('alphabet');
  const alphabetMaps = resolveAlphabetMapSummaries(state);
  const [selectedAlphabetMapId, setSelectedAlphabetMapId] = useState<AlphabetMapId>(() => {
    const initialMaps = resolveAlphabetMapSummaries(state);
    return (
      initialMaps.find((m) => m.status === 'active')?.id ??
      initialMaps[initialMaps.length - 1]?.id ??
      'alpha_1'
    );
  });
  const [lockedMapNotice, setLockedMapNotice] = useState<string | null>(null);
  const [isInStageExercise, setIsInStageExercise] = useState(false);

  const activeChapterId: PathChapterId =
    lessonTrack === 'aladin_1' ? 'aladin_1' : selectedAlphabetMapId;
  const activeMapMeta =
    lessonTrack === 'alphabet'
      ? alphabetMaps.find((m) => m.id === selectedAlphabetMapId)
      : undefined;

  const [selectedStageId, setSelectedStageId] = useState<string>(() => {
    const resolved = resolveLearningPath(activeChapterId, state);
    return (
      resolved.find((s) => s.status === 'active')?.id ??
      resolved[resolved.length - 1]?.id ??
      resolved[0].id
    );
  });
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>(() => getArabicSpeechStatus());
  const [audioFailed, setAudioFailed] = useState(false);
  const [audioWarningDismissed, setAudioWarningDismissed] = useState(false);

  // Quiz state
  const [activeQuizId, setActiveQuizId] = useState<'prologue_quiz' | 'aladin_1_quiz' | null>(null);
  const [activeQuizContext, setActiveQuizContext] = useState<{
    stageId?: string;
    stageItemIds?: string[];
    title: string;
    nextAlphabetMapId?: AlphabetMapId;
    isPrologueStep1?: boolean;
    isAladin?: boolean;
  } | null>(null);
  const [quizSession, setQuizSession] = useState<QuizSessionState | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [revealedEyeForQ, setRevealedEyeForQ] = useState<Record<string, boolean>>({});
  const [revealedTongueForQ, setRevealedTongueForQ] = useState<Record<string, boolean>>({});
  const [eliminatedForQ, setEliminatedForQ] = useState<Record<string, string[]>>({});
  const [firstLetterHintForQ, setFirstLetterHintForQ] = useState<Record<string, string>>({});
  const [quizRewardSummary, setQuizRewardSummary] = useState<{
    quizId: 'prologue_quiz' | 'aladin_1_quiz';
    mistakes: number;
    coinsEarned: number;
    nextAlphabetMapId?: AlphabetMapId;
    completedTitle?: string;
    isPrologueStep1?: boolean;
    isAladin?: boolean;
  } | null>(null);

  useEffect(() => {
    setSpeechStatus(getArabicSpeechStatus());
  }, []);

  const handleSpeechFeedback = (status: SpeechStatus) => {
    setSpeechStatus(status);
    if (status.failed) {
      setAudioFailed(true);
    } else if (status.failed === false) {
      setAudioFailed(false);
    }
  };

  const currentQuestion: QuizQuestion | null =
    quizSession && !quizSession.finished ? quizSession.queue[0] ?? null : null;

  const handleAnswerChoice = (optionId: string) => {
    if (!currentQuestion || !quizSession || quizFeedback) return;
    setSelectedOption(optionId);
    const isCorrect = optionId === currentQuestion.correctOptionId;
    if (isCorrect) {
      if (currentQuestion.targetItemIds.length > 0) {
        onCreditMastery(currentQuestion.targetItemIds);
      }
      setQuizFeedback({
        correct: true,
        message: currentQuestion.explanation,
      });
    } else {
      setQuizFeedback({
        correct: false,
        message: 'Pas tout à fait ! Cette question reviendra plus tard dans le quiz.',
      });
    }
  };

  const handleTraceQuizComplete = () => {
    if (!currentQuestion || !quizSession || quizFeedback) return;
    if (currentQuestion.traceLetterId) {
      onMarkTraced(currentQuestion.traceLetterId);
    }
    if (currentQuestion.targetItemIds.length > 0) {
      onCreditMastery(currentQuestion.targetItemIds);
    }
    setQuizFeedback({
      correct: true,
      message: currentQuestion.explanation,
    });
  };

  const finishStageOrLegacyQuiz = (mistakes: number) => {
    if (!activeQuizId) return;
    const ctx = activeQuizContext;

    if (ctx?.stageId) {
      onCompletePathStage(ctx.stageId, ctx.stageItemIds ?? []);
    }

    let coinsEarned = 8;
    if (ctx?.isAladin || ctx?.isPrologueStep1 || !ctx?.stageId) {
      const alreadyDone = state.completedQuizzes.includes(activeQuizId);
      coinsEarned = alreadyDone ? 4 : 10;
      onCompleteQuiz(activeQuizId);
    } else {
      const alreadyDone = ctx.stageId ? state.completedPathStages.includes(ctx.stageId) : false;
      coinsEarned = alreadyDone ? 3 : 8;
      onRewardCoins(coinsEarned, `${ctx.title} réussi !`);
    }

    setQuizRewardSummary({
      quizId: activeQuizId,
      mistakes,
      coinsEarned,
      nextAlphabetMapId: ctx?.nextAlphabetMapId,
      completedTitle: ctx?.title,
      isPrologueStep1: ctx?.isPrologueStep1,
      isAladin: ctx?.isAladin,
    });
  };

  const handleTraceQuizSkip = () => {
    if (!quizSession || !activeQuizId) return;
    const nextSession = stepQuizSession(quizSession, false, { skipWithoutReward: true });
    setQuizSession(nextSession);
    setSelectedOption(null);
    setQuizFeedback(null);
    if (nextSession.finished) {
      finishStageOrLegacyQuiz(nextSession.mistakesCount);
    }
  };

  const handleNextQuizStep = () => {
    if (!quizSession || !quizFeedback || !activeQuizId) return;
    const nextSession = stepQuizSession(quizSession, quizFeedback.correct);
    setQuizSession(nextSession);
    setSelectedOption(null);
    setQuizFeedback(null);

    if (nextSession.finished) {
      finishStageOrLegacyQuiz(nextSession.mistakesCount);
    }
  };

  const pathStages = resolveLearningPath(activeChapterId, state);

  const handleSelectAlphabetMap = (mapId: AlphabetMapId, status: 'completed' | 'active' | 'locked') => {
    setLessonTrack('alphabet');
    setSelectedAlphabetMapId(mapId);
    const resolved = resolveLearningPath(mapId, state);
    setSelectedStageId(
      resolved.find((s) => s.status === 'active')?.id ??
        resolved[resolved.length - 1]?.id ??
        resolved[0].id
    );
    if (status === 'locked') {
      const idx = ALPHABET_MAPS.findIndex((m) => m.id === mapId);
      const prevFinalStageId = idx > 0 ? `${ALPHABET_MAPS[idx - 1].id}_5` : undefined;
      const customMsg = getLockedStageNotice(prevFinalStageId, state);
      setLockedMapNotice(
        (state.insufficientHeartsStages ?? []).includes(prevFinalStageId ?? '')
          ? `Aperçu visuel · ${customMsg}`
          : "Aperçu visuel · Valide d'abord l'étape précédente pour jouer ce parcours."
      );
    } else {
      setLockedMapNotice(null);
    }
  };

  const handleStageExamPassed = (stage: ResolvedPathStage, heartsRemaining: number) => {
    if (stage.id === 'alpha_1_5' || stage.id === 'prologue_5') {
      onCompleteQuiz('prologue_quiz');
      return;
    }
    if (stage.id === 'aladin_1_5') {
      onCompleteQuiz('aladin_1_quiz');
      return;
    }
    if (stage.levelNumber === 5) {
      const alreadyDone = state.completedPathStages.includes(stage.id);
      const coinsEarned = alreadyDone ? 3 : 8;
      onRewardCoins(coinsEarned, `${stage.finalQuizTitle ?? stage.title} (${heartsRemaining}/3 cœurs)`);
    }
  };

  const handleSpeakQuick = (text: string, slow = false) => {
    const status = speakArabic(text, { slow, onStatus: handleSpeechFeedback });
    handleSpeechFeedback(status);
  };

  // Active Quiz View
  if (activeQuizId && quizSession) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveQuizId(null);
              setQuizSession(null);
              setIsInStageExercise(false);
            }}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#F5C542]/30 bg-[#12163D] text-sm font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux leçons</span>
          </button>
          <span className="text-xs font-bold text-[#D6CEBA] tabular-nums">
            {quizSession.finished
              ? 'Quiz terminé'
              : `Restant : ${quizSession.queue.length} question${
                  quizSession.queue.length > 1 ? 's' : ''
                }`}
          </span>
        </div>

        {/* Quiz Completed Reward Screen */}
        {quizSession.finished && quizRewardSummary ? (
          <div className="arabesque-panel rounded-3xl overflow-hidden text-center border-2 border-[#F5C542]/55">
            <div className="relative h-40 sm:h-48 w-full">
              <ProgressiveImage
                src={
                  quizRewardSummary.quizId === 'prologue_quiz'
                    ? ILLUSTRATIONS.sheherazadePalace
                    : ILLUSTRATIONS.comicP8
                }
                alt="Illustration de récompense"
                priority
                className="w-full h-full"
                imgClassName="w-full h-full object-cover object-[50%_22%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#12163D] via-[#12163D]/35 to-transparent"
              />
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-[#12163D] border-2 border-[#F5C542] shadow-[0_0_24px_rgba(245,197,66,0.55)] p-1.5">
                <RankMedallion rank={computeRank(state).rank} className="w-12 h-12" />
              </div>
            </div>

            <div className="px-5 sm:px-8 pt-12 pb-6 space-y-5">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#2DD4BF]">
                  Récompense des Mille et une nuits
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FDE68A]">
                  {quizRewardSummary.completedTitle
                    ? `${quizRewardSummary.completedTitle} validé !`
                    : 'Quiz réussi !'}
                </h2>
                <p className="text-sm text-[#E2D9C5] max-w-md mx-auto">
                  {quizRewardSummary.isPrologueStep1
                    ? 'Étape 1 (Oasis) réussie ! Tu débloques le pouvoir « Œil du lecteur » et l’Étape 2 : les Dunes !'
                    : quizRewardSummary.isAladin
                    ? 'Tu parles déjà comme un habitué de l’oasis ! Tu débloques le pouvoir « Langue d’or » (3 utilisations) !'
                    : quizRewardSummary.nextAlphabetMapId
                    ? 'Bravo ! Tu maîtrises ces lettres et voyelles courtes : la carte suivante est maintenant débloquée.'
                    : 'Félicitations ! Tu as complété les 28 lettres de l’alphabet arabe et leurs voyelles courtes !'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-lg mx-auto">
                <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/40 p-3 flex flex-col items-center">
                  <GameIcon name="coin" className="w-7 h-7 mb-1" />
                  <p className="font-display text-lg font-bold text-[#F5C542]">
                    +{quizRewardSummary.coinsEarned}
                  </p>
                  <p className="text-xs font-semibold text-[#EFE0BA]">Pièces d&apos;or</p>
                </div>
                <div className="rounded-2xl bg-[#090D24]/85 border border-[#FB923C]/40 p-3 flex flex-col items-center">
                  <GameIcon name="flame" className="w-7 h-7 mb-1" />
                  <p className="font-display text-lg font-bold text-[#FB923C]">+3</p>
                  <p className="text-xs font-semibold text-[#FFEDD5]">Énergie lanterne</p>
                </div>
                <div className="rounded-2xl bg-[#090D24]/85 border border-[#2DD4BF]/40 p-3 flex flex-col items-center">
                  <GameIcon
                    name={quizRewardSummary.quizId === 'prologue_quiz' ? 'eye' : 'tongue'}
                    className="w-7 h-7 mb-1"
                  />
                  <p className="font-display text-lg font-bold text-[#2DD4BF]">
                    {quizRewardSummary.nextAlphabetMapId ? 'Étape +1' : '28/28'}
                  </p>
                  <p className="text-xs font-semibold text-[#CCFBF1]">
                    {quizRewardSummary.nextAlphabetMapId
                      ? 'Nouvelle carte ouverte'
                      : 'Alphabet maîtrisé'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {quizRewardSummary.nextAlphabetMapId && (
                  <button
                    type="button"
                    data-testid="advance-next-alphabet-map-btn"
                    onClick={() => {
                      const nextId = quizRewardSummary.nextAlphabetMapId!;
                      setLessonTrack('alphabet');
                      setSelectedAlphabetMapId(nextId);
                      const nextStages = resolveLearningPath(nextId, state);
                      setSelectedStageId(nextStages[0]?.id ?? `${nextId}_1`);
                      setActiveQuizId(null);
                      setActiveQuizContext(null);
                      setQuizSession(null);
                      setIsInStageExercise(false);
                    }}
                    className="min-h-[48px] px-7 py-3 rounded-2xl gold-cta font-display font-bold text-sm cursor-pointer"
                  >
                    Passer à l&apos;Étape suivante
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveQuizId(null);
                    setActiveQuizContext(null);
                    setQuizSession(null);
                    setIsInStageExercise(false);
                  }}
                  className={`min-h-[48px] px-7 py-3 rounded-2xl font-display font-bold text-sm cursor-pointer ${
                    quizRewardSummary.nextAlphabetMapId
                      ? 'border border-[#F5C542]/40 bg-[#12163D] text-[#FDE68A]'
                      : 'gold-cta'
                  }`}
                >
                  Retour au parcours
                </button>
              </div>
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="arabesque-panel rounded-3xl overflow-hidden">
            {/* Compact Illustrated Quiz Header */}
            <div className="relative h-24 sm:h-28 w-full border-b border-[#F5C542]/30">
              <ProgressiveImage
                src={
                  activeQuizId === 'prologue_quiz'
                    ? ILLUSTRATIONS.voyageurDusk
                    : ILLUSTRATIONS.comicNightAlt
                }
                alt=""
                decorative
                priority
                className="absolute inset-0 w-full h-full"
                imgClassName="w-full h-full object-cover object-[50%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#090D24]/92 via-[#090D24]/70 to-[#090D24]/45"
              />
              <div className="relative z-10 h-full px-5 flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-[#FDE68A]">
                  {activeQuizContext?.title ??
                    (activeQuizId === 'prologue_quiz'
                      ? 'Quiz de maîtrise · Les 5 premières clés'
                      : 'Quiz final · Le marché de l’oasis')}
                </p>
                <span className="text-xs font-bold text-[#2DD4BF] tabular-nums">
                  {quizSession.queue.length} restante{quizSession.queue.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#2DD4BF]">
                {activeQuizId === 'prologue_quiz'
                  ? 'Épreuve des clés de Shéhérazade'
                  : 'Épreuve du marché de l’oasis'}
              </p>
              <JokerPowerBar
                state={state}
                availableIds={['reading', 'translation', 'fifty_fifty']}
                activeIds={{
                  reading: Boolean(revealedEyeForQ[currentQuestion.id]),
                  translation: Boolean(revealedTongueForQ[currentQuestion.id]),
                  fifty_fifty: Boolean(
                    eliminatedForQ[currentQuestion.id]?.length ||
                      firstLetterHintForQ[currentQuestion.id]
                  ),
                }}
                onUseJoker={(jokerId) => {
                  const consumed =
                    onConsumeJoker?.(jokerId) ??
                    (jokerId === 'reading'
                      ? onUsePower('eye')
                      : jokerId === 'translation'
                      ? onUsePower('tongue')
                      : false);
                  if (!consumed) return;
                  if (jokerId === 'reading') {
                    setRevealedEyeForQ((prev) => ({ ...prev, [currentQuestion.id]: true }));
                  } else if (jokerId === 'translation') {
                    setRevealedTongueForQ((prev) => ({ ...prev, [currentQuestion.id]: true }));
                  } else if (jokerId === 'fifty_fifty' && currentQuestion.options && currentQuestion.correctOptionId) {
                    const eliminated = getEliminatedOptionIds(
                      currentQuestion.options,
                      currentQuestion.correctOptionId,
                      2
                    );
                    if (eliminated.length > 0) {
                      setEliminatedForQ((prev) => ({ ...prev, [currentQuestion.id]: eliminated }));
                    }
                    const correctOpt = currentQuestion.options.find(
                      (o) => o.id === currentQuestion.correctOptionId
                    );
                    if (correctOpt && eliminated.length < 2) {
                      setFirstLetterHintForQ((prev) => ({
                        ...prev,
                        [currentQuestion.id]: getFirstLetterHint(correctOpt.label),
                      }));
                    }
                  }
                }}
              />
            </div>

            {/* Question Prompt */}
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#F8F4E8]">
                {currentQuestion.prompt}
              </h2>

              {currentQuestion.arabicDisplay && (
                <div className="parchment-card rounded-2xl p-4 text-center space-y-2">
                  <p className="font-arabic text-5xl leading-normal text-[#2A190E]" lang="ar">
                    {currentQuestion.arabicVocalized ?? currentQuestion.arabicDisplay}
                  </p>
                  {currentQuestion.speechText && (
                    <AudioPlayButton
                      speechText={currentQuestion.speechText}
                      label="Écouter"
                      compact
                      onSpeechStatus={handleSpeechFeedback}
                    />
                  )}
                </div>
              )}

              {currentQuestion.type === 'audio_choice' && currentQuestion.speechText && (
                <div className="rounded-2xl bg-[#090D24] border border-[#F5C542]/30 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-sm text-[#D6CEBA]">
                    Appuie pour entendre la prononciation arabe :
                  </span>
                  <AudioPlayButton
                    speechText={currentQuestion.speechText}
                    label="Écouter l'audio"
                    onSpeechStatus={handleSpeechFeedback}
                  />
                </div>
              )}

              {/* Active Power Hints */}
              {revealedEyeForQ[currentQuestion.id] && currentQuestion.transliterationHint && (
                <div className="rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D]/80 px-3.5 py-2.5 text-sm text-[#CCFBF1] flex items-center gap-2">
                  <GameIcon name="eye" className="w-5 h-5" />
                  <span>
                    <span className="font-bold">Œil du lecteur :</span>{' '}
                    {currentQuestion.transliterationHint}
                  </span>
                </div>
              )}
              {revealedTongueForQ[currentQuestion.id] && currentQuestion.frenchHint && (
                <div className="rounded-xl border border-[#F5C542]/45 bg-[#2A1E0A]/80 px-3.5 py-2.5 text-sm text-[#FDE68A] flex items-center gap-2">
                  <GameIcon name="tongue" className="w-5 h-5" />
                  <span>
                    <span className="font-bold">Langue d&apos;or :</span>{' '}
                    {currentQuestion.frenchHint}
                  </span>
                </div>
              )}
              {firstLetterHintForQ[currentQuestion.id] && (
                <div className="rounded-xl border border-[#F5C542]/45 bg-[#2A1E0A]/80 px-3.5 py-2.5 text-sm text-[#FDE68A] flex items-center gap-2">
                  <GameIcon name="lamp" className="w-5 h-5" />
                  <span>
                    <span className="font-bold">Lampe merveilleuse :</span> la réponse commence par «{' '}
                    <span className="font-bold text-base">{firstLetterHintForQ[currentQuestion.id]}</span> »
                  </span>
                </div>
              )}
            </div>

            {/* Trace OR Multiple Choice */}
            {currentQuestion.type === 'trace' && currentQuestion.traceChar ? (
              <WritingCanvas
                letter={currentQuestion.traceChar}
                letterName="bâ (ب)"
                onSuccess={handleTraceQuizComplete}
                onSkipWithoutReward={handleTraceQuizSkip}
                skipLabel="Continuer sans récompense"
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options?.map((opt) => {
                  const isEliminated = (eliminatedForQ[currentQuestion.id] ?? []).includes(opt.id);
                  const isChosen = selectedOption === opt.id;
                  const isRightOpt = opt.id === currentQuestion.correctOptionId;
                  let btnStyle =
                    'border-[#F5C542]/30 bg-[#0B102B] text-[#F8F4E8] hover:border-[#F5C542]';
                  if (isEliminated && !quizFeedback) {
                    btnStyle = 'border-white/5 bg-[#090D24]/40 text-[#64748B] line-through opacity-35';
                  } else if (quizFeedback) {
                    if (isRightOpt) {
                      btnStyle = 'border-[#2DD4BF] bg-[#0F3D38] text-[#CCFBF1]';
                    } else if (isChosen && !quizFeedback.correct) {
                      btnStyle = 'border-[#F87171] bg-[#45141B] text-[#FECACA]';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(quizFeedback) || isEliminated}
                      onClick={() => handleAnswerChoice(opt.id)}
                      className={`min-h-[56px] rounded-2xl border px-4 py-3 text-center transition cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span
                        className={
                          opt.isArabic
                            ? 'font-arabic text-3xl block leading-normal'
                            : 'text-base font-bold block'
                        }
                        lang={opt.isArabic ? 'ar' : 'fr'}
                      >
                        {opt.label}
                      </span>
                      {revealedEyeForQ[currentQuestion.id] && opt.transliteration && (
                        <span className="block text-xs text-[#99F6E4] mt-0.5">
                          {opt.transliteration}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback & Next */}
            {quizFeedback && (
              <div
                role="status"
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  quizFeedback.correct
                    ? 'border-[#2DD4BF]/50 bg-[#0D2E2B] text-[#CCFBF1]'
                    : 'border-[#FB923C]/50 bg-[#3B1E10] text-[#FFEDD5]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {quizFeedback.correct ? (
                    <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#FB923C] shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm font-semibold">{quizFeedback.message}</p>
                </div>
                <button
                  type="button"
                  onClick={handleNextQuizStep}
                  className="min-h-[44px] px-5 py-2 rounded-xl gold-cta font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Question suivante
                </button>
              </div>
            )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Sub-navigation + Transliteration Toggle (hidden during focused stage exercise) */}
      {!isInStageExercise && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        <div
          role="tablist"
          aria-label="Sections d'apprentissage"
          className="grid grid-cols-3 gap-1 rounded-2xl bg-[#0D1234] p-1 border border-[#F5C542]/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'lecons'}
            onClick={() => setSubTab('lecons')}
            className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              subTab === 'lecons'
                ? 'bg-[#F5C542] text-[#1F1206]'
                : 'text-[#D6CEBA] hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Leçons</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'prononciation'}
            onClick={() => setSubTab('prononciation')}
            className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              subTab === 'prononciation'
                ? 'bg-[#F5C542] text-[#1F1206]'
                : 'text-[#D6CEBA] hover:text-white'
            }`}
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Prononciation</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'ecriture'}
            onClick={() => setSubTab('ecriture')}
            className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              subTab === 'ecriture'
                ? 'bg-[#F5C542] text-[#1F1206]'
                : 'text-[#D6CEBA] hover:text-white'
            }`}
          >
            <PenTool className="w-4 h-4 shrink-0" />
            <span>Écriture</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleReadingHints}
          className="min-h-[36px] sm:min-h-[44px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border border-[#F5C542]/30 bg-[#12163D] text-xs font-bold text-[#FDE68A] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {state.showReadingHints ? (
            <>
              <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Cacher la lecture latine</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Afficher la lecture latine</span>
            </>
          )}
        </button>
        </div>
      )}

      {/* Small dismissible notice shown only when audio playback genuinely fails */}
      {audioFailed && !audioWarningDismissed && (
        <div
          role="status"
          className="rounded-xl border border-[#FB923C]/40 bg-[#381C11]/85 px-3 py-2 text-[11px] sm:text-xs text-[#FFEDD5] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
            <p className="truncate sm:whitespace-normal">
              {speechStatus.errorMessage ||
                'Lecture audio indisponible pour le moment. Réessaie dans un instant.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAudioWarningDismissed(true)}
            aria-label="Masquer le message audio"
            className="h-6 w-6 shrink-0 rounded-lg text-[#FFEDD5]/80 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* SUB-TAB 1: LEÇONS */}
      {subTab === 'lecons' && (
        <div className="space-y-3 sm:space-y-4">
          {/* 5-Step Alphabet Map Selector Strip (100% focused on the alphabet curriculum) */}
          {!isInStageExercise && (
            <div className="mx-auto max-w-xl space-y-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#2DD4BF]">
                  Parcours de l&apos;alphabet · ا à ي
                </p>
                <span className="text-xs font-bold text-[#FDE68A] tabular-nums">
                  {alphabetMaps.filter((m) => m.status === 'completed').length}/5 étapes validées
                </span>
              </div>

              <div
                data-testid="alphabet-maps-strip"
                role="tablist"
                aria-label="Les 5 étapes de l'alphabet arabe"
                className="grid grid-cols-5 gap-1 sm:gap-2"
              >
                {alphabetMaps.map((map) => {
                  const isCurrent = selectedAlphabetMapId === map.id;
                  const isCompleted = map.status === 'completed';
                  const isLocked = map.status === 'locked';
                  return (
                    <button
                      key={map.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      data-testid={`alphabet-map-${map.stepNumber}`}
                      data-map-status={map.status}
                      onClick={() => handleSelectAlphabetMap(map.id, map.status)}
                      className={`rounded-2xl border px-1.5 py-2 text-center transition flex flex-col items-center justify-between gap-0.5 min-w-0 cursor-pointer ${
                        isCurrent
                          ? 'border-[#F5C542] bg-[#1D1746] text-[#FDE68A] shadow-[0_0_16px_rgba(245,197,66,0.28)]'
                          : isCompleted
                          ? 'border-[#10B981]/55 bg-[#072C25]/85 text-[#D1FAE5] hover:border-[#F5C542]'
                          : isLocked
                          ? 'border-white/20 bg-[#0D122C] text-[#CBD5E1] hover:border-[#F5C542]/55'
                          : 'border-[#F5C542]/45 bg-[#12163D] text-[#F8F4E8] hover:border-[#F5C542]'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-extrabold leading-none">
                        <span>{map.stepNumber}</span>
                        {isCompleted ? (
                          <Check className="w-3 h-3 text-[#34D399]" aria-hidden="true" />
                        ) : isLocked ? (
                          <Lock className="w-2.5 h-2.5 text-[#94A3B8]" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-2.5 h-2.5 text-[#F5C542]" aria-hidden="true" />
                        )}
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold leading-tight truncate w-full">
                        {map.shortName}
                      </span>
                      <span
                        className="font-arabic text-xs sm:text-sm leading-none text-[#FDE68A]/90 truncate w-full"
                        lang="ar"
                      >
                        {map.compactRange}
                      </span>
                    </button>
                  );
                })}
              </div>

              {lockedMapNotice && (
                <div
                  role="status"
                  data-testid="alphabet-preview-notice"
                  className="rounded-xl border border-[#F5C542]/35 bg-[#12163D]/90 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] flex items-center justify-between gap-2"
                >
                  <span>{lockedMapNotice}</span>
                  <button
                    type="button"
                    onClick={() => setLockedMapNotice(null)}
                    aria-label="Fermer l'avis d'aperçu"
                    className="text-[#FDE68A]/80 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Winding Duolingo-style Desert Learning Path (5 levels per map in zigzag) */}
          {(() => {
            const currentMapIdx =
              lessonTrack === 'alphabet'
                ? ALPHABET_MAPS.findIndex((m) => m.id === selectedAlphabetMapId)
                : -1;
            const nextMap =
              currentMapIdx >= 0 && currentMapIdx + 1 < ALPHABET_MAPS.length
                ? ALPHABET_MAPS[currentMapIdx + 1]
                : null;
            return (
              <DesertLearningPath
                chapterId={activeChapterId}
                alphabetMapMeta={activeMapMeta}
                stages={pathStages}
                selectedStageId={selectedStageId}
                onSelectStage={setSelectedStageId}
                state={state}
                onSpeak={handleSpeakQuick}
                onSpeechStatus={handleSpeechFeedback}
                onMarkTraced={onMarkTraced}
                onCreditMastery={onCreditMastery}
                onCompleteStage={onCompletePathStage}
                onFailStageExam={onFailPathStage}
                onCompleteStageExamPassed={handleStageExamPassed}
                nextAlphabetMapLabel={nextMap ? `${nextMap.name}` : undefined}
                onAdvanceToNextMap={
                  nextMap
                    ? () => {
                        setLessonTrack('alphabet');
                        setSelectedAlphabetMapId(nextMap.id);
                        const nextStages = resolveLearningPath(nextMap.id, state);
                        setSelectedStageId(nextStages[0]?.id ?? `${nextMap.id}_1`);
                      }
                    : undefined
                }
                onExerciseOpenChange={setIsInStageExercise}
                onStageRewardCelebration={onStageRewardCelebration}
                onConsumeJoker={onConsumeJoker}
              />
            );
          })()}
        </div>
      )}

      {/* SUB-TAB 2: PRONONCIATION */}
      {subTab === 'prononciation' && (
        <div className="space-y-4">
          <div className="arabesque-panel rounded-2xl p-4">
            <h2 className="font-display text-lg font-bold text-[#FDE68A]">
              Atelier de prononciation (ar-SA)
            </h2>
            <p className="text-xs sm:text-sm text-[#D6CEBA] mt-1">
              Réécoute les 28 lettres de l’alphabet arabe ainsi que les mots et salutations du souk, à vitesse normale ou lente.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2DD4BF] px-1">
              Les 28 lettres de l’alphabet
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALL_ARABIC_LETTERS.map((letter) => (
                <div
                  key={letter.key}
                  className="arabesque-panel rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="font-arabic text-3xl text-[#FDE68A] leading-none w-9 text-center shrink-0"
                      lang="ar"
                    >
                      {letter.displayArabic ?? letter.arabic}
                    </span>
                    <div className="min-w-0">
                      {state.showReadingHints && (
                        <p className="text-xs font-bold text-[#2DD4BF] truncate">
                          {letter.name} · son « {letter.sound} »
                        </p>
                      )}
                      <p className="text-[11px] text-[#E2D9C5] truncate">{letter.description}</p>
                    </div>
                  </div>
                  <AudioPlayButton
                    speechText={letter.speechName}
                    label={letter.name}
                    compact
                    onSpeechStatus={handleSpeechFeedback}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F5C542] px-1">
              Mots et salutations des contes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LEARNING_ITEMS.filter((item) => item.kind !== 'letter').map((item) => (
                <div
                  key={item.id}
                  className="arabesque-panel rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-arabic text-3xl text-[#FDE68A] leading-normal" lang="ar">
                      {item.arabicVocalized}
                    </p>
                    {state.showReadingHints && (
                      <p className="text-xs font-bold text-[#2DD4BF]">
                        {item.transliteration} ·{' '}
                        <span className="font-normal text-[#B8B2C8]">{item.shortVowelsHint}</span>
                      </p>
                    )}
                    <p className="text-xs text-[#E2D9C5]">{item.frenchMeaning}</p>
                  </div>
                  <AudioPlayButton
                    speechText={item.speechText}
                    label={item.transliteration}
                    compact
                    onSpeechStatus={handleSpeechFeedback}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ÉCRITURE */}
      {subTab === 'ecriture' && (
        <WritingStudio
          state={state}
          onMarkTraced={onMarkTraced}
          onCreditMastery={onCreditMastery}
          onRewardCoins={onRewardCoins}
          onRewardReviewCoin={onRewardReviewCoin}
          onUsePower={onUsePower}
          onRecordWritingLetterError={onRecordWritingLetterError}
          onSetWritingReviewRound={onSetWritingReviewRound}
          onRecordFailedReviewWord={onRecordFailedReviewWord}
          onClearFailedReviewWord={onClearFailedReviewWord}
          onSpeechStatus={handleSpeechFeedback}
        />
      )}
    </div>
  );
};
