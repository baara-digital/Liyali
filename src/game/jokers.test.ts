import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialPlayerState, purchaseShopItem } from './engine';
import {
  consumeJoker,
  getAllJokerStatuses,
  getEliminatedOptionIds,
  getFirstLetterHint,
  getJokerStatus,
} from './jokers';

test('all 4 jokers start locked for a brand-new player', () => {
  const state = createInitialPlayerState();
  const statuses = getAllJokerStatuses(state);
  assert.equal(statuses.length, 4);
  for (const s of statuses) {
    assert.equal(s.unlocked, false);
    assert.equal(s.uses, 0);
  }
});

test('buying Bazar items unlocks their corresponding joker powers with 3 charges', () => {
  let state = createInitialPlayerState({ coins: 50 });
  state = purchaseShopItem(state, 'shop_astrolabe', 12).nextState;
  state = purchaseShopItem(state, 'shop_lamp', 10).nextState;
  state = purchaseShopItem(state, 'shop_turban', 8).nextState;

  assert.equal(getJokerStatus(state, 'reading').unlocked, true);
  assert.equal(getJokerStatus(state, 'reading').uses, 3);
  assert.equal(getJokerStatus(state, 'fifty_fifty').unlocked, true);
  assert.equal(getJokerStatus(state, 'fifty_fifty').uses, 3);
  assert.equal(getJokerStatus(state, 'shield').unlocked, true);
  assert.equal(getJokerStatus(state, 'shield').uses, 3);
  assert.equal(getJokerStatus(state, 'translation').unlocked, false);

  const afterLamp = consumeJoker(state, 'fifty_fifty');
  assert.equal(afterLamp.ok, true);
  assert.equal(getJokerStatus(afterLamp.nextState, 'fifty_fifty').uses, 2);

  const afterShield = consumeJoker(afterLamp.nextState, 'shield');
  assert.equal(afterShield.ok, true);
  assert.equal(getJokerStatus(afterShield.nextState, 'shield').uses, 2);
});

test('getEliminatedOptionIds leaves correct answer plus at least one wrong option', () => {
  const opts4 = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const elim4 = getEliminatedOptionIds(opts4, 'c', 2);
  assert.equal(elim4.length, 2);
  assert.equal(elim4.includes('c'), false);

  const opts2 = [{ id: 'x' }, { id: 'y' }];
  assert.deepEqual(getEliminatedOptionIds(opts2, 'x', 2), []);

  assert.equal(getFirstLetterHint('مَرْحَبًا'), 'م');
  assert.equal(getFirstLetterHint('  Bonjour '), 'B');
});
