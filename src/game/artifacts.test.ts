import test from 'node:test';
import assert from 'node:assert/strict';
import { getWonderChestArtifacts } from './artifacts';
import { createInitialPlayerState, recordCorrectItemAnswers } from './engine';

test('wonder chest includes all 11 artifacts (4 bazar, 2 powers, 5 rank medallions)', () => {
  const initial = createInitialPlayerState();
  const items = getWonderChestArtifacts(initial);
  assert.equal(items.length, 11);

  // Only Voyageur rank medallion is unlocked at 0%
  const unlocked = items.filter((i) => i.unlocked);
  assert.deepEqual(
    unlocked.map((i) => i.id),
    ['rank_voyageur']
  );

  // Locked items have clear unlock instructions
  const lockedLamp = items.find((i) => i.id === 'shop_lamp');
  assert.equal(lockedLamp?.unlocked, false);
  assert.match(lockedLamp?.unlockHint ?? '', /boutique du bazar/i);

  const lockedTongue = items.find((i) => i.id === 'power_tongue');
  assert.equal(lockedTongue?.unlocked, false);
  assert.match(lockedTongue?.unlockHint ?? '', /Chapitre 1/i);
});

test('wonder chest unlocks shop items, powers, and rank medallions as player progresses', () => {
  let state = createInitialPlayerState({
    ownedShopItems: ['shop_lamp', 'shop_carpet'],
    powers: {
      eye: { unlocked: true, uses: 3, maxUses: 3 },
      tongue: { unlocked: true, uses: 3, maxUses: 3 },
    },
    completedChapters: ['aladin_1'],
  });
  // Master 6 items + 1 chapter = 7/14 = 50% -> Marchand (>= 45%)
  state = recordCorrectItemAnswers(state, [
    'letter_alif',
    'letter_alif',
    'letter_ba',
    'letter_ba',
    'letter_ta',
    'letter_ta',
    'letter_tha',
    'letter_tha',
    'letter_noun',
    'letter_noun',
    'word_ibn',
    'word_ibn',
  ]);

  const items = getWonderChestArtifacts(state);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  assert.equal(byId.shop_lamp.unlocked, true);
  assert.equal(byId.shop_carpet.unlocked, true);
  assert.equal(byId.shop_turban.unlocked, false);
  assert.equal(byId.power_eye.unlocked, true);
  assert.equal(byId.power_tongue.unlocked, true);
  assert.equal(byId.rank_voyageur.unlocked, true);
  assert.equal(byId.rank_apprenti_magicien.unlocked, true);
  assert.equal(byId.rank_marchand.unlocked, true);
  assert.equal(byId.rank_vizir.unlocked, false);
  assert.equal(byId.rank_sultan.unlocked, false);
});
