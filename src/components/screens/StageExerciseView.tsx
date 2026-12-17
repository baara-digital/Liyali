import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { LEARNING_ITEMS, LearningItem } from '../../data/content';
import { getLessonItemIllustration } from '../../data/illustrations';
import { MASTERY_THRESHOLD, PlayerState } from '../../game/engine';
import { PathChapterId, PathLessonCard, ResolvedPathStage } from '../../game/learningPath';
import { SpeechStatus } from '../../utils/speech';
import { AudioPlayButton } from '../ui/AudioPlayButton';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { WritingCanvas } from '../ui/WritingCanvas';

type ExerciseMode = 'flashcards' | 'ecriture' | 'quiz';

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
  onStageMiniQuizSuccess: (stage: ResolvedPathStage) => void;
  onStartQuiz: (quizId: 'prologue_quiz' | 'aladin_1_quiz', useOasisQuiz?: boolean) => void;
}

export const StageExerciseView: React.FC<StageExerciseViewProps> = ({
  chapterId,
  stage,
  totalStages,
  state,
  onBackToPath,
  onSpeak,
  onSpeechStatus,
  onMarkTraced,
  onCreditMastery,
  onStageMiniQuizSuccess,
  onStartQuiz,
}) => {
  const [mode, setMode] = useState<ExerciseMode>('flashcards');
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedCard, setFlippedCard] = useState(false);
  const [tracedLocalIds, setTracedLocalIds] = useState<Record<string, boolean>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [miniFeedback, setMiniFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setMode('flashcards');
    setActiveIndex(0);
    setFlippedCard(false);
    setSelectedOption(null);
    setMiniFeedback(null);
    return () => {
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
        successTimerRef.current = null;
      }
    };
  }, [stage.id]);

  const cards: PathLessonCard[] | null = stage.cards ?? null;
  const items: LearningItem[] = stage.itemIds
    .map((id) => LEARNING_ITEMS.find((it) => it.id === id))
    .filter((x): x is LearningItem => Boolean(x));

  const totalCount = cards ? cards.length : items.length;
  const safeIdx = Math.min(activeIndex, Math.max(0, totalCount - 1));
  const currentCard = cards ? cards[safeIdx] ?? cards[0] : null;
  const currentItem = items[safeIdx] ?? items[0];

  const activeArabic = currentCard?.arabic ?? currentItem?.arabicVocalized ?? '';
  const activeSpeech = currentCard?.speechText ?? currentItem?.speechText ?? activeArabic;
  const activeTitle = currentCard?.shortLabel ?? currentItem?.transliteration ?? '';
  const activeRule =
    currentCard?.meaningOrRule ??
    (currentItem ? `${currentItem.transliteration} — ${currentItem.frenchMeaning}` : '');
  const activeDesc = currentCard?.description ?? currentItem?.description ?? '';
  const activeMasteryId = currentCard?.masteryItemId ?? currentItem?.id;

  const heroIllustration = getLessonItemIllustration(
    activeMasteryId ?? stage.itemIds[0],
    chapterId
  );

  const handleSelectItem = (idx: number) => {
    setActiveIndex(idx);
    setFlippedCard(false);
    const nextSpeech = cards ? cards[idx]?.speechText : items[idx]?.speechText;
    if (nextSpeech && mode === 'flashcards') {
      onSpeak(nextSpeech, false);
    }
  };

  const handleAnswerMiniQuiz = (optionId: string) => {
    if (!stage.miniQuiz || miniFeedback?.correct) return;
    setSelectedOption(optionId);
    const isCorrect = optionId === stage.miniQuiz.correctOptionId;
    if (isCorrect) {
      setMiniFeedback({
        correct: true,
        message: `${stage.miniQuiz.explanation} Niveau validé !`,
      });
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = window.setTimeout(() => {
        onStageMiniQuizSuccess(stage);
      }, 650);
    } else {
      setMiniFeedback({
        correct: false,
        message: 'Pas encore ! Réécoute les cartes et essaie une autre réponse.',
      });
    }
  };

  const currentLocalKey = currentCard?.id ?? currentItem?.id ?? `${stage.id}_${safeIdx}`;
  const isCurrentTraced =
    Boolean(tracedLocalIds[currentLocalKey]) ||
    (activeMasteryId ? state.tracedLetters.includes(activeMasteryId) : false);

  return (
    <section
      data-testid="stage-exercise-view"
      aria-label={`Exercice du niveau ${stage.levelNumber} : ${stage.title}`}
      className="mx-auto max-w-2xl space-y-3"
    >
      {/* Top Bar: Back to Desert Path + Concise Stage Header */}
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

      {/* Main Lightweight Exercise Card */}
      <div className="arabesque-panel rounded-3xl overflow-hidden border-2 border-[#F5C542]/45 shadow-2xl">
        {/* Slim Illustrated Header */}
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
            className="absolute inset-0 bg-gradient-to-t from-[#0D112E] via-[#0D112E]/55 to-[#060919]/30"
          />
          <div className="absolute inset-x-4 bottom-2.5 flex items-baseline justify-between gap-2">
            <p className="text-xs sm:text-sm font-bold text-[#F8F4E8] truncate">
              {stage.ruleBanner ?? stage.subtitle}
            </p>
            <span className="text-[11px] font-bold text-[#2DD4BF] whitespace-nowrap shrink-0 tabular-nums">
              {safeIdx + 1}/{totalCount}
            </span>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 space-y-3.5">
          {/* Selector Strip: ONLY the 6 letters/syllables (or words/phrases) of this level */}
          {totalCount > 1 && (
            <div
              data-testid="stage-cards-grid"
              className={`grid gap-1.5 ${
                cards ? (cards.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-6') : 'grid-cols-2'
              }`}
            >
              {(cards ?? items).map((entry, idx) => {
                const isSel = idx === safeIdx;
                const entryId = entry.id;
                const entryArabic = 'shortLabel' in entry ? entry.arabic : entry.arabic;
                const entryLabel = 'shortLabel' in entry ? entry.shortLabel : entry.transliteration;
                const entryDone = Boolean(tracedLocalIds[entryId]);
                return (
                  <button
                    key={entryId}
                    type="button"
                    onClick={() => handleSelectItem(idx)}
                    className={`relative min-h-[52px] rounded-xl border px-2 py-1.5 text-center transition cursor-pointer ${
                      isSel
                        ? 'bg-[#F5C542] border-[#F5C542] text-[#1F1206] shadow'
                        : 'bg-[#090D24]/85 border-[#F5C542]/25 text-[#FDE68A] hover:border-[#F5C542]/65'
                    }`}
                  >
                    {entryDone && (
                      <Check
                        aria-label="Tracé réussi"
                        className={`w-3 h-3 absolute top-1 right-1 ${
                          isSel ? 'text-[#064E3B]' : 'text-[#34D399]'
                        }`}
                      />
                    )}
                    <span className="font-arabic text-2xl leading-none block" lang="ar">
                      {entryArabic}
                    </span>
                    {state.showReadingHints && (
                      <span
                        className={`block text-[11px] font-bold mt-0.5 truncate ${
                          isSel ? 'text-[#2A190E]' : 'text-[#2DD4BF]'
                        }`}
                      >
                        {entryLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Mode Switcher: Flashcards & Audio | Écriture | Mini-quiz */}
          <div
            role="tablist"
            aria-label="Activités du niveau"
            data-testid="exercise-mode-tabs"
            className="grid grid-cols-3 gap-1 rounded-2xl bg-[#090D24] p-1 border border-[#F5C542]/20"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flashcards'}
              onClick={() => setMode('flashcards')}
              className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                mode === 'flashcards'
                  ? 'bg-[#F5C542] text-[#1F1206]'
                  : 'text-[#D6CEBA] hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Flashcards</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'ecriture'}
              onClick={() => setMode('ecriture')}
              className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                mode === 'ecriture'
                  ? 'bg-[#F5C542] text-[#1F1206]'
                  : 'text-[#D6CEBA] hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" />
              <span>Écriture</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              onClick={() => setMode('quiz')}
              className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                mode === 'quiz'
                  ? 'bg-[#10B981] text-[#052E16]'
                  : 'text-[#D6CEBA] hover:text-white'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>{stage.quizId ? 'Quiz final' : 'Mini-quiz'}</span>
            </button>
          </div>

          {/* MODE 1: FLASHCARDS + NORMAL/SLOW AUDIO */}
          {mode === 'flashcards' && (
            <div data-testid="exercise-flashcards-panel" className="space-y-3">
              {/* Flippable Flashcard */}
              <button
                type="button"
                onClick={() => setFlippedCard((f) => !f)}
                aria-label="Retourner la flashcard"
                className="w-full rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/30 hover:border-[#F5C542]/65 px-4 py-5 text-center space-y-2 transition cursor-pointer"
              >
                <p
                  className="font-arabic text-5xl sm:text-6xl text-[#FDE68A] leading-tight"
                  lang="ar"
                >
                  {activeArabic}
                </p>

                {flippedCard ? (
                  <div className="space-y-1.5 pt-1">
                    {state.showReadingHints && (
                      <p className="text-sm sm:text-base font-extrabold text-[#2DD4BF]">
                        {activeRule}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[#E2D9C5] leading-snug max-w-md mx-auto">
                      {activeDesc}
                    </p>
                    <p className="text-[11px] font-semibold text-[#F5C542]/80">
                      Appuie pour masquer l’indice
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1 pt-1">
                    {state.showReadingHints && (
                      <p className="text-sm font-extrabold text-[#2DD4BF]">{activeTitle}</p>
                    )}
                    <p className="text-[11px] font-semibold text-[#D6CEBA]">
                      Appuie sur la carte pour révéler la règle et le mémo
                    </p>
                  </div>
                )}
              </button>

              {/* Reply snippet for Aladin conversation stages */}
              {!cards && currentItem?.replyVocalized && (
                <div className="rounded-xl bg-[#11173C] border border-[#F5C542]/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold text-[#F5C542]">Réponse :</span>
                    <span className="font-arabic text-xl text-[#F8F4E8]" lang="ar">
                      {currentItem.replyVocalized}
                    </span>
                    {state.showReadingHints && (
                      <span className="block text-xs text-[#2DD4BF] truncate">
                        {currentItem.replyTransliteration} — {currentItem.replyFrench}
                      </span>
                    )}
                  </div>
                  <AudioPlayButton
                    speechText={currentItem.replyVocalized}
                    label={`Réponse ${currentItem.replyTransliteration ?? ''}`}
                    compact
                    onSpeechStatus={onSpeechStatus}
                  />
                </div>
              )}

              {/* Normal + Slow Audio Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(activeSpeech, false)}
                  className="min-h-[44px] px-3 py-2 rounded-xl gold-cta font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>Écouter</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSpeak(activeSpeech, true)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#2DD4BF]/50 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 hover:bg-[#134057] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Répéter lentement</span>
                </button>
              </div>

              {/* Card Stepper + Next Activity Shortcut */}
              <div className="flex items-center justify-between gap-2 pt-1">
                {totalCount > 1 ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeIdx === 0}
                      onClick={() => handleSelectItem(Math.max(0, safeIdx - 1))}
                      aria-label="Carte précédente"
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-white/15 bg-[#090D24] text-[#FDE68A] inline-flex items-center justify-center disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={safeIdx >= totalCount - 1}
                      onClick={() => handleSelectItem(Math.min(totalCount - 1, safeIdx + 1))}
                      aria-label="Carte suivante"
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-white/15 bg-[#090D24] text-[#FDE68A] inline-flex items-center justify-center disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-[#D6CEBA] tabular-nums">
                    Maîtrise :{' '}
                    {activeMasteryId
                      ? `${Math.min(MASTERY_THRESHOLD, state.masteryCounts[activeMasteryId] ?? 0)}/${MASTERY_THRESHOLD}`
                      : '1/1'}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setMode('quiz')}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#10B981]/50 bg-[#064E3B]/70 text-[#D1FAE5] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#065F46] cursor-pointer whitespace-nowrap"
                >
                  <span>{stage.quizId ? 'Quiz final' : 'Valider l’étape'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* MODE 2: ÉCRITURE (Interactive Tracing Canvas for the selected item) */}
          {mode === 'ecriture' && (
            <div data-testid="exercise-writing-panel" className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[#D6CEBA]">
                <span>
                  Trace <strong className="text-[#FDE68A]">{activeTitle}</strong> de droite à
                  gauche
                  {isCurrentTraced && (
                    <span className="text-[#34D399] font-bold"> · Tracé validé ✓</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onSpeak(activeSpeech, true)}
                  className="min-h-[34px] px-2.5 rounded-lg border border-[#2DD4BF]/40 bg-[#0F2C3D] text-[#CCFBF1] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Son</span>
                </button>
              </div>

              <WritingCanvas
                key={`${stage.id}-${currentLocalKey}-${activeArabic}`}
                letter={activeArabic}
                letterName={`${activeTitle} (${activeArabic})`}
                onSuccess={() => {
                  setTracedLocalIds((prev) => ({ ...prev, [currentLocalKey]: true }));
                  if (activeMasteryId) {
                    onMarkTraced(activeMasteryId);
                    onCreditMastery([activeMasteryId]);
                  }
                }}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('quiz')}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#10B981]/50 bg-[#064E3B]/75 text-[#D1FAE5] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Passer au {stage.quizId ? 'quiz final' : 'mini-quiz'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* MODE 3: MINI-QUIZ DE VALIDATION (or Stage 5 Final Quiz Launch) */}
          {mode === 'quiz' && (
            <div data-testid="exercise-quiz-panel" className="space-y-3">
              {stage.quizId ? (
                <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/35 p-4 text-center space-y-3">
                  <p className="text-xs sm:text-sm text-[#E2D9C5] leading-relaxed">
                    {stage.useOasisQuiz
                      ? 'Épreuve finale de l’oasis : 8 questions mêlant les 6 lettres, Fatha, Kasra, Damma et mots simples (+10 pièces & pouvoir « Œil du lecteur »).'
                      : 'Réussis le quiz final du marché de l’oasis pour gagner +10 pièces d’or, +3 énergie et le pouvoir « Langue d’or » !'}
                  </p>
                  <button
                    type="button"
                    data-testid="launch-stage-quiz-btn"
                    onClick={() => onStartQuiz(stage.quizId!, Boolean(stage.useOasisQuiz))}
                    className="w-full min-h-[48px] px-5 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {stage.status === 'completed'
                        ? 'Rejouer le quiz de maîtrise'
                        : stage.useOasisQuiz
                        ? 'Lancer le quiz de l’oasis (8 questions)'
                        : 'Lancer le quiz'}
                    </span>
                  </button>
                </div>
              ) : stage.miniQuiz ? (
                <div className="rounded-2xl bg-[#0B102E] border border-[#F5C542]/30 p-4 space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#F5C542]">
                    {stage.status === 'completed'
                      ? 'Révision · Mini-quiz déjà validé ✓'
                      : 'Mini-quiz de validation'}
                  </p>

                  <p className="text-sm sm:text-base font-bold text-[#F8F4E8]">
                    {stage.miniQuiz.prompt}
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {stage.miniQuiz.options.map((opt) => {
                      const isChosen = selectedOption === opt.id;
                      const isRight = opt.id === stage.miniQuiz!.correctOptionId;
                      const showResult = Boolean(miniFeedback);
                      let cls =
                        'border-[#F5C542]/30 bg-[#141944] text-[#F8F4E8] hover:border-[#F5C542]';
                      if (showResult && isRight && miniFeedback?.correct) {
                        cls = 'border-[#10B981] bg-[#064E3B] text-[#ECFDF5]';
                      } else if (showResult && isChosen && !miniFeedback?.correct) {
                        cls = 'border-[#F87171] bg-[#45141B] text-[#FECACA]';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleAnswerMiniQuiz(opt.id)}
                          className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2 text-center transition cursor-pointer ${cls}`}
                        >
                          <span
                            className={
                              opt.isArabic
                                ? 'font-arabic text-2xl leading-normal block'
                                : 'text-sm font-bold block'
                            }
                            lang={opt.isArabic ? 'ar' : 'fr'}
                          >
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {miniFeedback && (
                    <div
                      role="status"
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold flex items-start gap-2 ${
                        miniFeedback.correct
                          ? 'border-[#10B981]/60 bg-[#064E3B]/80 text-[#D1FAE5]'
                          : 'border-[#FB923C]/60 bg-[#3B1E10]/80 text-[#FFEDD5]'
                      }`}
                    >
                      {miniFeedback.correct ? (
                        <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" />
                      )}
                      <p>{miniFeedback.message}</p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
