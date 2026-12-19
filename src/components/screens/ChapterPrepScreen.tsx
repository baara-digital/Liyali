import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { SpeakerIcon } from '../ui/SpeakerIcon';
import {
  advanceChapterPrepQuiz,
  answerChapterPrepQuiz,
  CHAPTER_PREP_CONTENT,
  ChapterId,
  ChapterPrepQuizState,
  createChapterPrepQuizState,
} from '../../game/comic';

interface ChapterPrepScreenProps {
  chapterId: ChapterId;
  onPlaySpeech: (e: React.MouseEvent, text: string) => void;
  onEnterStory: () => void;
  onBack: () => void;
}

export const ChapterPrepScreen: React.FC<ChapterPrepScreenProps> = ({
  chapterId,
  onPlaySpeech,
  onEnterStory,
  onBack,
}) => {
  const prep = CHAPTER_PREP_CONTENT[chapterId];
  const [step, setStep] = useState<'keywords' | 'quiz'>('keywords');
  const [quiz, setQuiz] = useState<ChapterPrepQuizState>(() =>
    createChapterPrepQuizState(chapterId)
  );

  const activeQuestionId = quiz.questionIds[quiz.currentIndex];
  const activeQuestion = prep.quiz.find((q) => q.id === activeQuestionId) ?? prep.quiz[0];
  const hasAnswered = quiz.selectedOptionId !== null;

  const handleStartQuiz = () => {
    setQuiz(createChapterPrepQuizState(chapterId));
    setStep('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div data-testid="chapter-prep-screen" className="space-y-5 max-w-2xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0D1234] border border-[#F5C542]/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={step === 'quiz' && !quiz.completed ? () => setStep('keywords') : onBack}
            aria-label="Retour"
            className="h-9 w-9 shrink-0 rounded-xl border border-[#F5C542]/30 bg-[#141842] text-[#FDE68A] inline-flex items-center justify-center hover:bg-[#1D2258] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#2DD4BF] truncate">
              Mots-clés du chapitre
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-[#FDE68A] truncate">
              {prep.title}
            </p>
          </div>
        </div>

        <span className="shrink-0 text-xs font-extrabold text-[#D6CEBA] tabular-nums">
          {step === 'keywords'
            ? `${prep.keywords.length} mots`
            : quiz.completed
            ? '3 / 3'
            : `Quiz ${quiz.currentIndex + 1}/3`}
        </span>
      </div>

      {/* STEP 1: Keywords Cards */}
      {step === 'keywords' && (
        <div className="space-y-5">
          <div className="text-center space-y-1.5 px-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FDE68A]">
              Mots-clés du chapitre
            </h1>
            <p className="text-sm text-[#E2D9C5]">{prep.subtitle}</p>
          </div>

          <div
            className={`grid grid-cols-1 gap-3.5 ${
              prep.keywords.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
            }`}
          >
            {prep.keywords.map((kw) => (
              <div
                key={kw.id}
                data-testid={`keyword-card-${kw.id}`}
                className="rounded-3xl bg-[#FFFDF7] border-2 border-[#F5C542]/80 shadow-[0_14px_30px_rgba(3,6,20,0.55)] p-5 flex flex-col items-center text-center justify-between gap-3 text-[#190D14]"
              >
                <div className="space-y-2 w-full">
                  <p
                    className="font-arabic text-3xl sm:text-4xl leading-relaxed text-[#1E1020] min-h-[54px] flex items-center justify-center"
                    lang="ar"
                    dir="rtl"
                  >
                    {kw.arabic}
                  </p>
                  <p className="text-sm font-extrabold text-[#8C5A14]">{kw.transliteration}</p>
                  <p className="text-sm font-bold text-[#0F766E] border-t border-[#190D14]/12 pt-2">
                    {kw.french}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => onPlaySpeech(e, kw.speechText)}
                  aria-label={`Écouter ${kw.transliteration}`}
                  className="inline-flex h-11 px-4 items-center justify-center gap-2 rounded-full bg-[#190D14] text-[#F5C542] text-xs font-bold hover:bg-[#331B28] cursor-pointer shadow"
                >
                  <SpeakerIcon speechText={kw.speechText} className="w-4 h-4 shrink-0" />
                  <span>Écouter</span>
                </button>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              type="button"
              data-testid="start-prep-quiz"
              onClick={handleStartQuiz}
              className="min-h-[52px] w-full px-6 py-3.5 rounded-2xl gold-cta font-display font-bold text-base inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>Mini-quiz express</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold opacity-85 whitespace-nowrap">
                <span>(3 questions)</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Express 3-Question Quiz (NO Hints!) */}
      {step === 'quiz' && !quiz.completed && (
        <div
          data-testid="prep-quiz-panel"
          className="arabesque-panel rounded-3xl p-5 sm:p-7 space-y-5"
        >
          {/* Progress Dots */}
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#5EEAD4]">
              Mini-quiz sans aide · {quiz.currentIndex + 1} / {quiz.questionIds.length}
            </p>
            <div className="flex items-center gap-2" aria-hidden="true">
              {quiz.questionIds.map((qid, idx) => (
                <span
                  key={qid}
                  className={`h-2.5 w-8 rounded-full transition ${
                    idx < quiz.currentIndex
                      ? 'bg-[#10B981]'
                      : idx === quiz.currentIndex
                      ? 'bg-[#F5C542]'
                      : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Question */}
          <div className="text-center space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FDE68A]">
              {activeQuestion.prompt}
            </h2>

            {activeQuestion.arabicDisplay && (
              <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#F5C542]/75 px-5 py-4 inline-flex flex-col items-center gap-2.5 shadow-lg min-w-[200px]">
                <p
                  className="font-arabic text-4xl sm:text-5xl text-[#190D14] leading-relaxed"
                  lang="ar"
                  dir="rtl"
                >
                  {activeQuestion.arabicDisplay}
                </p>
                {activeQuestion.speechText && (
                  <button
                    type="button"
                    onClick={(e) => onPlaySpeech(e, activeQuestion.speechText!)}
                    aria-label="Écouter le mot"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] hover:bg-[#331B28] cursor-pointer"
                  >
                    <SpeakerIcon speechText={activeQuestion.speechText!} className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Options (NO transliteration or French hints on Arabic options!) */}
          <div
            className={`grid gap-2.5 ${
              activeQuestion.options.length === 4 ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {activeQuestion.options.map((opt) => {
              const isSelected = quiz.selectedOptionId === opt.id;
              const isCorrectOption = opt.id === activeQuestion.correctOptionId;
              const showRight = hasAnswered && isSelected && isCorrectOption;
              const showWrong = hasAnswered && isSelected && !isCorrectOption;

              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`prep-quiz-opt-${opt.id}`}
                  disabled={hasAnswered}
                  onClick={() => setQuiz((prev) => answerChapterPrepQuiz(chapterId, prev, opt.id))}
                  className={`min-h-[62px] w-full rounded-2xl border-2 px-4 py-3 text-center transition shadow-md cursor-pointer disabled:cursor-default ${
                    showRight
                      ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                      : showWrong
                      ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                      : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {opt.isArabic ? (
                    <span
                      className="font-arabic text-3xl leading-normal block"
                      lang="ar"
                      dir="rtl"
                    >
                      {opt.label}
                    </span>
                  ) : (
                    <span className="text-sm sm:text-base font-extrabold">{opt.label}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Continue / Retry */}
          {hasAnswered && (
            <div className="space-y-3 pt-1">
              <div
                role="status"
                className={`rounded-2xl px-4 py-3 text-center text-sm font-bold border ${
                  quiz.lastCorrect
                    ? 'bg-[#064E3B]/85 border-[#10B981]/60 text-[#D1FAE5]'
                    : 'bg-[#3B1D14]/90 border-[#FB923C]/55 text-[#FFEDD5]'
                }`}
              >
                {quiz.lastCorrect
                  ? `Bravo ! ${activeQuestion.explanation}`
                  : "Pas tout à fait ! Essaie encore cette question."}
              </div>

              <button
                type="button"
                data-testid="prep-quiz-next"
                onClick={() => setQuiz((prev) => advanceChapterPrepQuiz(prev))}
                className="min-h-[48px] w-full px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {quiz.lastCorrect
                    ? quiz.currentIndex + 1 === quiz.questionIds.length
                      ? 'Valider le quiz'
                      : 'Question suivante'
                    : 'Réessayer'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Quiz Passed -> Unlock Enter Story Button */}
      {step === 'quiz' && quiz.completed && (
        <div
          data-testid="prep-quiz-complete"
          className="arabesque-panel rounded-3xl p-6 sm:p-8 text-center space-y-5"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#10B981]/20 border-2 border-[#34D399]/70 text-[#6EE7B7]">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FDE68A]">
              Parfait, tu es prêt !
            </h2>
            <p className="text-sm text-[#E2D9C5] max-w-md mx-auto">
              Tu as retenu les {prep.keywords.length} mots-clés du chapitre. Place à la bande dessinée interactive !
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep('keywords')}
              className="min-h-[48px] px-5 py-3 rounded-2xl border border-[#F5C542]/35 bg-[#141842] text-sm font-bold text-[#E2D9C5] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#1D2258]"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Revoir les mots</span>
            </button>
            <button
              type="button"
              data-testid="enter-story-btn"
              onClick={onEnterStory}
              className="min-h-[52px] px-7 py-3 rounded-2xl gold-cta font-display font-bold text-base inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>Entrer dans l&apos;histoire</span>
              </span>
              <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                (-1 énergie / page)
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
