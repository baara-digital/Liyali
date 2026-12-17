import test from 'node:test';
import assert from 'node:assert/strict';
import { getAppBodyState, shouldShowCaveEntranceOnBoot } from './caveGate';

test('cave entrance shows on normal boot and skips when autostart=1', () => {
  assert.equal(shouldShowCaveEntranceOnBoot(''), true);
  assert.equal(shouldShowCaveEntranceOnBoot('?chapter=1'), true);
  assert.equal(shouldShowCaveEntranceOnBoot('?autostart=1'), false);
  assert.equal(shouldShowCaveEntranceOnBoot('?tab=heros&autostart=1'), false);
});

test('document body state stays title until cave opened and onboarding completed', () => {
  assert.equal(getAppBodyState({ showCaveEntrance: true, hasOnboarded: false }), 'title');
  assert.equal(getAppBodyState({ showCaveEntrance: true, hasOnboarded: true }), 'title');
  assert.equal(getAppBodyState({ showCaveEntrance: false, hasOnboarded: false }), 'title');
  assert.equal(getAppBodyState({ showCaveEntrance: false, hasOnboarded: true }), 'playing');
});
