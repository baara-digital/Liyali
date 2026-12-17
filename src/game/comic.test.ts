import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySellerChoice,
  applyStrangerChoice,
  canAdvanceCurrentPage,
  CHAPTER_1_PAGES,
  CHAPTER_1_PANELS,
  createInitialComicState,
  revealNextPanel,
} from './comic';

test('Chapter 1 has 3 pages totaling 9 panels and seller greets first with Bonjour (le matin)', () => {
  const allPanels = CHAPTER_1_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_1_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_1_PANELS.p2.bubble, undefined);
  assert.match(CHAPTER_1_PANELS.p2.narration ?? '', /turban bleu/);
  assert.equal(CHAPTER_1_PANELS.p3.bubble?.speaker, 'seller');
  assert.equal(CHAPTER_1_PANELS.p3.bubble?.french, 'Bonjour (le matin)');
});

test('Page 1 reveals panels 1..3 sequentially then allows page 2', () => {
  let st = createInitialComicState();
  assert.equal(st.revealedCountByPage[0], 1);

  st = revealNextPanel(st);
  assert.equal(st.revealedCountByPage[0], 2);

  st = revealNextPanel(st);
  assert.equal(st.revealedCountByPage[0], 3);

  const check = canAdvanceCurrentPage(st);
  assert.equal(check.canRevealNextPanel, false);
  assert.equal(check.canGoNextPage, true);
});

test('Choice panel p4 blocks advancing past p5 until A is chosen', () => {
  let st = createInitialComicState();
  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };

  // On p4 without a choice yet -> blocked
  assert.equal(canAdvanceCurrentPage(st).blockedByChoicePanel, 'p4');

  // Choose wrong B -> reveals p5 reaction, still blocks advancing to p6
  st = applySellerChoice(st, 'B');
  assert.equal(st.revealedCountByPage[1], 2);
  assert.equal(canAdvanceCurrentPage(st).canRevealNextPanel, false);
  assert.equal(canAdvanceCurrentPage(st).blockedByChoicePanel, 'p4');

  // Choose right A -> now can reveal p6
  st = applySellerChoice(st, 'A');
  assert.equal(canAdvanceCurrentPage(st).canRevealNextPanel, true);
  st = revealNextPanel(st);
  assert.equal(st.revealedCountByPage[1], 3);
});

test('Stranger choice A awards +5 coins once and unlocks finale panel p9', () => {
  let st = createInitialComicState();
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };

  const wrong = applyStrangerChoice(st, 'B');
  assert.equal(wrong.awardCoins, 0);
  assert.equal(canAdvanceCurrentPage(wrong.nextState).canRevealNextPanel, false);

  const right = applyStrangerChoice(wrong.nextState, 'A');
  assert.equal(right.awardCoins, 5);

  // Second time does not double-award
  const repeat = applyStrangerChoice(right.nextState, 'A');
  assert.equal(repeat.awardCoins, 0);

  const finalState = revealNextPanel(right.nextState);
  assert.equal(finalState.revealedCountByPage[2], 3);
  assert.equal(finalState.chapterCompleted, true);
});
