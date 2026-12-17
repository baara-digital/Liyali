import test from 'node:test';
import assert from 'node:assert/strict';
import {
  awardDailyReviewCoins,
  createInitialPlayerState,
  MAX_DAILY_REVIEW_COINS,
  recordFailedReviewWord,
  clearFailedReviewWord,
} from './engine';
import {
  areAllTraceableLettersMastered,
  buildWeightedReviewQueue,
  decomposeArabicWordLetters,
  getDictationWordsWithAvailability,
  getRoundModelStyle,
  pickRandomDictationWord,
} from './writingReview';

test('all 5 prologue letters mastered triggers automatic review round 2 (faint) then round 3+ (hidden)', () => {
  const notDone = { letter_alif: 2, letter_ba: 1, letter_ta: 2, letter_tha: 2, letter_noun: 2 };
  assert.equal(areAllTraceableLettersMastered(notDone), false);

  const done = { letter_alif: 2, letter_ba: 2, letter_ta: 2, letter_tha: 2, letter_noun: 2 };
  assert.equal(areAllTraceableLettersMastered(done), true);

  assert.equal(getRoundModelStyle(1), 'normal');
  assert.equal(getRoundModelStyle(2), 'faint');
  assert.equal(getRoundModelStyle(3), 'hidden');
  assert.equal(getRoundModelStyle(5), 'hidden');
});

test('weighted review queue repeats missed letters more often', () => {
  const letters = ['letter_alif', 'letter_ba', 'letter_ta', 'letter_tha', 'letter_noun'];
  const errors = { letter_ba: 3, letter_tha: 1 };
  let seed = 0.25;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const queue = buildWeightedReviewQueue(letters, errors, rng);
  const count = (id: string) => queue.filter((x) => x === id).length;

  assert.equal(count('letter_alif'), 1);
  assert.equal(count('letter_tha'), 2);
  assert.equal(count('letter_ba'), 3);
});

test('daily review coins award 1 per success capped at 20 per day and reset next day', () => {
  let state = createInitialPlayerState({ coins: 5 });
  for (let i = 0; i < 25; i++) {
    const res = awardDailyReviewCoins(state, 1, '2026-12-15');
    state = res.nextState;
    if (i < MAX_DAILY_REVIEW_COINS) {
      assert.equal(res.awarded, 1);
    } else {
      assert.equal(res.awarded, 0);
    }
  }
  assert.equal(state.coins, 25);
  assert.equal(state.dailyReviewCoins.earned, 20);

  // New day resets daily limit
  const nextDay = awardDailyReviewCoins(state, 1, '2026-12-16');
  assert.equal(nextDay.awarded, 1);
  assert.equal(nextDay.dailyEarned, 1);
  assert.equal(nextDay.nextState.coins, 26);
});

test('dictation words unlock only ibn, bint, nabat today and lock words with unlearned letters', () => {
  const words = getDictationWordsWithAvailability();
  const unlockedIds = words.filter((w) => w.unlocked).map((w) => w.id);
  assert.deepEqual(unlockedIds, ['word_ibn', 'word_bint', 'word_nabat']);

  assert.deepEqual(decomposeArabicWordLetters('اِبْن'), ['ا', 'ب', 'ن']);
  assert.deepEqual(decomposeArabicWordLetters('بِنْت'), ['ب', 'ن', 'ت']);
  assert.deepEqual(decomposeArabicWordLetters('نَبَات'), ['ن', 'ب', 'ا', 'ت']);

  const chokran = words.find((w) => w.id === 'word_chokran')!;
  assert.equal(chokran.unlocked, false);
  assert.equal(chokran.lockMessage, "Apprends d'abord les lettres : ش، ك، ر");
});

test('failed dictation words are prioritized for later review and cleared on success', () => {
  let state = createInitialPlayerState();
  state = recordFailedReviewWord(state, 'word_bint');
  assert.deepEqual(state.failedReviewWords, ['word_bint']);

  const words = getDictationWordsWithAvailability();
  const picked = pickRandomDictationWord(words, state.failedReviewWords, undefined, () => 0.9);
  assert.equal(picked?.id, 'word_bint');

  state = clearFailedReviewWord(state, 'word_bint');
  assert.deepEqual(state.failedReviewWords, []);
});
