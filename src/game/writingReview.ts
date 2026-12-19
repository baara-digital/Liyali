import { LEARNING_ITEMS } from '../data/content';
import { MASTERY_THRESHOLD } from './engine';

export type ReviewModelStyle = 'normal' | 'faint' | 'hidden';

export interface DictationWordDef {
  id: string;
  arabic: string;
  arabicVocalized: string;
  speechText: string;
  transliteration: string;
  frenchMeaning: string;
  masteryItemId?: string;
}

export interface DictationWordAvailability extends DictationWordDef {
  letters: string[];
  missingLetters: string[];
  unlocked: boolean;
  lockMessage: string | null;
}

const HARAKAT_REGEX = /[\u064B-\u065F\u0670\u0640\s]/g;

export function normalizeArabicBaseLetter(ch: string): string {
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  return ch;
}

export function decomposeArabicWordLetters(arabicText: string): string[] {
  const cleaned = arabicText.replace(HARAKAT_REGEX, '');
  return Array.from(cleaned).map(normalizeArabicBaseLetter);
}

export function getLearnedAlphabetLetters(): string[] {
  return LEARNING_ITEMS.filter((item) => item.kind === 'letter').map((item) =>
    normalizeArabicBaseLetter(item.arabic)
  );
}

export const DICTATION_WORDS: DictationWordDef[] = [
  {
    id: 'word_ibn',
    arabic: 'ابن',
    arabicVocalized: 'اِبْن',
    speechText: 'اِبْنٌ',
    transliteration: 'ibn',
    frenchMeaning: 'Fils',
    masteryItemId: 'word_ibn',
  },
  {
    id: 'word_bint',
    arabic: 'بنت',
    arabicVocalized: 'بِنْت',
    speechText: 'بِنْتٌ',
    transliteration: 'bint',
    frenchMeaning: 'Fille',
    masteryItemId: 'word_bint',
  },
  {
    id: 'word_nabat',
    arabic: 'نبات',
    arabicVocalized: 'نَبَات',
    speechText: 'نَبَاتٌ',
    transliteration: 'nabât',
    frenchMeaning: 'Plante',
    masteryItemId: 'word_nabat',
  },
  {
    id: 'word_chokran',
    arabic: 'شكرا',
    arabicVocalized: 'شُكْرًا',
    speechText: 'شُكْرًا',
    transliteration: 'chokran',
    frenchMeaning: 'Merci',
    masteryItemId: 'phrase_chokran',
  },
  {
    id: 'word_marhaba',
    arabic: 'مرحبا',
    arabicVocalized: 'مَرْحَبًا',
    speechText: 'مَرْحَبًا',
    transliteration: 'marhaba',
    frenchMeaning: 'Bonjour, salut',
    masteryItemId: 'phrase_marhaba',
  },
  {
    id: 'word_naam',
    arabic: 'نعم',
    arabicVocalized: 'نَعَمْ',
    speechText: 'نَعَمْ',
    transliteration: "na'am",
    frenchMeaning: 'Oui',
    masteryItemId: 'phrase_naam_la',
  },
  {
    id: 'word_la',
    arabic: 'لا',
    arabicVocalized: 'لَا',
    speechText: 'لَا',
    transliteration: 'lâ',
    frenchMeaning: 'Non',
    masteryItemId: 'phrase_naam_la',
  },
];

export function getDictationWordsWithAvailability(
  learnedLetters: string[] = getLearnedAlphabetLetters()
): DictationWordAvailability[] {
  const learnedSet = new Set(learnedLetters.map(normalizeArabicBaseLetter));

  return DICTATION_WORDS.map((word) => {
    const letters = decomposeArabicWordLetters(word.arabicVocalized);
    const missingLetters: string[] = [];
    for (const ch of letters) {
      if (!learnedSet.has(ch) && !missingLetters.includes(ch)) {
        missingLetters.push(ch);
      }
    }
    const unlocked = missingLetters.length === 0;
    return {
      ...word,
      letters,
      missingLetters,
      unlocked,
      lockMessage: unlocked
        ? null
        : `Apprends d'abord les lettres : ${missingLetters.join('، ')}`,
    };
  });
}

export interface WritingLetterOption {
  id: string;
  key: string;
  arabic: string;
  tracingChar: string;
  speechText: string;
  transliteration: string;
  shortVowelsHint: string;
  description: string;
  stepNumber: 1 | 2 | 3 | 4 | 5;
  unlocked: boolean;
}

export function getTraceableLetters() {
  return LEARNING_ITEMS.filter((item) => item.traceable);
}

/**
 * Returns all 28 Arabic letters ordered by the 5 desert steps, marking each
 * letter as unlocked if its step (or an earlier step) is active/completed.
 * Step 1 (Oasis) is always unlocked from the start.
 */
export function buildWritingLettersForSteps(
  letters: Array<{
    key: string;
    stepNumber: 1 | 2 | 3 | 4 | 5;
    arabic: string;
    displayArabic?: string;
    speechName: string;
    name: string;
    sound: string;
    description: string;
    masteryItemId?: string;
  }>,
  unlockedStepNumbers: number[]
): WritingLetterOption[] {
  const unlockedSet = new Set<number>([1, ...unlockedStepNumbers]);
  return letters.map((l) => ({
    id: l.masteryItemId ?? `letter_${l.key}`,
    key: l.key,
    arabic: l.displayArabic ?? l.arabic,
    tracingChar: l.arabic,
    speechText: l.speechName,
    transliteration: l.name,
    shortVowelsHint: `son « ${l.sound} »`,
    description: l.description,
    stepNumber: l.stepNumber,
    unlocked: unlockedSet.has(l.stepNumber),
  }));
}

export function areAllTraceableLettersMastered(
  masteryCounts: Record<string, number>
): boolean {
  const traceable = getTraceableLetters();
  if (traceable.length === 0) return false;
  return traceable.every((l) => (masteryCounts[l.id] ?? 0) >= MASTERY_THRESHOLD);
}

export function getRoundModelStyle(round: number): ReviewModelStyle {
  if (round <= 1) return 'normal';
  if (round === 2) return 'faint';
  return 'hidden';
}

export function shuffleWithRng<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds a randomized letter review queue where letters with more past errors
 * appear more often while avoiding back-to-back repeats when possible.
 */
export function buildWeightedReviewQueue(
  letterIds: string[],
  errorsByLetter: Record<string, number>,
  rng: () => number = Math.random
): string[] {
  if (letterIds.length === 0) return [];
  const pool: string[] = [];
  for (const id of letterIds) {
    pool.push(id);
    const errs = errorsByLetter[id] ?? 0;
    if (errs >= 1) pool.push(id);
    if (errs >= 3) pool.push(id);
  }

  const shuffled = shuffleWithRng(pool, rng);
  // Avoid consecutive identical letters where possible
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i] === shuffled[i - 1]) {
      const swapIdx = shuffled.findIndex(
        (cand, idx) => idx > i && cand !== shuffled[i - 1]
      );
      if (swapIdx !== -1) {
        const tmp = shuffled[i];
        shuffled[i] = shuffled[swapIdx];
        shuffled[swapIdx] = tmp;
      }
    }
  }
  return shuffled;
}

export function pickRandomDictationWord(
  words: DictationWordAvailability[],
  failedWordIds: string[],
  excludeWordId?: string,
  rng: () => number = Math.random
): DictationWordAvailability | null {
  const unlocked = words.filter((w) => w.unlocked);
  if (unlocked.length === 0) return null;

  const failedPool = unlocked.filter((w) => failedWordIds.includes(w.id));
  const basePool = failedPool.length > 0 ? failedPool : unlocked;
  const filtered =
    excludeWordId && basePool.length > 1
      ? basePool.filter((w) => w.id !== excludeWordId)
      : basePool;

  const idx = Math.floor(rng() * filtered.length);
  return filtered[idx] ?? filtered[0];
}

export function getIsolatedLetterLabel(arabicChar: string): string {
  const normalized = normalizeArabicBaseLetter(arabicChar);
  const found = LEARNING_ITEMS.find(
    (item) => item.kind === 'letter' && normalizeArabicBaseLetter(item.arabic) === normalized
  );
  return found ? `${found.transliteration} (${found.arabic})` : arabicChar;
}
