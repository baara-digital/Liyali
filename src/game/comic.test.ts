import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceChapterPrepQuiz,
  answerChapterPrepQuiz,
  applyChapter2MotherChoice,
  applyChapter2NameChoice,
  applyChapter3ExitChoice,
  applyChapter3WhereChoice,
  applyChapter4ExitChoice,
  applyChapter4FoodChoice,
  applyChapter5PalaceChoice,
  applyChapter5PrincessChoice,
  applyChapter6SorcererChoice,
  applyChapter6WhereChoice,
  applyChapter7LampOrderChoice,
  applyChapter7ReturnChoice,
  applySellerChoice,
  applyStrangerChoice,
  buildChapter2Panels,
  canAdvanceChapter2Page,
  canAdvanceChapter3Page,
  canAdvanceChapter4Page,
  canAdvanceChapter5Page,
  canAdvanceChapter6Page,
  canAdvanceChapter7Page,
  canAdvanceCurrentPage,
  CHAPTER_1_PAGES,
  CHAPTER_1_PANELS,
  CHAPTER_2_PAGES,
  CHAPTER_2_REWARD_COINS,
  CHAPTER_3_LAMP_REWARD,
  CHAPTER_3_PAGES,
  CHAPTER_3_PANELS,
  CHAPTER_3_REWARD_COINS,
  CHAPTER_4_PAGES,
  CHAPTER_4_PANELS,
  CHAPTER_4_REWARD_COINS,
  CHAPTER_5_PAGES,
  CHAPTER_5_PANELS,
  CHAPTER_5_REWARD_COINS,
  CHAPTER_5_ROYAL_SEAL_REWARD,
  CHAPTER_6_PAGES,
  CHAPTER_6_PANELS,
  CHAPTER_6_REWARD_COINS,
  CHAPTER_7_PAGES,
  CHAPTER_7_PANELS,
  CHAPTER_7_REWARD_COINS,
  CHAPTER_7_TROPHY_REWARD,
  CHAPTER_PREP_CONTENT,
  createChapterPrepQuizState,
  createInitialChapter2State,
  createInitialChapter3State,
  createInitialChapter4State,
  createInitialChapter5State,
  createInitialChapter6State,
  createInitialChapter7State,
  createInitialComicState,
  isChapter2Unlocked,
  isChapter3Unlocked,
  isChapter4Unlocked,
  isChapter5Unlocked,
  isChapter6Unlocked,
  isChapter7Unlocked,
  revealNextChapter2Panel,
  revealNextChapter3Panel,
  revealNextChapter4Panel,
  revealNextChapter5Panel,
  revealNextChapter6Panel,
  revealNextChapter7Panel,
  revealNextPanel,
} from './comic';
import { createInitialPlayerState } from './engine';

test('Chapter 1 and 2 prep screens define 3 essential keyword cards and 3 express quiz questions', () => {
  const c1 = CHAPTER_PREP_CONTENT.aladin_1;
  assert.deepEqual(
    c1.keywords.map((k) => k.arabic),
    ['السَّلَامُ عَلَيْكُمْ', 'تَمْر', 'شُكْرًا']
  );
  assert.equal(c1.quiz.length, 3);

  const c2 = CHAPTER_PREP_CONTENT.aladin_2;
  assert.deepEqual(
    c2.keywords.map((k) => k.arabic),
    ['اسْمِي', 'أَب', 'أُمّ']
  );
  assert.equal(c2.quiz.length, 3);
});

test('Express prep quiz requires answering all 3 questions correctly to unlock the story', () => {
  let q = createChapterPrepQuizState('aladin_1');
  assert.equal(q.completed, false);

  // Wrong answer stays on Q1 after retry
  q = answerChapterPrepQuiz('aladin_1', q, 'datte');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);
  assert.equal(q.completed, false);

  // Answer all 3 right
  q = answerChapterPrepQuiz('aladin_1', q, 'paix');
  assert.equal(q.lastCorrect, true);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_1', q, 'tamr');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_1', q, 'merci');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 1 uses short dialogues matching learned keywords (As-salâmou alaykoum, Tamr, Chokran)', () => {
  const allPanels = CHAPTER_1_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_1_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_1_PANELS.p2.bubble, undefined);
  assert.equal(CHAPTER_1_PANELS.p3.bubble?.speaker, 'seller');
  assert.equal(CHAPTER_1_PANELS.p3.bubble?.arabic, 'السَّلَامُ عَلَيْكُمْ!');
  assert.equal(CHAPTER_1_PANELS.p4.choices?.[0].arabic, 'وَعَلَيْكُمُ السَّلَامُ');
  assert.equal(CHAPTER_1_PANELS.p7.choices?.[0].arabic, 'نَعَمْ، شُكْرًا!');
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

test('Choice panel p4 stays on p4 and blocks advancing until A is chosen, then Suite reveals p5 and p6', () => {
  let st = createInitialComicState();
  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };

  assert.equal(canAdvanceCurrentPage(st).blockedByChoicePanel, 'p4');

  st = applySellerChoice(st, 'B');
  assert.equal(st.revealedCountByPage[1], 1);
  assert.equal(canAdvanceCurrentPage(st).canRevealNextPanel, false);
  assert.equal(canAdvanceCurrentPage(st).blockedByChoicePanel, 'p4');

  st = applySellerChoice(st, 'A');
  assert.equal(st.revealedCountByPage[1], 1);
  assert.equal(canAdvanceCurrentPage(st).canRevealNextPanel, true);
  st = revealNextPanel(st);
  assert.equal(st.revealedCountByPage[1], 2);
  st = revealNextPanel(st);
  assert.equal(st.revealedCountByPage[1], 3);
});

test('Chapter 1 p7 choice A awards +5 coins once, stays on p7 until Suite, and unlocks finale panel p9', () => {
  let st = createInitialComicState();
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };

  const wrong = applyStrangerChoice(st, 'B');
  assert.equal(wrong.awardCoins, 0);
  assert.equal(wrong.nextState.revealedCountByPage[2], 1);
  assert.equal(canAdvanceCurrentPage(wrong.nextState).canRevealNextPanel, false);

  const right = applyStrangerChoice(wrong.nextState, 'A');
  assert.equal(right.awardCoins, 5);
  assert.equal(right.nextState.revealedCountByPage[2], 1);
  assert.equal(canAdvanceCurrentPage(right.nextState).canRevealNextPanel, true);

  const repeat = applyStrangerChoice(right.nextState, 'A');
  assert.equal(repeat.awardCoins, 0);

  const revealedP8 = revealNextPanel(right.nextState);
  assert.equal(revealedP8.revealedCountByPage[2], 2);
  const finalState = revealNextPanel(revealedP8);
  assert.equal(finalState.revealedCountByPage[2], 3);
  assert.equal(finalState.chapterCompleted, true);
});

test('Chapter 2 unlocks automatically only once alphabet Step 1 (alpha_1) is completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter2Unlocked(fresh), false);

  const partial = createInitialPlayerState({
    completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4'],
  });
  assert.equal(isChapter2Unlocked(partial), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5'],
  });
  assert.equal(isChapter2Unlocked(unlocked), true);

  const unlockedViaLegacyQuiz = createInitialPlayerState({
    completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4'],
    completedQuizzes: ['prologue_quiz'],
  });
  assert.equal(isChapter2Unlocked(unlockedViaLegacyQuiz), true);
});

test('Chapter 2 uses short dialogues (مَا اسْمُكَ؟ / اسْمِي [Nom] / كَيْفَ أُمُّكَ؟ / أُمِّي بِخَيْرٍ)', () => {
  const allPanels = CHAPTER_2_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_2_PAGES.length, 3);
  assert.equal(allPanels.length, 9);

  const panels = buildChapter2Panels('Yasmine');
  assert.equal(panels.c2_p2.bubble?.arabic, 'مَا اسْمُكَ؟');
  assert.equal(panels.c2_p3.choices?.[0].arabic, 'اسْمِي Yasmine');
  assert.equal(panels.c2_p3.choices?.[0].transliteration, 'Ismî Yasmine');
  assert.equal(panels.c2_p3.choices?.[0].french, "Je m'appelle Yasmine");
  assert.equal(panels.c2_p3.choices?.[0].isCorrect, true);
  assert.equal(panels.c2_p6.bubble?.arabic, 'كَيْفَ أُمُّكَ؟');
  assert.equal(panels.c2_p7.choices?.[0].arabic, 'أُمِّي بِخَيْرٍ');

  const fallback = buildChapter2Panels('   ');
  assert.equal(fallback.c2_p3.choices?.[0].arabic, 'اسْمِي Voyageur');
});

test('Chapter 2 blocks advancing on Case 3 and Case 7 until right choices picked, and awards +10 coins once on Case 9', () => {
  let st = createInitialChapter2State(false);
  st = revealNextChapter2Panel(st).nextState;
  st = revealNextChapter2Panel(st).nextState;

  assert.equal(canAdvanceChapter2Page(st).blockedByChoicePanel, 'c2_p3');
  assert.equal(canAdvanceChapter2Page(st).canGoNextPage, false);

  st = applyChapter2NameChoice(st, 'B');
  assert.equal(canAdvanceChapter2Page(st).blockedByChoicePanel, 'c2_p3');

  st = applyChapter2NameChoice(st, 'A');
  assert.equal(canAdvanceChapter2Page(st).canGoNextPage, true);

  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  assert.equal(canAdvanceChapter2Page(st).blockedByChoicePanel, 'c2_p7');

  st = applyChapter2MotherChoice(st, 'C');
  assert.equal(canAdvanceChapter2Page(st).blockedByChoicePanel, 'c2_p7');

  st = applyChapter2MotherChoice(st, 'A');
  assert.equal(canAdvanceChapter2Page(st).canRevealNextPanel, true);

  const p8 = revealNextChapter2Panel(st);
  assert.equal(p8.awardCoins, 0);
  assert.equal(p8.justCompleted, false);

  const p9 = revealNextChapter2Panel(p8.nextState);
  assert.equal(p9.awardCoins, CHAPTER_2_REWARD_COINS);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter2State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2], motherChoice: 'A' };
  replay = revealNextChapter2Panel(replay).nextState;
  const replayFinale = revealNextChapter2Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});

test('Chapter 3 prep screen defines 4 keyword cards and 3 four-option express quiz questions', () => {
  const c3 = CHAPTER_PREP_CONTENT.aladin_3;
  assert.deepEqual(
    c3.keywords.map((k) => k.arabic),
    ['أَيْنَ', 'يَمِين', 'يَسَار', 'أُرِيدُ']
  );
  assert.equal(c3.quiz.length, 3);
  for (const q of c3.quiz) {
    assert.equal(q.options.length, 4);
  }

  let q = createChapterPrepQuizState('aladin_3');
  q = answerChapterPrepQuiz('aladin_3', q, 'droite');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);

  q = answerChapterPrepQuiz('aladin_3', q, 'ou');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_3', q, 'yamin');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_3', q, 'veux');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 3 unlocks automatically only once alphabet Step 2 (alpha_2) is completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter3Unlocked(fresh), false);

  const onlyStep1 = createInitialPlayerState({
    completedPathStages: ['alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5'],
  });
  assert.equal(isChapter3Unlocked(onlyStep1), false);

  const partialStep2 = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4',
    ],
  });
  assert.equal(isChapter3Unlocked(partialStep2), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
    ],
  });
  assert.equal(isChapter3Unlocked(unlocked), true);
});

test('Chapter 3 defines 3 pages (9 panels), blocks on Case 3 and Case 7, and awards +15 coins once on Case 9', () => {
  const allPanels = CHAPTER_3_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_3_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_3_PANELS.c3_p2.bubble?.arabic, 'ادْخُلْ!');
  assert.equal(CHAPTER_3_PANELS.c3_p3.choices?.[0].arabic, 'أَيْنَ؟');
  assert.equal(CHAPTER_3_PANELS.c3_p4.bubble?.arabic, 'يَمِين، يَسَار!');
  assert.equal(CHAPTER_3_PANELS.c3_p6.bubble?.arabic, 'الْمِصْبَاح!');
  assert.equal(CHAPTER_3_PANELS.c3_p7.choices?.[0].arabic, 'أُرِيدُ أَنْ أَخْرُجَ!');
  assert.equal(CHAPTER_3_PANELS.c3_p8.bubble?.arabic, 'ابْقَ هُنَا!');
  assert.equal(CHAPTER_3_LAMP_REWARD.arabic, 'الْمِصْبَاح');

  let st = createInitialChapter3State(false);
  st = revealNextChapter3Panel(st).nextState;
  st = revealNextChapter3Panel(st).nextState;

  assert.equal(canAdvanceChapter3Page(st).blockedByChoicePanel, 'c3_p3');
  assert.equal(canAdvanceChapter3Page(st).canGoNextPage, false);

  st = applyChapter3WhereChoice(st, 'B');
  assert.equal(canAdvanceChapter3Page(st).blockedByChoicePanel, 'c3_p3');

  st = applyChapter3WhereChoice(st, 'A');
  assert.equal(canAdvanceChapter3Page(st).canGoNextPage, true);

  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  assert.equal(canAdvanceChapter3Page(st).blockedByChoicePanel, 'c3_p7');

  st = applyChapter3ExitChoice(st, 'C');
  assert.equal(canAdvanceChapter3Page(st).blockedByChoicePanel, 'c3_p7');

  st = applyChapter3ExitChoice(st, 'A');
  assert.equal(canAdvanceChapter3Page(st).canRevealNextPanel, true);

  const p8 = revealNextChapter3Panel(st);
  assert.equal(p8.awardCoins, 0);
  assert.equal(p8.justCompleted, false);

  const p9 = revealNextChapter3Panel(p8.nextState);
  assert.equal(p9.awardCoins, CHAPTER_3_REWARD_COINS);
  assert.equal(CHAPTER_3_REWARD_COINS, 15);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter3State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2], exitChoice: 'A' };
  replay = revealNextChapter3Panel(replay).nextState;
  const replayFinale = revealNextChapter3Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});

test('Chapter 4 prep screen defines 4 keyword cards and 3 four-option express quiz questions', () => {
  const c4 = CHAPTER_PREP_CONTENT.aladin_4;
  assert.deepEqual(
    c4.keywords.map((k) => k.arabic),
    ['خُبْز', 'مَاء', 'تَمْر', 'ثَلَاثَة']
  );
  assert.equal(c4.quiz.length, 3);
  for (const q of c4.quiz) {
    assert.equal(q.options.length, 4);
  }

  let q = createChapterPrepQuizState('aladin_4');
  q = answerChapterPrepQuiz('aladin_4', q, 'eau');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);

  q = answerChapterPrepQuiz('aladin_4', q, 'pain');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_4', q, 'ma');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_4', q, 'trois');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 4 unlocks automatically only once alphabet Step 3 (alpha_3) is completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter4Unlocked(fresh), false);

  const onlySteps1And2 = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
    ],
  });
  assert.equal(isChapter4Unlocked(onlySteps1And2), false);

  const partialStep3 = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
      'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4',
    ],
  });
  assert.equal(isChapter4Unlocked(partialStep3), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
      'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4', 'alpha_3_5',
    ],
  });
  assert.equal(isChapter4Unlocked(unlocked), true);
});

test('Chapter 4 defines 3 pages (9 panels), blocks on Case 4 and Case 7, and awards +20 coins once on Case 9', () => {
  const allPanels = CHAPTER_4_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_4_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_4_PANELS.c4_p2.bubble?.arabic, 'أَنَا جِنِّيُّ الْمِصْبَاحِ!');
  assert.equal(CHAPTER_4_PANELS.c4_p3.bubble?.arabic, 'ثَلَاثَةُ أَمَانٍ!');
  assert.equal(CHAPTER_4_PANELS.c4_p4.choices?.[0].arabic, 'خُبْز وَ مَاء!');
  assert.equal(CHAPTER_4_PANELS.c4_p6.bubble?.arabic, 'خُبْزٌ، مَاءٌ، وَ تَمْرٌ!');
  assert.equal(CHAPTER_4_PANELS.c4_p7.choices?.[0].arabic, 'أُرِيدُ أَنْ أَخْرُجَ!');
  assert.equal(CHAPTER_4_PANELS.c4_p8.bubble?.arabic, 'تَمَّ ذٰلِكَ!');

  // Page 1 reveals all 3 panels without blocking
  let st = createInitialChapter4State(false);
  st = revealNextChapter4Panel(st).nextState;
  st = revealNextChapter4Panel(st).nextState;
  assert.equal(canAdvanceChapter4Page(st).canGoNextPage, true);

  // Page 2 blocks at c4_p4 until A is picked
  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };
  assert.equal(canAdvanceChapter4Page(st).blockedByChoicePanel, 'c4_p4');
  st = applyChapter4FoodChoice(st, 'B');
  assert.equal(canAdvanceChapter4Page(st).blockedByChoicePanel, 'c4_p4');
  st = applyChapter4FoodChoice(st, 'A');
  assert.equal(canAdvanceChapter4Page(st).canRevealNextPanel, true);
  st = revealNextChapter4Panel(st).nextState;
  st = revealNextChapter4Panel(st).nextState;
  assert.equal(canAdvanceChapter4Page(st).canGoNextPage, true);

  // Page 3 blocks at c4_p7 until A is picked
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  assert.equal(canAdvanceChapter4Page(st).blockedByChoicePanel, 'c4_p7');
  st = applyChapter4ExitChoice(st, 'C');
  assert.equal(canAdvanceChapter4Page(st).blockedByChoicePanel, 'c4_p7');
  st = applyChapter4ExitChoice(st, 'A');
  assert.equal(canAdvanceChapter4Page(st).canRevealNextPanel, true);

  const p8 = revealNextChapter4Panel(st);
  assert.equal(p8.awardCoins, 0);
  assert.equal(p8.justCompleted, false);

  const p9 = revealNextChapter4Panel(p8.nextState);
  assert.equal(p9.awardCoins, CHAPTER_4_REWARD_COINS);
  assert.equal(CHAPTER_4_REWARD_COINS, 20);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter4State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2], exitChoice: 'A' };
  replay = revealNextChapter4Panel(replay).nextState;
  const replayFinale = revealNextChapter4Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});

test('Chapter 5 prep screen defines 4 keyword cards and 3 four-option express quiz questions', () => {
  const c5 = CHAPTER_PREP_CONTENT.aladin_5;
  assert.deepEqual(
    c5.keywords.map((k) => k.arabic),
    ['أَمِيرَة', 'سُلْطَان', 'قَصْر', 'جَمِيل / كَبِير']
  );
  assert.equal(c5.quiz.length, 3);
  for (const q of c5.quiz) {
    assert.equal(q.options.length, 4);
  }

  let q = createChapterPrepQuizState('aladin_5');
  q = answerChapterPrepQuiz('aladin_5', q, 'sultan');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);

  q = answerChapterPrepQuiz('aladin_5', q, 'princesse');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_5', q, 'qasr');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_5', q, 'sultan');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 5 unlocks automatically only once alphabet Step 4 (alpha_4) is completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter5Unlocked(fresh), false);

  const onlySteps1To3 = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
      'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4', 'alpha_3_5',
    ],
  });
  assert.equal(isChapter5Unlocked(onlySteps1To3), false);

  const partialStep4 = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
      'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4', 'alpha_3_5',
      'alpha_4_1', 'alpha_4_2', 'alpha_4_3', 'alpha_4_4',
    ],
  });
  assert.equal(isChapter5Unlocked(partialStep4), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: [
      'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
      'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
      'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4', 'alpha_3_5',
      'alpha_4_1', 'alpha_4_2', 'alpha_4_3', 'alpha_4_4', 'alpha_4_5',
    ],
  });
  assert.equal(isChapter5Unlocked(unlocked), true);
});

test('Chapter 5 defines 3 pages (9 panels), blocks on Case 3 and Case 6, and awards +25 coins & Royal Seal once on Case 9', () => {
  const allPanels = CHAPTER_5_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_5_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_5_PANELS.c5_p2.bubble?.arabic, 'مَرْحَبًا!');
  assert.equal(CHAPTER_5_PANELS.c5_p3.choices?.[0].arabic, 'أَمِيرَةٌ جَمِيلَةٌ!');
  assert.equal(CHAPTER_5_PANELS.c5_p5.bubble?.arabic, 'أَيْنَ قَصْرُكَ الْكَبِيرُ؟');
  assert.equal(CHAPTER_5_PANELS.c5_p6.choices?.[0].arabic, 'أُرِيدُ قَصْرًا كَبِيرًا!');
  assert.equal(CHAPTER_5_PANELS.c5_p8.bubble?.arabic, 'قَصْرٌ كَبِيرٌ وَ جَمِيلٌ!');
  assert.equal(CHAPTER_5_ROYAL_SEAL_REWARD.arabic, 'الْخَاتَمُ الْمَلَكِيُّ');

  // Page 1 blocks at c5_p3 until A is picked
  let st = createInitialChapter5State(false);
  st = revealNextChapter5Panel(st).nextState;
  st = revealNextChapter5Panel(st).nextState;
  assert.equal(canAdvanceChapter5Page(st).blockedByChoicePanel, 'c5_p3');
  st = applyChapter5PrincessChoice(st, 'B');
  assert.equal(canAdvanceChapter5Page(st).blockedByChoicePanel, 'c5_p3');
  st = applyChapter5PrincessChoice(st, 'A');
  assert.equal(canAdvanceChapter5Page(st).canGoNextPage, true);

  // Page 2 blocks at c5_p6 until A is picked
  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };
  st = revealNextChapter5Panel(st).nextState;
  st = revealNextChapter5Panel(st).nextState;
  assert.equal(canAdvanceChapter5Page(st).blockedByChoicePanel, 'c5_p6');
  st = applyChapter5PalaceChoice(st, 'C');
  assert.equal(canAdvanceChapter5Page(st).blockedByChoicePanel, 'c5_p6');
  st = applyChapter5PalaceChoice(st, 'A');
  assert.equal(canAdvanceChapter5Page(st).canGoNextPage, true);

  // Page 3 reveals c5_p7 -> c5_p8 -> c5_p9 and awards +25 coins once
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  const p8 = revealNextChapter5Panel(st);
  assert.equal(p8.awardCoins, 0);
  assert.equal(p8.justCompleted, false);

  const p9 = revealNextChapter5Panel(p8.nextState);
  assert.equal(p9.awardCoins, CHAPTER_5_REWARD_COINS);
  assert.equal(CHAPTER_5_REWARD_COINS, 25);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter5State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2] };
  replay = revealNextChapter5Panel(replay).nextState;
  const replayFinale = revealNextChapter5Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});

test('Chapter 6 prep screen defines 4 keyword cards and 3 four-option express quiz questions', () => {
  const c6 = CHAPTER_PREP_CONTENT.aladin_6;
  assert.deepEqual(
    c6.keywords.map((k) => k.arabic),
    ['كَمْ؟', 'جَدِيد', 'قَدِيم', 'أَيْنَ الْقَصْرُ؟']
  );
  assert.equal(c6.quiz.length, 3);
  for (const q of c6.quiz) {
    assert.equal(q.options.length, 4);
  }

  let q = createChapterPrepQuizState('aladin_6');
  q = answerChapterPrepQuiz('aladin_6', q, 'neuf');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);

  q = answerChapterPrepQuiz('aladin_6', q, 'combien');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_6', q, 'jadid');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_6', q, 'ancien');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 6 unlocks automatically only once alphabet Step 5 Level 3 (alpha_5_3) is completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter6Unlocked(fresh), false);

  const onlyStep5Level2 = createInitialPlayerState({
    completedPathStages: ['alpha_5_1', 'alpha_5_2'],
  });
  assert.equal(isChapter6Unlocked(onlyStep5Level2), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: ['alpha_5_1', 'alpha_5_2', 'alpha_5_3'],
  });
  assert.equal(isChapter6Unlocked(unlocked), true);
});

test('Chapter 6 defines 3 pages (9 panels), blocks on Case 7 and Case 8, and awards +25 coins once on Case 9', () => {
  const allPanels = CHAPTER_6_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_6_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_6_PANELS.c6_p2.bubble?.arabic, 'مَصَابِيحُ جَدِيدَةٌ بِالْقَدِيمَةِ!');
  assert.equal(CHAPTER_6_PANELS.c6_p3.bubble?.arabic, 'كَمْ هٰذَا الْجَدِيدُ؟');
  assert.equal(CHAPTER_6_PANELS.c6_p4.bubble?.arabic, 'الْمِصْبَاحُ الْقَدِيمُ فَقَطْ!');
  assert.equal(CHAPTER_6_PANELS.c6_p7.choices?.[0].arabic, 'أَيْنَ الْقَصْرُ وَ الْأَمِيرَةُ؟!');
  assert.equal(CHAPTER_6_PANELS.c6_p8.choices?.[0].arabic, 'الْمِصْبَاحُ الْقَدِيمُ! إِنَّهُ السَّاحِرُ!');

  // Pages 1 and 2 reveal sequentially without blocking
  let st = createInitialChapter6State(false);
  st = revealNextChapter6Panel(st).nextState;
  st = revealNextChapter6Panel(st).nextState;
  assert.equal(canAdvanceChapter6Page(st).canGoNextPage, true);

  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };
  st = revealNextChapter6Panel(st).nextState;
  st = revealNextChapter6Panel(st).nextState;
  assert.equal(canAdvanceChapter6Page(st).canGoNextPage, true);

  // Page 3 blocks at c6_p7 then c6_p8
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  assert.equal(canAdvanceChapter6Page(st).blockedByChoicePanel, 'c6_p7');
  st = applyChapter6WhereChoice(st, 'B');
  assert.equal(canAdvanceChapter6Page(st).blockedByChoicePanel, 'c6_p7');
  st = applyChapter6WhereChoice(st, 'A');
  assert.equal(canAdvanceChapter6Page(st).canRevealNextPanel, true);

  st = revealNextChapter6Panel(st).nextState;
  assert.equal(canAdvanceChapter6Page(st).blockedByChoicePanel, 'c6_p8');
  st = applyChapter6SorcererChoice(st, 'C');
  assert.equal(canAdvanceChapter6Page(st).blockedByChoicePanel, 'c6_p8');
  st = applyChapter6SorcererChoice(st, 'A');
  assert.equal(canAdvanceChapter6Page(st).canRevealNextPanel, true);

  const p9 = revealNextChapter6Panel(st);
  assert.equal(p9.awardCoins, CHAPTER_6_REWARD_COINS);
  assert.equal(CHAPTER_6_REWARD_COINS, 25);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter6State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2], whereChoice: 'A', sorcererChoice: 'A' };
  replay = revealNextChapter6Panel(replay).nextState;
  const replayFinale = revealNextChapter6Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});

test('Chapter 7 prep screen defines 4 keyword cards and 3 four-option express quiz questions', () => {
  const c7 = CHAPTER_PREP_CONTENT.aladin_7;
  assert.deepEqual(
    c7.keywords.map((k) => k.arabic),
    ['سَافَرَ', 'عُدْنَا', 'الْوَطَن', 'شُكْرًا جَزِيلًا']
  );
  assert.equal(c7.quiz.length, 3);
  for (const q of c7.quiz) {
    assert.equal(q.options.length, 4);
  }

  let q = createChapterPrepQuizState('aladin_7');
  q = answerChapterPrepQuiz('aladin_7', q, 'revenus');
  assert.equal(q.lastCorrect, false);
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 0);

  q = answerChapterPrepQuiz('aladin_7', q, 'voyager');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 1);

  q = answerChapterPrepQuiz('aladin_7', q, 'udna');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.currentIndex, 2);

  q = answerChapterPrepQuiz('aladin_7', q, 'merci');
  q = advanceChapterPrepQuiz(q);
  assert.equal(q.completed, true);
});

test('Chapter 7 unlocks automatically only once alphabet Step 5 (alpha_5) is fully completed', () => {
  const fresh = createInitialPlayerState();
  assert.equal(isChapter7Unlocked(fresh), false);

  const partialStep5 = createInitialPlayerState({
    completedPathStages: ['alpha_5_1', 'alpha_5_2', 'alpha_5_3', 'alpha_5_4'],
  });
  assert.equal(isChapter7Unlocked(partialStep5), false);

  const unlocked = createInitialPlayerState({
    completedPathStages: ['alpha_5_1', 'alpha_5_2', 'alpha_5_3', 'alpha_5_4', 'alpha_5_5'],
  });
  assert.equal(isChapter7Unlocked(unlocked), true);
});

test('Chapter 7 defines 3 pages (9 panels), blocks on Case 3 and Case 6, awards +50 coins & Trophée Suprême once, and removes Aladdin from p1 narration', () => {
  assert.equal(/Aladd?in/i.test(CHAPTER_1_PANELS.p1.narration ?? ''), false);
  assert.match(CHAPTER_1_PANELS.p1.narration ?? '', /Le Conte de la Lampe Merveilleuse/);

  const allPanels = CHAPTER_7_PAGES.flatMap((p) => p.panelIds);
  assert.equal(CHAPTER_7_PAGES.length, 3);
  assert.equal(allPanels.length, 9);
  assert.equal(CHAPTER_7_PANELS.c7_p2.bubble?.arabic, 'الْمِصْبَاحُ مَعَ السَّاحِرِ!');
  assert.equal(CHAPTER_7_PANELS.c7_p3.choices?.[0].arabic, 'أُرِيدُ الْمِصْبَاحَ الْآنَ!');
  assert.equal(CHAPTER_7_PANELS.c7_p5.bubble?.arabic, 'لَبَّيْكَ يَا سَيِّدِي!');
  assert.equal(CHAPTER_7_PANELS.c7_p6.choices?.[0].arabic, 'أُرِيدُ الْعَوْدَةَ إِلَى الْوَطَنِ!');
  assert.equal(CHAPTER_7_PANELS.c7_p8.bubble?.arabic, 'عُدْنَا! شُكْرًا جَزِيلًا!');
  assert.equal(CHAPTER_7_TROPHY_REWARD.arabic, 'كَأْسُ أَلْفِ لَيْلَةٍ وَ لَيْلَةٍ');

  // Page 1 blocks at c7_p3 until A is picked
  let st = createInitialChapter7State(false);
  st = revealNextChapter7Panel(st).nextState;
  st = revealNextChapter7Panel(st).nextState;
  assert.equal(canAdvanceChapter7Page(st).blockedByChoicePanel, 'c7_p3');
  st = applyChapter7LampOrderChoice(st, 'B');
  assert.equal(canAdvanceChapter7Page(st).blockedByChoicePanel, 'c7_p3');
  st = applyChapter7LampOrderChoice(st, 'A');
  assert.equal(canAdvanceChapter7Page(st).canGoNextPage, true);

  // Page 2 blocks at c7_p6 until A is picked
  st = { ...st, currentPage: 1, unlockedPages: [0, 1] };
  st = revealNextChapter7Panel(st).nextState;
  st = revealNextChapter7Panel(st).nextState;
  assert.equal(canAdvanceChapter7Page(st).blockedByChoicePanel, 'c7_p6');
  st = applyChapter7ReturnChoice(st, 'C');
  assert.equal(canAdvanceChapter7Page(st).blockedByChoicePanel, 'c7_p6');
  st = applyChapter7ReturnChoice(st, 'A');
  assert.equal(canAdvanceChapter7Page(st).canGoNextPage, true);

  // Page 3 reveals c7_p7 -> c7_p8 -> c7_p9 and awards +50 coins once
  st = { ...st, currentPage: 2, unlockedPages: [0, 1, 2] };
  const p8 = revealNextChapter7Panel(st);
  assert.equal(p8.awardCoins, 0);
  assert.equal(p8.justCompleted, false);

  const p9 = revealNextChapter7Panel(p8.nextState);
  assert.equal(p9.awardCoins, CHAPTER_7_REWARD_COINS);
  assert.equal(CHAPTER_7_REWARD_COINS, 50);
  assert.equal(p9.justCompleted, true);
  assert.equal(p9.nextState.chapterCompleted, true);

  let replay = createInitialChapter7State(true);
  replay = { ...replay, currentPage: 2, unlockedPages: [0, 1, 2] };
  replay = revealNextChapter7Panel(replay).nextState;
  const replayFinale = revealNextChapter7Panel(replay);
  assert.equal(replayFinale.awardCoins, 0);
  assert.equal(replayFinale.justCompleted, true);
});




