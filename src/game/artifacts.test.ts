import test from 'node:test';
import assert from 'node:assert/strict';
import { getWonderChestArtifacts } from './artifacts';
import { ALL_ALPHABET_STAGE_IDS, createInitialPlayerState } from './engine';

test('wonder chest includes all 11 artifacts and starts strictly at 0/11 unlocked', () => {
  const initial = createInitialPlayerState();
  const items = getWonderChestArtifacts(initial);
  assert.equal(items.length, 11);

  const unlocked = items.filter((i) => i.unlocked);
  assert.equal(unlocked.length, 0);

  // Locked items have clear unlock instructions
  const lockedVoyageur = items.find((i) => i.id === 'rank_voyageur');
  assert.equal(lockedVoyageur?.unlocked, false);

  const lockedLamp = items.find((i) => i.id === 'shop_lamp');
  assert.equal(lockedLamp?.unlocked, false);
  assert.match(lockedLamp?.unlockHint ?? '', /boutique du bazar/i);

  const lockedTongue = items.find((i) => i.id === 'power_tongue');
  assert.equal(lockedTongue?.unlocked, false);
  assert.match(lockedTongue?.unlockHint ?? '', /Chapitre 1/i);
});

test('wonder chest unlocks shop items, powers, and rank medallions as player progresses', () => {
  const state = createInitialPlayerState({
    ownedShopItems: ['shop_lamp', 'shop_carpet'],
    powers: {
      eye: { unlocked: true, uses: 3, maxUses: 3 },
      tongue: { unlocked: true, uses: 3, maxUses: 3 },
    },
    // 15 stages + 2 chapters = 17/32 = 53% -> Marchand (>= 45%)
    completedPathStages: ALL_ALPHABET_STAGE_IDS.slice(0, 15),
    completedChapters: ['aladin_1', 'aladin_2'],
  });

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
