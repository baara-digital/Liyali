import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addEnergy,
  applyQuizCompletion,
  computeRank,
  createInitialPlayerState,
  createQuizSession,
  getMasteredItemIds,
  purchaseShopItem,
  recordCorrectItemAnswers,
  spendEnergy,
  stepQuizSession,
  toggleEquipShopItem,
  updateHeroAvatar,
  updateHeroProfile,
  usePower,
} from './engine';
import { ALADIN_QUIZ, AVATARS, getAvatarMeta, PROLOGUE_QUIZ } from '../data/content';

test('mastery requires 2 correct answers per item', () => {
  let state = createInitialPlayerState();
  state = recordCorrectItemAnswers(state, ['letter_alif', 'letter_ba']);
  assert.deepEqual(getMasteredItemIds(state.masteryCounts), []);

  state = recordCorrectItemAnswers(state, ['letter_alif']);
  assert.deepEqual(getMasteredItemIds(state.masteryCounts), ['letter_alif']);
});

test('quiz queue moves incorrect answers later and finishes only when all are answered right', () => {
  let session = createQuizSession(ALADIN_QUIZ);
  assert.equal(session.queue.length, 3);
  const firstId = session.queue[0].id;

  // Miss first question
  session = stepQuizSession(session, false);
  assert.equal(session.finished, false);
  assert.equal(session.mistakesCount, 1);
  assert.equal(session.queue.length, 3);
  assert.notEqual(session.queue[0].id, firstId);
  assert.ok(session.queue.some((q) => q.id === firstId));

  // Answer all remaining questions correctly
  session = stepQuizSession(session, true);
  session = stepQuizSession(session, true);
  assert.equal(session.finished, false);
  assert.equal(session.queue[0].id, firstId);

  session = stepQuizSession(session, true);
  assert.equal(session.finished, true);
});

test('quiz skipWithoutReward advances past trace question without re-queueing', () => {
  let session = createQuizSession(PROLOGUE_QUIZ);
  // Advance to trace question (index 3)
  session = stepQuizSession(session, true);
  session = stepQuizSession(session, true);
  session = stepQuizSession(session, true);
  assert.equal(session.queue[0].type, 'trace');

  session = stepQuizSession(session, false, { skipWithoutReward: true });
  assert.equal(session.queue.length, 2);
  assert.notEqual(session.queue[0].type, 'trace');
});

test('quiz completion rewards 10 coins, +3 energy capped at 5, and unlocks/recharges powers', () => {
  const state = createInitialPlayerState({ energy: 1, coins: 0 });
  const res1 = applyQuizCompletion(state, 'prologue_quiz');
  assert.equal(res1.coinsAwarded, 10);
  assert.equal(res1.nextState.coins, 10);
  assert.equal(res1.nextState.energy, 4);
  assert.equal(res1.unlockedPower, 'eye');
  assert.equal(res1.nextState.powers.eye.unlocked, true);
  assert.equal(res1.nextState.powers.eye.uses, 3);

  // Use a power, then pass Aladin quiz -> recharges eye to 3 and unlocks tongue with 3
  const used = usePower(res1.nextState, 'eye');
  assert.equal(used.ok, true);
  assert.equal(used.nextState.powers.eye.uses, 2);

  const res2 = applyQuizCompletion(used.nextState, 'aladin_1_quiz');
  assert.equal(res2.coinsAwarded, 10);
  assert.equal(res2.nextState.energy, 5); // 4 + 3 capped at 5
  assert.equal(res2.unlockedPower, 'tongue');
  assert.equal(res2.nextState.powers.eye.uses, 3);
  assert.equal(res2.nextState.powers.tongue.uses, 3);
});

test('energy spending blocks at 0 and ad watch grants +2 capped at 5', () => {
  let state = createInitialPlayerState({ energy: 1 });
  const s1 = spendEnergy(state, 1);
  assert.equal(s1.ok, true);
  assert.equal(s1.nextState.energy, 0);

  const s2 = spendEnergy(s1.nextState, 1);
  assert.equal(s2.ok, false);

  state = addEnergy(s2.nextState, 2);
  assert.equal(state.energy, 2);

  state = addEnergy(state, 10);
  assert.equal(state.energy, 5);
});

test('ranks progress from Voyageur to Sultan by percentage and never drop when spending coins', () => {
  let state = createInitialPlayerState({ coins: 100 });
  assert.equal(computeRank(state).rank, 'Voyageur');
  assert.equal(computeRank(state).currentScore, 0);

  // 3 of 14 available goals mastered => 21% >= 20% -> Apprenti magicien
  state = recordCorrectItemAnswers(state, [
    'letter_alif', 'letter_alif',
    'letter_ba', 'letter_ba',
    'letter_ta', 'letter_ta',
  ]);
  assert.equal(computeRank(state).rank, 'Apprenti magicien');
  assert.ok(computeRank(state).currentScore >= 20);

  // 7 of 14 (6 items + 1 chapter) => 50% >= 45% -> Marchand
  state = recordCorrectItemAnswers(state, [
    'letter_tha', 'letter_tha',
    'letter_noun', 'letter_noun',
    'word_ibn', 'word_ibn',
  ]);
  state = { ...state, completedChapters: ['aladin_1'] };
  assert.equal(computeRank(state).rank, 'Marchand');

  // Spending coins in shop does not affect rank
  const afterBuy = purchaseShopItem(state, 'shop_lamp', 10).nextState;
  assert.equal(afterBuy.coins, 90);
  assert.equal(computeRank(afterBuy).rank, 'Marchand');
  assert.equal(computeRank(afterBuy).currentScore, computeRank(state).currentScore);

  // 10 of 14 => 71% >= 70% -> Vizir
  state = recordCorrectItemAnswers(afterBuy, [
    'word_bint', 'word_bint',
    'word_nabat', 'word_nabat',
    'phrase_marhaba', 'phrase_marhaba',
  ]);
  assert.equal(computeRank(state).rank, 'Vizir');

  // 14 of 14 => 100% -> Sultan
  state = recordCorrectItemAnswers(state, [
    'phrase_salam', 'phrase_salam',
    'phrase_sabah', 'phrase_sabah',
    'phrase_chokran', 'phrase_chokran',
    'phrase_naam_la', 'phrase_naam_la',
  ]);
  assert.equal(computeRank(state).currentScore, 100);
  assert.equal(computeRank(state).rank, 'Sultan');
});

test('shop purchase deducts coins, prevents duplicates, and toggles equip', () => {
  let state = createInitialPlayerState({ coins: 12 });
  const fail = purchaseShopItem(state, 'shop_carpet', 15);
  assert.equal(fail.ok, false);

  const ok = purchaseShopItem(state, 'shop_lamp', 10);
  assert.equal(ok.ok, true);
  assert.equal(ok.nextState.coins, 2);
  assert.deepEqual(ok.nextState.ownedShopItems, ['shop_lamp']);
  assert.deepEqual(ok.nextState.equippedShopItems, ['shop_lamp']);

  const toggled = toggleEquipShopItem(ok.nextState, 'shop_lamp');
  assert.deepEqual(toggled.equippedShopItems, []);
});

test('prologue quiz has 6 questions including trace question', () => {
  assert.equal(PROLOGUE_QUIZ.length, 6);
  assert.ok(PROLOGUE_QUIZ.some((q) => q.type === 'trace' && q.traceChar === 'ب'));
});

test('all 16 avatars map 1:1 to sprite indices 0..15 and updateHeroAvatar switches cleanly', () => {
  assert.equal(AVATARS.length, 16);
  const indices = AVATARS.map((a) => a.spriteIndex).sort((a, b) => a - b);
  assert.deepEqual(
    indices,
    Array.from({ length: 16 }, (_, i) => i)
  );
  // Legacy IDs remain valid
  for (const legacyId of ['layla', 'karim', 'nour', 'tariq', 'samira', 'faris']) {
    const meta = getAvatarMeta(legacyId);
    assert.equal(meta.id, legacyId);
  }
  const initial = createInitialPlayerState();
  const updated = updateHeroAvatar(initial, 'avatar_11');
  assert.equal(updated.hero.avatarId, 'avatar_11');
  assert.equal(updated.coins, initial.coins);

  const profileUpdated = updateHeroProfile(updated, {
    avatarId: 'avatar_14',
    name: '   Leïla du Désert   ',
  });
  assert.equal(profileUpdated.hero.avatarId, 'avatar_14');
  assert.equal(profileUpdated.hero.name, 'Leïla du Désert');

  const emptyNamePreserved = updateHeroProfile(profileUpdated, { name: '   ' });
  assert.equal(emptyNamePreserved.hero.name, 'Leïla du Désert');
});
