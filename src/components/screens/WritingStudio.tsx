import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lock,
  PenTool,
  RefreshCw,
  Shuffle,
  Sparkles,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  getDailyReviewCoinsEarned,
  MASTERY_THRESHOLD,
  MAX_DAILY_REVIEW_COINS,
  PlayerState,
  PowerId,
} from '../../game/engine';
import { ALL_ARABIC_LETTERS, resolveAlphabetMapSummaries } from '../../game/learningPath';
import {
  areAllTraceableLettersMastered,
  buildWeightedReviewQueue,
  buildWritingLettersForSteps,
  DictationWordAvailability,
  getDictationWordsWithAvailability,
  getRoundModelStyle,
  pickRandomDictationWord,
} from '../../game/writingReview';
import { SpeechStatus } from '../../utils/speech';
import { AudioPlayButton } from '../ui/AudioPlayButton';
import { WritingCanvas } from '../ui/WritingCanvas';
import { GameIcon } from '../art/GameAssets';

interface WritingStudioProps {
  state: PlayerState;
  onMarkTraced: (letterId: string) => void;
  onCreditMastery: (itemIds: string[]) => void;
  onRewardCoins: (amount: number, reason: string) => void;
  onRewardReviewCoin: (amount: number, reason: string) => { awarded: number; dailyEarned: number };
  onUsePower: (powerId: PowerId) => boolean;
  onRecordWritingLetterError: (letterId: string) => void;
  onSetWritingReviewRound: (round: number) => void;
  onRecordFailedReviewWord: (wordId: string) => void;
  onClearFailedReviewWord: (wordId: string) => void;
  onSpeechStatus: (status: SpeechStatus) => void;
}

type WritingMode = 'letters' | 'words';

type BoxResult = 'pending' | 'passed' | 'failed';

export const WritingStudio: React.FC<WritingStudioProps> = ({
  state,
  onMarkTraced,
  onCreditMastery,
  onRewardCoins,
  onRewardReviewCoin,
  onUsePower,
  onRecordWritingLetterError,
  onSetWritingReviewRound,
  onRecordFailedReviewWord,
  onClearFailedReviewWord,
  onSpeechStatus,
}) => {
  const unlockedStepNumbers = useMemo(() => {
    const summaries = resolveAlphabetMapSummaries(state);
    return summaries.filter((m) => m.status !== 'locked').map((m) => m.stepNumber);
  }, [state]);

  const allAlphabetLetters = useMemo(
    () => buildWritingLettersForSteps(ALL_ARABIC_LETTERS, unlockedStepNumbers),
    [unlockedStepNumbers]
  );

  const unlockedLetters = useMemo(
    () => allAlphabetLetters.filter((l) => l.unlocked),
    [allAlphabetLetters]
  );

  const [showAllAlphabet, setShowAllAlphabet] = useState(false);
  const displayedLetters = showAllAlphabet ? allAlphabetLetters : unlockedLetters;

  const traceableLetters = displayedLetters;
  const allLettersMastered = areAllTraceableLettersMastered(state.masteryCounts);
  const dailyCoinsEarned = getDailyReviewCoinsEarned(state);

  const [mode, setMode] = useState<WritingMode>('letters');

  // --- AUTOMATIC LETTER REVIEW STATE ---
  const initialRound = allLettersMastered
    ? Math.max(2, state.writingReviewRound)
    : state.writingReviewRound;
  const [reviewRound, setReviewRound] = useState<number>(initialRound);
  const [roundQueue, setRoundQueue] = useState<string[]>(() => {
    if (allLettersMastered) {
      return buildWeightedReviewQueue(
        unlockedLetters.map((l) => l.id),
        state.writingErrorsByLetter
      );
    }
    return unlockedLetters.map((l) => l.id);
  });
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [roundTransitionNotice, setRoundTransitionNotice] = useState<string>(
    allLettersMastered && state.writingReviewRound < 2
      ? 'Toutes les lettres sont maîtrisées ! Manche 2 de révision démarrée automatiquement.'
      : ''
  );

  // 3-second « Indice » power state
  const [hintSecondsLeft, setHintSecondsLeft] = useState<number>(0);
  const hintTimerRef = useRef<number | null>(null);

  // Sync persisted round when all letters are already mastered on mount
  useEffect(() => {
    if (allLettersMastered && state.writingReviewRound < 2) {
      onSetWritingReviewRound(2);
    }
  }, [allLettersMastered, onSetWritingReviewRound, state.writingReviewRound]);

  // Auto-countdown for 3s « Indice »
  useEffect(() => {
    if (hintSecondsLeft <= 0) return;
    hintTimerRef.current = window.setTimeout(() => {
      setHintSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, [hintSecondsLeft]);

  // Reset hint when moving to another letter
  const currentLetterId = roundQueue[queueIndex] ?? displayedLetters[0]?.id ?? allAlphabetLetters[0].id;
  const activeLetter =
    allAlphabetLetters.find((l) => l.id === currentLetterId) ?? displayedLetters[0] ?? allAlphabetLetters[0];

  useEffect(() => {
    setHintSecondsLeft(0);
  }, [queueIndex, reviewRound, activeLetter.id]);

  // --- WORD DICTATION STATE (« Écris le mot de ton choix ») ---
  const wordsAvailability = useMemo(() => getDictationWordsWithAvailability(), []);
  const [selectedWord, setSelectedWord] = useState<DictationWordAvailability | null>(null);
  const [wordSource, setWordSource] = useState<'choice' | 'auto_review'>('choice');
  const [boxStates, setBoxStates] = useState<BoxResult[]>([]);
  const [activeBoxIndex, setActiveBoxIndex] = useState<number>(0);
  const [wordFinished, setWordFinished] = useState<boolean>(false);
  const [wordBonusAwarded, setWordBonusAwarded] = useState<number>(0);

  const startWordChallenge = (
    word: DictationWordAvailability,
    source: 'choice' | 'auto_review' = 'choice'
  ) => {
    setSelectedWord(word);
    setWordSource(source);
    setBoxStates(word.letters.map(() => 'pending'));
    setActiveBoxIndex(0);
    setWordFinished(false);
    setWordBonusAwarded(0);
    setMode('words');
  };

  // Trigger automatic transition from Manche 1 -> Manche 2 as soon as all 5 letters hit >= 2
  const handleLetterSuccess = () => {
    onMarkTraced(activeLetter.id);
    const updatedMastery = {
      ...state.masteryCounts,
      [activeLetter.id]: (state.masteryCounts[activeLetter.id] ?? 0) + 1,
    };
    onCreditMastery([activeLetter.id]);

    const nowAllMastered = areAllTraceableLettersMastered(updatedMastery);

    if (reviewRound === 1) {
      onRewardCoins(3, `Tracé réussi : ${activeLetter.transliteration}`);
      if (nowAllMastered) {
        setStatusMessage(
          `Bravo ! ${activeLetter.transliteration} (${activeLetter.arabic}) maîtrisée : +3 pièces d'or. Toutes les clés sont maîtrisées : la Manche 2 va démarrer !`
        );
      } else {
        setStatusMessage(
          `Bravo ! Tracé validé pour ${activeLetter.transliteration} (${activeLetter.arabic}) : +3 pièces d'or et +1 maîtrise.`
        );
      }
    } else {
      const rewardRes = onRewardReviewCoin(
        1,
        `Révision réussie : ${activeLetter.transliteration}`
      );
      if (rewardRes.awarded > 0) {
        setStatusMessage(
          `Bravo ! Révision validée pour ${activeLetter.transliteration} (${activeLetter.arabic}) : +1 pièce d'or (${rewardRes.dailyEarned}/${MAX_DAILY_REVIEW_COINS} aujourd'hui).`
        );
      } else {
        setStatusMessage(
          `Bravo ! Révision validée pour ${activeLetter.transliteration} (${activeLetter.arabic}). Limite de ${MAX_DAILY_REVIEW_COINS} pièces/jour atteinte aujourd'hui.`
        );
      }
    }
  };

  const advanceLetterStep = (skipped: boolean) => {
    if (skipped && reviewRound >= 2) {
      // Re-insert skipped/failed letter later in the review queue
      setRoundQueue((prev) => {
        const insertAt = Math.min(prev.length, queueIndex + 3);
        const copy = [...prev];
        copy.splice(insertAt, 0, activeLetter.id);
        return copy;
      });
    }

    const nextIdx = queueIndex + 1;

    // If Manche 1 just reached full mastery OR reached end of current round, start next round automatically!
    const justCompletedManche1 = reviewRound === 1 && allLettersMastered;

    // Check if there is a failed dictation word waiting to return during review
    if (
      (reviewRound >= 2 || justCompletedManche1) &&
      nextIdx >= roundQueue.length &&
      state.failedReviewWords.length > 0
    ) {
      const pendingWord = wordsAvailability.find(
        (w) => w.unlocked && state.failedReviewWords.includes(w.id)
      );
      if (pendingWord) {
        const nextRound = justCompletedManche1 ? 2 : reviewRound + 1;
        setReviewRound(nextRound);
        onSetWritingReviewRound(nextRound);
        setRoundQueue(
          buildWeightedReviewQueue(
            traceableLetters.map((l) => l.id),
            state.writingErrorsByLetter
          )
        );
        setQueueIndex(0);
        setStatusMessage('');
        startWordChallenge(pendingWord, 'auto_review');
        return;
      }
    }

    if (justCompletedManche1) {
      const nextRound = 2;
      setReviewRound(nextRound);
      onSetWritingReviewRound(nextRound);
      setRoundQueue(
        buildWeightedReviewQueue(
          traceableLetters.map((l) => l.id),
          state.writingErrorsByLetter
        )
      );
      setQueueIndex(0);
      setStatusMessage('');
      setRoundTransitionNotice(
        'Manche 2 démarrée automatiquement : modèle très pâle et ordre aléatoire !'
      );
      return;
    }

    if (nextIdx >= roundQueue.length) {
      const nextRound = allLettersMastered ? Math.max(2, reviewRound + 1) : 1;
      setReviewRound(nextRound);
      onSetWritingReviewRound(nextRound);
      setRoundQueue(
        nextRound >= 2
          ? buildWeightedReviewQueue(
              traceableLetters.map((l) => l.id),
              state.writingErrorsByLetter
            )
          : traceableLetters.map((l) => l.id)
      );
      setQueueIndex(0);
      setStatusMessage('');
      if (nextRound === 2) {
        setRoundTransitionNotice(
          'Manche 2 démarrée automatiquement : modèle très pâle et ordre aléatoire !'
        );
      } else if (nextRound >= 3) {
        setRoundTransitionNotice(
          `Manche ${nextRound} démarrée automatiquement : sans modèle ! Utilise « Indice » au besoin.`
        );
      } else {
        setRoundTransitionNotice('');
      }
      return;
    }

    setQueueIndex(nextIdx);
    setStatusMessage('');
  };

  const handleActivateHint = () => {
    if (hintSecondsLeft > 0) return;
    if (onUsePower('eye')) {
      setHintSecondsLeft(3);
    }
  };

  const modelStyle = getRoundModelStyle(reviewRound);
  const isReviewRound = reviewRound >= 2;
  const hideModeToggles = isReviewRound;

  const renderHintButton = () => {
    if (reviewRound < 3) return null;
    const eye = state.powers.eye;
    const canUse = eye.unlocked && eye.uses > 0 && hintSecondsLeft === 0;
    return (
      <button
        type="button"
        onClick={handleActivateHint}
        disabled={!canUse}
        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#0F2C3D] text-xs font-bold text-[#99F6E4] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <GameIcon name="eye" className="w-5 h-5" />
        {hintSecondsLeft > 0 ? (
          <span>Indice visible ({hintSecondsLeft} s)</span>
        ) : !eye.unlocked ? (
          <span>Indice (Œil du lecteur verrouillé)</span>
        ) : (
          <span>
            Indice ({eye.uses}/{eye.maxUses})
          </span>
        )}
      </button>
    );
  };

  const handleWordBoxOutcome = (passed: boolean) => {
    if (!selectedWord) return;
    const updated = [...boxStates];
    updated[activeBoxIndex] = passed ? 'passed' : 'failed';
    setBoxStates(updated);

    const nextBox = activeBoxIndex + 1;
    if (nextBox < selectedWord.letters.length) {
      setActiveBoxIndex(nextBox);
      return;
    }

    // Word finished!
    setWordFinished(true);
    const anyFailed = updated.some((b) => b === 'failed');
    if (anyFailed) {
      onRecordFailedReviewWord(selectedWord.id);
    } else {
      onClearFailedReviewWord(selectedWord.id);
      if (selectedWord.masteryItemId) {
        onCreditMastery([selectedWord.masteryItemId]);
      }
      const bonus = 5;
      setWordBonusAwarded(bonus);
      onRewardCoins(bonus, `Mot écrit sans modèle : ${selectedWord.transliteration}`);
    }
  };

  const renderMasteryBadge = (letterId: string) => {
    const count = Math.min(MASTERY_THRESHOLD, state.masteryCounts[letterId] ?? 0);
    const mastered = count >= MASTERY_THRESHOLD;
    return (
      <span
        className={`text-xs font-bold tabular-nums ${
          mastered ? 'text-[#2DD4BF]' : 'text-[#D6CEBA]'
        }`}
      >
        {mastered ? 'Maîtrisée (2/2)' : `Maîtrise ${count}/${MASTERY_THRESHOLD}`}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher: Révision des lettres vs Écris le mot de ton choix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setMode('letters');
            setSelectedWord(null);
          }}
          className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
            mode === 'letters'
              ? 'border-[#F5C542] bg-[#F5C542]/20 text-[#FDE68A]'
              : 'border-white/15 bg-[#0D1234] text-[#D6CEBA] hover:border-[#F5C542]/45'
          }`}
        >
          <PenTool className="w-4 h-4" />
          <span>Révision des lettres (Manche {reviewRound})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('words');
            setSelectedWord(null);
          }}
          className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
            mode === 'words'
              ? 'border-[#2DD4BF] bg-[#0F2C3D] text-[#CCFBF1]'
              : 'border-[#2DD4BF]/35 bg-[#0D1234] text-[#CCFBF1] hover:border-[#2DD4BF]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Écris le mot de ton choix</span>
        </button>
      </div>

      {/* MODE 1: AUTOMATIC LETTER REVIEW */}
      {mode === 'letters' && (
        <>
          <div className="arabesque-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#FDE68A]">
                  {reviewRound === 1
                    ? 'Calligraphie au doigt · Manche 1'
                    : reviewRound === 2
                    ? 'Révision automatique · Manche 2'
                    : `Révision avancée · Manche ${reviewRound}`}
                </h2>
                <p className="text-xs sm:text-sm text-[#D6CEBA]">
                  {reviewRound === 1
                    ? 'Maîtrise tes lettres débloquées (2 réussites) pour lancer automatiquement la révision.'
                    : reviewRound === 2
                    ? 'Modèle très pâle et ordre aléatoire. Les lettres souvent ratées reviennent plus souvent.'
                    : 'Sans modèle ! Utilise le bouton « Indice » (pouvoir Œil du lecteur) pour revoir la forme 3 secondes.'}
                </p>
              </div>
              <div className="text-right space-y-0.5">
                <span className="block text-xs font-bold text-[#2DD4BF] tabular-nums">
                  Case {queueIndex + 1}/{roundQueue.length}
                </span>
                {isReviewRound && (
                  <span className="block text-xs font-bold text-[#F5C542] tabular-nums">
                    Révision : {dailyCoinsEarned}/{MAX_DAILY_REVIEW_COINS} pièces/jour
                  </span>
                )}
              </div>
            </div>

            {roundTransitionNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#F5C542]/45 bg-[#2A1E0A]/80 px-3.5 py-2 text-xs font-bold text-[#FDE68A] flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-[#F5C542] shrink-0" />
                <span>{roundTransitionNotice}</span>
              </div>
            )}

            {/* Letter Picker Header + Toggle « Voir tout l'alphabet » */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-xs font-bold text-[#2DD4BF]">
                {showAllAlphabet
                  ? `Tout l'alphabet (${allAlphabetLetters.length} lettres)`
                  : `Lettres débloquées (${unlockedLetters.length}/${allAlphabetLetters.length})`}
              </p>
              <button
                type="button"
                data-testid="writing-toggle-all-alphabet"
                onClick={() => {
                  const next = !showAllAlphabet;
                  setShowAllAlphabet(next);
                  if (!next) {
                    const unlockedIds = unlockedLetters.map((l) => l.id);
                    const unlockedSet = new Set(unlockedIds);
                    setRoundQueue((currentQueue) => {
                      const filtered = currentQueue.filter((id) => unlockedSet.has(id));
                      return filtered.length > 0 ? filtered : unlockedIds;
                    });
                    setQueueIndex(0);
                  }
                  setStatusMessage('');
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#F5C542]/40 bg-[#12163D] hover:border-[#F5C542] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {showAllAlphabet
                    ? 'Lettres débloquées seulement'
                    : "Voir tout l'alphabet"}
                </span>
              </button>
            </div>

            {/* Letter Picker / Round Progress Strip */}
            <div className="flex flex-wrap gap-2" data-testid="writing-letter-picker">
              {displayedLetters.map((letter) => {
                const selected = letter.id === activeLetter.id;
                const mastered = (state.masteryCounts[letter.id] ?? 0) >= MASTERY_THRESHOLD;
                const errCount = state.writingErrorsByLetter[letter.id] ?? 0;
                return (
                  <button
                    key={letter.id}
                    type="button"
                    data-testid={`writing-letter-${letter.key}`}
                    data-unlocked={letter.unlocked ? 'true' : 'false'}
                    onClick={() => {
                      const foundIdx = roundQueue.findIndex(
                        (id, idx) => idx >= queueIndex && id === letter.id
                      );
                      if (foundIdx !== -1) {
                        setQueueIndex(foundIdx);
                      } else {
                        setRoundQueue((prev) => {
                          const copy = [...prev];
                          copy.splice(queueIndex, 0, letter.id);
                          return copy;
                        });
                      }
                      setStatusMessage('');
                    }}
                    aria-label={`Choisir la lettre ${letter.transliteration}`}
                    className={`min-h-[48px] min-w-[64px] px-3 py-2 rounded-2xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                      selected
                        ? 'border-[#F5C542] bg-[#F5C542]/20 text-[#FDE68A]'
                        : letter.unlocked
                        ? 'border-white/15 bg-[#090D24] text-[#D6CEBA] hover:border-[#F5C542]/45'
                        : 'border-white/10 bg-[#090D24]/70 text-[#94A3B8] hover:border-[#F5C542]/35'
                    }`}
                  >
                    <span className="font-arabic text-2xl leading-none" lang="ar">
                      {letter.arabic}
                    </span>
                    <span className="text-xs font-bold">{letter.transliteration}</span>
                    {mastered && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                    {!letter.unlocked && (
                      <Lock className="w-3 h-3 text-[#94A3B8]" aria-hidden="true" />
                    )}
                    {errCount > 0 && !mastered && (
                      <span className="text-[10px] font-bold text-[#FB923C]">×{errCount}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="arabesque-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#FDE68A]">
                  {activeLetter.transliteration} — {activeLetter.shortVowelsHint}
                </p>
                <p className="text-xs text-[#D6CEBA]">{activeLetter.description}</p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  {renderMasteryBadge(activeLetter.id)}
                  <span className="text-xs font-semibold text-[#94A3B8]">
                    {modelStyle === 'faint'
                      ? 'Guide très pâle'
                      : modelStyle === 'hidden'
                      ? 'Sans modèle'
                      : 'Modèle visible'}
                  </span>
                </div>
              </div>
              <AudioPlayButton
                speechText={activeLetter.speechText}
                label={activeLetter.transliteration}
                compact
                onSpeechStatus={onSpeechStatus}
              />
            </div>

            <WritingCanvas
              key={`${reviewRound}-${queueIndex}-${activeLetter.id}`}
              letter={activeLetter.tracingChar}
              letterName={`${activeLetter.transliteration} (${activeLetter.arabic})`}
              modelStyle={modelStyle}
              externalHintActive={hintSecondsLeft > 0}
              hideModeToggles={hideModeToggles}
              hintSlot={renderHintButton()}
              onSuccess={handleLetterSuccess}
              onAttemptFailed={() => onRecordWritingLetterError(activeLetter.id)}
              onSkipWithoutReward={() => advanceLetterStep(true)}
              skipLabel="Continuer sans récompense"
            />

            {statusMessage && (
              <div className="rounded-xl border border-[#2DD4BF]/45 bg-[#0D2E2B] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="text-xs sm:text-sm font-bold text-[#CCFBF1]">
                  {statusMessage}
                </p>
                <button
                  type="button"
                  onClick={() => advanceLetterStep(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#2DD4BF] text-[#062420] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lettre suivante</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* MODE 2: « ÉCRIS LE MOT DE TON CHOIX » */}
      {mode === 'words' && !selectedWord && (
        <div className="space-y-4">
          <div className="arabesque-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#FDE68A]">
                  Écris le mot de ton choix
                </h2>
                <p className="text-xs sm:text-sm text-[#D6CEBA]">
                  Choisis un mot appris ou tire un mot au hasard. Le mot reste caché : écoute-le et trace-le lettre par lettre de droite à gauche, sans modèle.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const picked = pickRandomDictationWord(
                    wordsAvailability,
                    state.failedReviewWords
                  );
                  if (picked) startWordChallenge(picked, 'choice');
                }}
                className="min-h-[44px] px-4 py-2 rounded-2xl gold-cta font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" />
                <span>Mot au hasard</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wordsAvailability.map((word) => {
              const needsReview = state.failedReviewWords.includes(word.id);
              return (
                <article
                  key={word.id}
                  className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                    word.unlocked
                      ? 'arabesque-panel border-[#F5C542]/30'
                      : 'bg-[#090D24]/80 border-white/10 opacity-85'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#FDE68A]">
                        {word.frenchMeaning}
                      </h3>
                      {word.unlocked && needsReview && (
                        <span className="text-[11px] font-extrabold text-[#FB923C]">
                          · À réviser
                        </span>
                      )}
                    </div>
                    {word.unlocked ? (
                      <p className="text-xs text-[#D6CEBA]">
                        {word.letters.length} lettres (mot caché jusqu&apos;à la réussite)
                      </p>
                    ) : (
                      <p className="text-xs font-bold text-[#FB923C] inline-flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>{word.lockMessage}</span>
                      </p>
                    )}
                  </div>

                  {word.unlocked ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <AudioPlayButton
                        speechText={word.speechText}
                        label={word.frenchMeaning}
                        compact
                        onSpeechStatus={onSpeechStatus}
                      />
                      <button
                        type="button"
                        onClick={() => startWordChallenge(word, 'choice')}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl gold-cta font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Écrire
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-[#94A3B8] shrink-0">
                      Verrouillé
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVE WORD DICTATION STAGE */}
      {mode === 'words' && selectedWord && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedWord(null);
                if (wordSource === 'auto_review') {
                  setMode('letters');
                }
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {wordSource === 'auto_review' ? 'Retour à la révision' : 'Choisir un autre mot'}
              </span>
            </button>
            {wordSource === 'auto_review' && (
              <span className="text-xs font-bold text-[#FB923C]">
                Révision de mot manqué
              </span>
            )}
          </div>

          <div className="arabesque-panel rounded-3xl p-4 sm:p-5 space-y-4">
            {/* Hidden Word Audio & Meaning Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5C542]/20 pb-3">
              <div>
                <p className="text-xs font-bold text-[#2DD4BF]">
                  Mot caché · Écris chaque lettre isolée de droite à gauche (←)
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-[#FDE68A]">
                  Signification : {selectedWord.frenchMeaning}
                </p>
              </div>
              <AudioPlayButton
                speechText={selectedWord.speechText}
                label="Écouter le mot"
                onSpeechStatus={onSpeechStatus}
              />
            </div>

            {/* Right-to-left Letter Boxes (dir="rtl") */}
            <div
              dir="rtl"
              aria-label="Cases des lettres du mot, alignées de droite à gauche"
              className="flex flex-wrap items-center justify-center gap-2.5 py-1"
            >
              {selectedWord.letters.map((char, idx) => {
                const status = boxStates[idx] ?? 'pending';
                const isActive = !wordFinished && idx === activeBoxIndex;
                return (
                  <div
                    key={`${selectedWord.id}-box-${idx}`}
                    data-testid={`word-box-${idx}`}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex flex-col items-center justify-center transition ${
                      status === 'passed'
                        ? 'border-[#2DD4BF] bg-[#0D2E2B] text-[#CCFBF1]'
                        : status === 'failed'
                        ? 'border-[#FB923C] bg-[#3B1E10] text-[#FFEDD5]'
                        : isActive
                        ? 'border-[#F5C542] bg-[#241A4A] text-[#FDE68A] shadow-lg'
                        : 'border-dashed border-white/25 bg-[#090D24] text-[#94A3B8]'
                    }`}
                  >
                    {status === 'passed' || status === 'failed' ? (
                      <>
                        <span className="font-arabic text-3xl leading-none" lang="ar">
                          {char}
                        </span>
                        <span className="text-[10px] font-bold mt-0.5">
                          {status === 'passed' ? 'OK' : 'Manquée'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg font-extrabold">
                          {isActive ? '✎' : '?'}
                        </span>
                        <span className="text-[10px] font-bold tabular-nums">
                          Case {idx + 1}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Box Canvas (strictly sans modèle) OR Finished Connected Word Reveal */}
            {!wordFinished ? (
              <WritingCanvas
                key={`${selectedWord.id}-box-${activeBoxIndex}`}
                letter={selectedWord.letters[activeBoxIndex]}
                letterName={`Case ${activeBoxIndex + 1} sur ${selectedWord.letters.length} (forme isolée)`}
                modelStyle="hidden"
                hideModeToggles={true}
                onSuccess={() => handleWordBoxOutcome(true)}
                onSkipWithoutReward={() => handleWordBoxOutcome(false)}
                skipLabel="Passer cette lettre"
              />
            ) : (
              <div className="space-y-4">
                <div className="parchment-card rounded-2xl p-5 text-center space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    {wordBonusAwarded > 0
                      ? 'Mot réussi sans modèle !'
                      : 'Mot complété — à revoir plus tard'}
                  </p>
                  <p className="font-arabic text-5xl text-[#2A190E] leading-normal" lang="ar">
                    {selectedWord.arabicVocalized}
                  </p>
                  <p className="text-sm font-extrabold text-[#0F766E]">
                    {selectedWord.transliteration} · « {selectedWord.frenchMeaning} »
                  </p>
                  <div className="pt-1 flex justify-center">
                    <AudioPlayButton
                      speechText={selectedWord.speechText}
                      label={selectedWord.transliteration}
                      compact
                      onSpeechStatus={onSpeechStatus}
                    />
                  </div>
                </div>

                {wordBonusAwarded > 0 ? (
                  <div
                    role="status"
                    className="rounded-xl border border-[#2DD4BF]/50 bg-[#0D2E2B] px-4 py-3 text-sm font-bold text-[#CCFBF1] flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#F5C542] shrink-0" />
                    <span>
                      Bravo ! Bonus +{wordBonusAwarded} pièces d&apos;or pour avoir écrit {selectedWord.transliteration} !
                    </span>
                  </div>
                ) : (
                  <div
                    role="status"
                    className="rounded-xl border border-[#FB923C]/50 bg-[#3B1E10] px-4 py-3 text-sm font-bold text-[#FFEDD5]"
                  >
                    Certaines lettres ont été manquées. Ce mot reviendra plus tard dans tes révisions !
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => startWordChallenge(selectedWord, wordSource)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#F5C542]/35 bg-[#12163D] text-xs sm:text-sm font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Réessayer ce mot</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = pickRandomDictationWord(
                        wordsAvailability,
                        state.failedReviewWords,
                        selectedWord.id
                      );
                      if (next) startWordChallenge(next, 'choice');
                    }}
                    className="min-h-[44px] flex-1 px-5 py-2 rounded-xl gold-cta text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Mot au hasard</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
