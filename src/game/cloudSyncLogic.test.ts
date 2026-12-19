import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCloudProgressPayload,
  computeTotalStars,
  getCollectedArtifactIds,
  getProgressSummaryCounts,
  getProgressSyncFingerprint,
  mergePlayerStates,
} from './cloudSyncLogic.ts';
import { createInitialPlayerState } from './engine.ts';

test('buildCloudProgressPayload captures alphabet stages, chapters, artifacts, and stars cleanly', () => {
  const state = createInitialPlayerState({
    hasOnboarded: true,
    hero: { name: 'Yasmine', avatarId: 'layla', robeColorId: 'indigo' },
    coins: 75,
    completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_1'],
    completedChapters: ['aladin_1', 'aladin_3', 'aladin_5'],
    ownedShopItems: ['shop_lamp', 'shop_carpet'],
    powers: {
      eye: { unlocked: true, uses: 2, maxUses: 3 },
      tongue: { unlocked: false, uses: 0, maxUses: 3 },
    },
    masteryCounts: { l_alif: 2, l_ba: 1 },
  });

  const payload = buildCloudProgressPayload(state, 1700000000000);
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.updatedAt, 1700000000000);
  assert.equal(payload.coins, 75);
  assert.deepEqual(payload.completedPathStages, ['alpha_1_1', 'alpha_1_2']);
  assert.deepEqual(payload.completedChapters, ['aladin_1', 'aladin_3', 'aladin_5']);
  assert.deepEqual(getCollectedArtifactIds(state), [
    'artifact_lamp_ch3',
    'artifact_royal_seal_ch5',
    'power_eye',
    'shop_carpet',
    'shop_lamp',
  ]);
  // 2 stages + 3 chapters*2 + 5 artifacts = 13 stars
  assert.equal(payload.stars, 13);
  assert.equal(computeTotalStars(state), 13);

  const summary = getProgressSummaryCounts(state);
  assert.equal(summary.alphabetStagesDone, 2);
  assert.equal(summary.chaptersDone, 3);
  assert.equal(summary.artifactsCollected, 5);
  assert.equal(summary.stars, 13);
});

test('mergePlayerStates performs lossless union merge across two devices', () => {
  const local = createInitialPlayerState({
    hasOnboarded: true,
    hero: { name: 'Amine', avatarId: 'tariq', robeColorId: 'emerald' },
    coins: 30,
    energy: 2,
    completedPathStages: ['alpha_1_1', 'alpha_1_2'],
    insufficientHeartsStages: ['alpha_1_3'],
    completedChapters: ['aladin_1'],
    completedQuizzes: ['prologue_quiz'],
    tracedLetters: ['l_alif'],
    ownedShopItems: ['shop_lamp'],
    equippedShopItems: ['shop_lamp'],
    masteryCounts: { l_alif: 2, l_ba: 1 },
    powers: {
      eye: { unlocked: true, uses: 1, maxUses: 3 },
      tongue: { unlocked: false, uses: 0, maxUses: 3 },
    },
    dailyReviewCoins: { date: '2026-12-19', earned: 3 },
  });

  const remote = buildCloudProgressPayload(
    createInitialPlayerState({
      hasOnboarded: true,
      hero: { name: 'Voyageur', avatarId: 'layla', robeColorId: 'indigo' },
      coins: 55,
      energy: 5,
      completedPathStages: ['alpha_1_2', 'alpha_1_3', 'alpha_1_4'],
      completedChapters: ['aladin_2', 'aladin_3'],
      completedQuizzes: ['aladin_1_quiz'],
      tracedLetters: ['l_ba'],
      ownedShopItems: ['shop_carpet'],
      equippedShopItems: ['shop_carpet'],
      masteryCounts: { l_alif: 1, l_ba: 3, l_ta: 2 },
      powers: {
        eye: { unlocked: true, uses: 3, maxUses: 3 },
        tongue: { unlocked: true, uses: 2, maxUses: 3 },
      },
      dailyReviewCoins: { date: '2026-12-19', earned: 5 },
    }),
    1700000001000
  );

  const merged = mergePlayerStates(local, remote);

  assert.equal(merged.hero.name, 'Amine');
  assert.equal(merged.coins, 55);
  assert.equal(merged.energy, 5);
  assert.deepEqual(merged.completedPathStages, ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4']);
  // alpha_1_3 was completed remotely, so it leaves insufficientHeartsStages
  assert.deepEqual(merged.insufficientHeartsStages, []);
  assert.deepEqual(merged.completedChapters, ['aladin_1', 'aladin_2', 'aladin_3']);
  assert.deepEqual(merged.completedQuizzes, ['aladin_1_quiz', 'prologue_quiz']);
  assert.deepEqual(merged.tracedLetters, ['l_alif', 'l_ba']);
  assert.deepEqual(merged.ownedShopItems, ['shop_carpet', 'shop_lamp']);
  assert.deepEqual(merged.equippedShopItems, ['shop_carpet', 'shop_lamp']);
  assert.deepEqual(merged.masteryCounts, { l_alif: 2, l_ba: 3, l_ta: 2 });
  assert.equal(merged.powers.eye.unlocked, true);
  assert.equal(merged.powers.eye.uses, 3);
  assert.equal(merged.powers.tongue.unlocked, true);
  assert.equal(merged.powers.tongue.uses, 2);
  assert.deepEqual(merged.dailyReviewCoins, { date: '2026-12-19', earned: 5 });
});

test('mergePlayerStates adopts remote custom hero when local device is fresh', () => {
  const freshLocal = createInitialPlayerState({ hasOnboarded: false });
  const remote = buildCloudProgressPayload(
    createInitialPlayerState({
      hasOnboarded: true,
      hero: { name: 'Salma', avatarId: 'amira', robeColorId: 'gold' },
      completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5'],
      completedChapters: ['aladin_1', 'aladin_2'],
    })
  );

  const merged = mergePlayerStates(freshLocal, remote);
  assert.equal(merged.hasOnboarded, true);
  assert.equal(merged.hero.name, 'Salma');
  assert.equal(merged.hero.avatarId, 'amira');
  assert.equal(merged.completedPathStages.length, 5);
  assert.equal(merged.completedChapters.length, 2);
});

test('getProgressSyncFingerprint ignores timestamps so identical states do not trigger duplicate writes', () => {
  const s1 = createInitialPlayerState({ coins: 42, completedChapters: ['aladin_1'] });
  const s2 = createInitialPlayerState({ coins: 42, completedChapters: ['aladin_1'] });
  const s3 = createInitialPlayerState({ coins: 43, completedChapters: ['aladin_1'] });

  assert.equal(getProgressSyncFingerprint(s1), getProgressSyncFingerprint(s2));
  assert.notEqual(getProgressSyncFingerprint(s1), getProgressSyncFingerprint(s3));
});
