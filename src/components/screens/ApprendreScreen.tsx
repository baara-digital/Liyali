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
  X,
} from 'lucide-react';
import {
  LEARNING_ITEMS,
  PROLOGUE_QUIZ,
  ALADIN_QUIZ,
  QuizQuestion,
} from '../../data/content';
import { ILLUSTRATIONS } from '../../data/illustrations';
import {
  computeRank,
  createQuizSession,
  PlayerState,
  PowerId,
  QuizSessionState,
  stepQuizSession,
} from '../../game/engine';
import { OASIS_VOWELS_QUIZ, resolveLearningPath } from '../../game/learningPath';
import { getArabicSpeechStatus, speakArabic, SpeechStatus } from '../../utils/speech';
import { AudioPlayButton } from '../ui/AudioPlayButton';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { WritingCanvas } from '../ui/WritingCanvas';
import { GameIcon, RankMedallion } from '../art/GameAssets';
import { DesertLearningPath } from './DesertLearningPath';
import { WritingStudio } from './WritingStudio';

export type LearnSubTab = 'lecons' | 'prononciation' | 'ecriture';

interface ApprendreScreenProps {
  state: PlayerState;
  initialSubTab?: LearnSubTab;
  initialChapter?: 'prologue' | 'aladin_1';
  onToggleReadingHints: () => void;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onCompletePathStage: (stageId: string, itemIds: string[]) => void;
  onRewardCoins: (amount: number, reason: string) => void;
  onRewardReviewCoin: (amount: number, reason: string) => { awarded: number; dailyEarned: number };
  onUsePower: (powerId: PowerId) => boolean;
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
  initialChapter = 'prologue',
  onToggleReadingHints,
  onMarkTraced,
  onCreditMastery,
  onCompletePathStage,
  onRewardCoins,
  onRewardReviewCoin,
  onUsePower,
  onRecordWritingLetterError,
  onSetWritingReviewRound,
  onRecordFailedReviewWord,
  onClearFailedReviewWord,
  onCompleteQuiz,
  onStageRewardCelebration,
}) => {
  const [subTab, setSubTab] = useState<LearnSubTab>(initialSubTab);
  const [lessonChapter, setLessonChapter] = useState<'prologue' | 'aladin_1'>(initialChapter);
  const [isInStageExercise, setIsInStageExercise] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<string>(() => {
    const resolved = resolveLearningPath(initialChapter, state);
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
  const [quizSession, setQuizSession] = useState<QuizSessionState | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [revealedEyeForQ, setRevealedEyeForQ] = useState<Record<string, boolean>>({});
  const [revealedTongueForQ, setRevealedTongueForQ] = useState<Record<string, boolean>>({});
  const [quizRewardSummary, setQuizRewardSummary] = useState<{
    quizId: 'prologue_quiz' | 'aladin_1_quiz';
    mistakes: number;
  } | null>(null);

  useEffect(() => {
    const refreshVoices = () => setSpeechStatus(getArabicSpeechStatus());
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    }
  }, []);

  const handleSpeechFeedback = (status: SpeechStatus) => {
    setSpeechStatus(status);
    if (status.failed) {
      setAudioFailed(true);
    } else if (status.failed === false) {
      setAudioFailed(false);
    }
  };

  const [activeQuizTitle, setActiveQuizTitle] = useState<string | null>(null);

  const startQuiz = (quizId: 'prologue_quiz' | 'aladin_1_quiz', useOasisQuiz = false) => {
    const questions = useOasisQuiz
      ? OASIS_VOWELS_QUIZ
      : quizId === 'prologue_quiz'
      ? PROLOGUE_QUIZ
      : ALADIN_QUIZ;
    setActiveQuizId(quizId);
    setActiveQuizTitle(
      useOasisQuiz ? 'Oasis finale · 6 lettres, voyelles courtes & mots' : null
    );
    setQuizSession(createQuizSession(questions));
    setSelectedOption(null);
    setQuizFeedback(null);
    setRevealedEyeForQ({});
    setRevealedTongueForQ({});
    setQuizRewardSummary(null);
  };

  const currentQuestion: QuizQuestion | null =
    quizSession && !quizSession.finished ? quizSession.queue[0] ?? null : null;

  const handleAnswerChoice = (optionId: string) => {
    if (!currentQuestion || !quizSession || quizFeedback) return;
    setSelectedOption(optionId);
    const isCorrect = optionId === currentQuestion.correctOptionId;
    if (isCorrect) {
      onCreditMastery(currentQuestion.targetItemIds);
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
    onCreditMastery(currentQuestion.targetItemIds);
    setQuizFeedback({
      correct: true,
      message: currentQuestion.explanation,
    });
  };

  const handleTraceQuizSkip = () => {
    if (!quizSession || !activeQuizId) return;
    const nextSession = stepQuizSession(quizSession, false, { skipWithoutReward: true });
    setQuizSession(nextSession);
    setSelectedOption(null);
    setQuizFeedback(null);
    if (nextSession.finished) {
      onCompleteQuiz(activeQuizId);
      setQuizRewardSummary({
        quizId: activeQuizId,
        mistakes: nextSession.mistakesCount,
      });
    }
  };

  const handleNextQuizStep = () => {
    if (!quizSession || !quizFeedback || !activeQuizId) return;
    const nextSession = stepQuizSession(quizSession, quizFeedback.correct);
    setQuizSession(nextSession);
    setSelectedOption(null);
    setQuizFeedback(null);

    if (nextSession.finished) {
      onCompleteQuiz(activeQuizId);
      setQuizRewardSummary({
        quizId: activeQuizId,
        mistakes: nextSession.mistakesCount,
      });
    }
  };

  const pathStages = resolveLearningPath(lessonChapter, state);

  const handleSelectChapter = (chapter: 'prologue' | 'aladin_1') => {
    setLessonChapter(chapter);
    const resolved = resolveLearningPath(chapter, state);
    setSelectedStageId(
      resolved.find((s) => s.status === 'active')?.id ??
        resolved[resolved.length - 1]?.id ??
        resolved[0].id
    );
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
                  Quiz réussi !
                </h2>
                <p className="text-sm text-[#E2D9C5] max-w-md mx-auto">
                  {quizRewardSummary.quizId === 'prologue_quiz'
                    ? 'Les 5 premières clés s’illuminent. Tu débloques le pouvoir « Œil du lecteur » (3 utilisations) !'
                    : 'Tu parles déjà comme un habitué de l’oasis ! Tu débloques le pouvoir « Langue d’or » (3 utilisations) !'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-lg mx-auto">
                <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/40 p-3 flex flex-col items-center">
                  <GameIcon name="coin" className="w-7 h-7 mb-1" />
                  <p className="font-display text-lg font-bold text-[#F5C542]">+10</p>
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
                  <p className="font-display text-lg font-bold text-[#2DD4BF]">3/3</p>
                  <p className="text-xs font-semibold text-[#CCFBF1]">Pouvoirs rechargés</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveQuizId(null);
                  setQuizSession(null);
                  setIsInStageExercise(false);
                }}
                className="min-h-[48px] px-8 py-3 rounded-2xl gold-cta font-display font-bold text-sm cursor-pointer"
              >
                Continuer
              </button>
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
                  {activeQuizTitle
                    ? activeQuizTitle
                    : activeQuizId === 'prologue_quiz'
                    ? 'Quiz de maîtrise · Les 5 premières clés'
                    : 'Quiz final · Le marché de l’oasis'}
                </p>
                <span className="text-xs font-bold text-[#2DD4BF] tabular-nums">
                  {quizSession.queue.length} restante{quizSession.queue.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#2DD4BF]">
                {activeQuizId === 'prologue_quiz'
                  ? 'Épreuve des clés de Shéhérazade'
                  : 'Épreuve du marché de l’oasis'}
              </p>
              {/* Powers usable in quiz */}
              <div className="flex items-center gap-2">
                {state.powers.eye.unlocked && (
                  <button
                    type="button"
                    disabled={state.powers.eye.uses <= 0 || revealedEyeForQ[currentQuestion.id]}
                    onClick={() => {
                      if (onUsePower('eye')) {
                        setRevealedEyeForQ((prev) => ({ ...prev, [currentQuestion.id]: true }));
                      }
                    }}
                    className="min-h-[40px] px-3 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-xs font-bold text-[#99F6E4] inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <GameIcon name="eye" className="w-5 h-5" />
                    <span>Œil du lecteur ({state.powers.eye.uses}/3)</span>
                  </button>
                )}
                {state.powers.tongue.unlocked && (
                  <button
                    type="button"
                    disabled={
                      state.powers.tongue.uses <= 0 || revealedTongueForQ[currentQuestion.id]
                    }
                    onClick={() => {
                      if (onUsePower('tongue')) {
                        setRevealedTongueForQ((prev) => ({
                          ...prev,
                          [currentQuestion.id]: true,
                        }));
                      }
                    }}
                    className="min-h-[40px] px-3 rounded-xl border border-[#F5C542]/45 bg-[#2A1E0A] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <GameIcon name="tongue" className="w-5 h-5" />
                    <span>Langue d&apos;or ({state.powers.tongue.uses}/3)</span>
                  </button>
                )}
              </div>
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
                  const isChosen = selectedOption === opt.id;
                  const isRightOpt = opt.id === currentQuestion.correctOptionId;
                  let btnStyle =
                    'border-[#F5C542]/30 bg-[#0B102B] text-[#F8F4E8] hover:border-[#F5C542]';
                  if (quizFeedback) {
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
                      disabled={Boolean(quizFeedback)}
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
              {!speechStatus.supported
                ? "Lecture audio indisponible sur ce navigateur. Utilise la transcription latine."
                : "Aucune voix arabe disponible sur cet appareil. Utilise la transcription latine."}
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
        <div className="space-y-3 sm:space-y-5">
          {/* Illustrated Chapter Selector Cards (hidden inside dedicated stage exercise) */}
          {!isInStageExercise && (
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => handleSelectChapter('prologue')}
                aria-pressed={lessonChapter === 'prologue'}
                className={`group relative overflow-hidden rounded-2xl border-2 text-left transition cursor-pointer h-[72px] sm:h-32 ${
                  lessonChapter === 'prologue'
                    ? 'border-[#F5C542] shadow-[0_0_24px_rgba(245,197,66,0.22)]'
                    : 'border-white/15 hover:border-[#F5C542]/50'
                }`}
              >
                <ProgressiveImage
                  src={ILLUSTRATIONS.sheherazadePalace}
                  alt="Illustration du Prologue avec Shéhérazade"
                  priority
                  className="absolute inset-0 w-full h-full"
                  imgClassName="w-full h-full object-cover object-[50%_18%] group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#090D24]/92 via-[#090D24]/72 to-[#090D24]/30"
                />
                <div className="relative z-10 h-full p-2.5 sm:p-4 flex flex-col justify-end">
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#2DD4BF]">
                    Prologue
                  </span>
                  <span className="font-display text-xs sm:text-base font-bold text-[#FDE68A] leading-tight">
                    6 lettres &amp; voyelles
                  </span>
                  <span className="hidden sm:inline text-[11px] text-[#E2D9C5] mt-0.5">
                    Fatha, Kasra, Damma &amp; Oasis finale
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectChapter('aladin_1')}
                aria-pressed={lessonChapter === 'aladin_1'}
                className={`group relative overflow-hidden rounded-2xl border-2 text-left transition cursor-pointer h-[72px] sm:h-32 ${
                  lessonChapter === 'aladin_1'
                    ? 'border-[#F5C542] shadow-[0_0_24px_rgba(245,197,66,0.22)]'
                    : 'border-white/15 hover:border-[#F5C542]/50'
                }`}
              >
                <ProgressiveImage
                  src={ILLUSTRATIONS.comicP1}
                  alt="Illustration de l'oasis du Chapitre 1"
                  priority
                  className="absolute inset-0 w-full h-full"
                  imgClassName="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#090D24]/92 via-[#090D24]/72 to-[#090D24]/30"
                />
                <div className="relative z-10 h-full p-2.5 sm:p-4 flex flex-col justify-end">
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#FB923C]">
                    Conte 1 · Aladin
                  </span>
                  <span className="font-display text-xs sm:text-base font-bold text-[#FDE68A] leading-tight">
                    Le marché de l’oasis
                  </span>
                  <span className="hidden sm:inline text-[11px] text-[#E2D9C5] mt-0.5">
                    5 salutations &amp; réponses
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* Winding Duolingo-style Desert Learning Path (5 stages in zigzag) */}
          <DesertLearningPath
            chapterId={lessonChapter}
            stages={pathStages}
            selectedStageId={selectedStageId}
            onSelectStage={setSelectedStageId}
            state={state}
            onSpeak={handleSpeakQuick}
            onSpeechStatus={handleSpeechFeedback}
            onMarkTraced={onMarkTraced}
            onCreditMastery={onCreditMastery}
            onCompleteStage={onCompletePathStage}
            onStartQuiz={startQuiz}
            onExerciseOpenChange={setIsInStageExercise}
            onStageRewardCelebration={onStageRewardCelebration}
          />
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
              Réécoute chaque lettre, mot et expression avec les voyelles courtes (harakat), à vitesse normale ou lente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {LEARNING_ITEMS.map((item) => (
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
