import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addEnergy,
  ALL_ALPHABET_STAGE_IDS,
  applyQuizCompletion,
  AVAILABLE_CHAPTER_IDS,
  completePathStage,
  computeRank,
  createInitialPlayerState,
  createQuizSession,
  getMasteredItemIds,
  getShopItemCharges,
  purchaseShopItem,
  rechargeShopItem,
  recordCorrectItemAnswers,
  resetPlayerProgress,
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

test('new player starts cleanly at 0 coins, 0%, Voyageur, nothing owned or completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(fresh.coins, 0);
  assert.deepEqual(fresh.completedPathStages, []);
  assert.deepEqual(fresh.completedChapters, []);
  assert.deepEqual(fresh.ownedShopItems, []);
  assert.deepEqual(fresh.equippedShopItems, []);
  assert.equal(computeRank(fresh).rank, 'Voyageur');
  assert.equal(computeRank(fresh).currentScore, 0);
});

test('ranks progress from Voyageur to Sultan across all 5 alphabet steps (25 stages) and 7 chapters', () => {
  assert.equal(ALL_ALPHABET_STAGE_IDS.length, 25);
  assert.equal(AVAILABLE_CHAPTER_IDS.length, 7);

  let state = createInitialPlayerState({ coins: 100 });
  assert.equal(computeRank(state).rank, 'Voyageur');
  assert.equal(computeRank(state).currentScore, 0);

  // 7 of 32 (5 stages + 2 chapters) => 22% >= 20% -> Apprenti magicien
  state = {
    ...state,
    completedPathStages: ALL_ALPHABET_STAGE_IDS.slice(0, 5),
    completedChapters: ['aladin_1', 'aladin_2'],
  };
  assert.equal(computeRank(state).rank, 'Apprenti magicien');
  assert.ok(computeRank(state).currentScore >= 20);

  // 15 of 32 (12 stages + 3 chapters) => 47% >= 45% -> Marchand
  state = {
    ...state,
    completedPathStages: ALL_ALPHABET_STAGE_IDS.slice(0, 12),
    completedChapters: ['aladin_1', 'aladin_2', 'aladin_3'],
  };
  assert.equal(computeRank(state).rank, 'Marchand');

  // Spending coins in shop does not affect rank
  const afterBuy = purchaseShopItem(state, 'shop_lamp', 10).nextState;
  assert.equal(afterBuy.coins, 90);
  assert.equal(computeRank(afterBuy).rank, 'Marchand');
  assert.equal(computeRank(afterBuy).currentScore, computeRank(state).currentScore);

  // 23 of 32 (18 stages + 5 chapters) => 72% >= 70% -> Vizir
  state = {
    ...afterBuy,
    completedPathStages: ALL_ALPHABET_STAGE_IDS.slice(0, 18),
    completedChapters: ['aladin_1', 'aladin_2', 'aladin_3', 'aladin_4', 'aladin_5'],
  };
  assert.equal(computeRank(state).rank, 'Vizir');

  // 32 of 32 (all 25 stages + all 7 chapters) => 100% -> Sultan
  state = {
    ...state,
    completedPathStages: [...ALL_ALPHABET_STAGE_IDS],
    completedChapters: [...AVAILABLE_CHAPTER_IDS],
  };
  assert.equal(computeRank(state).currentScore, 100);
  assert.equal(computeRank(state).rank, 'Sultan');
});

test('completePathStage restores +1 energy capped at maxEnergy', () => {
  const low = createInitialPlayerState({ energy: 0 });
  const after = completePathStage(low, 'alpha_1_1', ['letter_alif']);
  assert.equal(after.energy, 1);

  const full = createInitialPlayerState({ energy: 5 });
  assert.equal(completePathStage(full, 'alpha_1_2', []).energy, 5);
});

test('shop purchase deducts coins, seeds 3 joker charges, supports recharge, and reset returns 0%', () => {
  let state = createInitialPlayerState({ coins: 12 });
  const fail = purchaseShopItem(state, 'shop_carpet', 15);
  assert.equal(fail.ok, false);

  const ok = purchaseShopItem(state, 'shop_lamp', 10);
  assert.equal(ok.ok, true);
  assert.equal(ok.nextState.coins, 2);
  assert.deepEqual(ok.nextState.ownedShopItems, ['shop_lamp']);
  assert.deepEqual(ok.nextState.equippedShopItems, ['shop_lamp']);
  assert.equal(getShopItemCharges(ok.nextState, 'shop_lamp'), 3);

  const depleted = {
    ...ok.nextState,
    coins: 6,
    shopPowerCharges: { shop_lamp: 0 },
  };
  const recharged = rechargeShopItem(depleted, 'shop_lamp', 5);
  assert.equal(recharged.ok, true);
  assert.equal(recharged.nextState.coins, 1);
  assert.equal(getShopItemCharges(recharged.nextState, 'shop_lamp'), 3);

  const toggled = toggleEquipShopItem(ok.nextState, 'shop_lamp');
  assert.deepEqual(toggled.equippedShopItems, []);

  const reset = resetPlayerProgress();
  assert.equal(reset.coins, 0);
  assert.equal(reset.hasOnboarded, true);
  assert.deepEqual(reset.ownedShopItems, []);
  assert.deepEqual(reset.completedPathStages, []);
  assert.deepEqual(reset.completedChapters, []);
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
