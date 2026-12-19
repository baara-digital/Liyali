import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completePathStage,
  createInitialPlayerState,
  recordInsufficientHeartsStage,
} from './engine';
import { ALPHABET_MAPS, resolveLearningPath } from './learningPath';
import {
  buildBlindTrainingQuestions,
  buildFinalExamQuestions,
  buildPairMicroQuestions,
  DEFAULT_LOCKED_STAGE_MESSAGE,
  evaluateExamOutcome,
  EXAM_QUESTION_COUNT,
  getLockedStageNotice,
  getStageLessonItems,
  groupItemsIntoPairs,
  INSUFFICIENT_HEARTS_MESSAGE,
  isPhase1DiscoveryComplete,
  MAX_EXAM_HEARTS,
  PAIR_QUIZ_COUNT,
  TRAINING_QUESTION_COUNT,
} from './lessonPhases';

test('Phase 1 groups 6-letter levels strictly 2 by 2 and provides dot-position tips', () => {
  const state = createInitialPlayerState({ hasOnboarded: true });
  const stage1 = resolveLearningPath('alpha_1', state)[0];
  const items = getStageLessonItems(stage1);

  assert.equal(items.length, 6);
  const pairs = groupItemsIntoPairs(items);
  assert.equal(pairs.length, 3);
  assert.deepEqual(
    pairs.map((p) => p.map((c) => c.arabic)),
    [
      ['ا', 'ب'],
      ['ت', 'ث'],
      ['ج', 'ح'],
    ]
  );
  assert.ok(items[1].visualTip.toLowerCase().includes('point'));
});

test('Phase 2 blind training creates 6 mixed listening & reading questions with visual reminders', () => {
  const state = createInitialPlayerState({ hasOnboarded: true });
  const stage1 = resolveLearningPath('alpha_1', state)[0];
  const items = getStageLessonItems(stage1);

  const questions = buildBlindTrainingQuestions(items);
  assert.equal(questions.length, TRAINING_QUESTION_COUNT);

  const listeningCount = questions.filter((q) => q.kind === 'listening').length;
  const readingCount = questions.filter((q) => q.kind === 'reading').length;
  assert.equal(listeningCount, 3);
  assert.equal(readingCount, 3);

  for (const q of questions) {
    assert.ok(q.options.length >= 3);
    assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    assert.ok(q.reminder.arabic.length > 0);
    assert.ok(q.reminder.visualTip.length > 0);
    if (q.kind === 'listening') {
      assert.equal(q.arabicDisplay, undefined);
      assert.ok(q.options.every((o) => o.isArabic === true));
    } else {
      assert.ok(q.arabicDisplay && q.arabicDisplay.length > 0);
      assert.ok(q.options.every((o) => o.isArabic === false));
    }
  }
});

test('Phase 3 exam builds 5 blind questions for levels 1..4 and level 5 final quiz', () => {
  const state = createInitialPlayerState({ hasOnboarded: true });
  const stages = resolveLearningPath('alpha_1', state);

  const examStage1 = buildFinalExamQuestions(stages[0], getStageLessonItems(stages[0]));
  assert.equal(examStage1.length, EXAM_QUESTION_COUNT);

  const examStage5 = buildFinalExamQuestions(stages[4], getStageLessonItems(stages[4]));
  assert.equal(examStage5.length, EXAM_QUESTION_COUNT);
  for (const q of examStage5) {
    assert.ok(q.options.some((o) => o.id === q.correctOptionId));
  }
});

test('Exam evaluation passes only with 2 or 3 hearts and fails with exact message under 2 hearts', () => {
  assert.equal(MAX_EXAM_HEARTS, 3);
  assert.equal(evaluateExamOutcome(3).passed, true);
  assert.equal(evaluateExamOutcome(2).passed, true);

  const failOne = evaluateExamOutcome(1);
  assert.equal(failOne.passed, false);
  assert.equal(failOne.message, INSUFFICIENT_HEARTS_MESSAGE);

  const failZero = evaluateExamOutcome(0);
  assert.equal(failZero.passed, false);
  assert.equal(failZero.message, INSUFFICIENT_HEARTS_MESSAGE);
});

test('Failing with < 2 hearts keeps next stage locked with exact notice until passed with >= 2 hearts', () => {
  let state = createInitialPlayerState({ hasOnboarded: true });
  assert.equal(getLockedStageNotice('alpha_1_1', state), DEFAULT_LOCKED_STAGE_MESSAGE);

  state = recordInsufficientHeartsStage(state, 'alpha_1_1');
  assert.equal(getLockedStageNotice('alpha_1_1', state), INSUFFICIENT_HEARTS_MESSAGE);

  const pathWhileFailed = resolveLearningPath('alpha_1', state);
  assert.equal(pathWhileFailed[0].status, 'active');
  assert.equal(pathWhileFailed[1].status, 'locked');

  state = completePathStage(state, 'alpha_1_1', ['letter_alif']);
  assert.equal(getLockedStageNotice('alpha_1_1', state), DEFAULT_LOCKED_STAGE_MESSAGE);
  const pathAfterPass = resolveLearningPath('alpha_1', state);
  assert.equal(pathAfterPass[0].status, 'completed');
  assert.equal(pathAfterPass[1].status, 'active');
});

test('Each Phase 1 cycle builds 2 micro-questions strictly from its 2 letters only', () => {
  const state = createInitialPlayerState({ hasOnboarded: true });
  const stage1 = resolveLearningPath('alpha_1', state)[0];
  const pairs = groupItemsIntoPairs(getStageLessonItems(stage1));

  assert.equal(pairs.length, 3);
  pairs.forEach((pair, pairIdx) => {
    const allowedIds = new Set(pair.map((p) => p.id));
    const allowedArabic = new Set(pair.map((p) => p.arabic));
    const qs = buildPairMicroQuestions(pair, pairIdx);

    assert.equal(qs.length, PAIR_QUIZ_COUNT);
    assert.equal(qs[0].kind, 'listening');
    assert.equal(qs[1].kind, 'reading');

    for (const q of qs) {
      assert.equal(q.options.length, 2);
      assert.ok(allowedIds.has(q.targetItemId));
      assert.ok(allowedIds.has(q.correctOptionId));
      for (const opt of q.options) {
        assert.ok(allowedIds.has(opt.id), `Option ${opt.id} must belong to current pair`);
      }
    }

    assert.ok(qs[0].options.every((o) => o.isArabic && allowedArabic.has(o.label)));
    assert.ok(qs[1].arabicDisplay && allowedArabic.has(qs[1].arabicDisplay));
    assert.ok(qs[1].options.every((o) => !o.isArabic));
    assert.notEqual(qs[0].targetItemId, qs[1].targetItemId);
  });
});

test('Phase 2 training unlocks only after all 3 discovery cycles are completed', () => {
  assert.equal(isPhase1DiscoveryComplete([], 3), false);
  assert.equal(isPhase1DiscoveryComplete([0], 3), false);
  assert.equal(isPhase1DiscoveryComplete([0, 1], 3), false);
  assert.equal(isPhase1DiscoveryComplete([0, 1, 2], 3), true);
  assert.equal(isPhase1DiscoveryComplete([0], 2), false);
  assert.equal(isPhase1DiscoveryComplete([0, 1], 2), true);
  assert.equal(isPhase1DiscoveryComplete([], 0), false);
});

test('All 5 alphabet steps (28 letters, 25 levels) are complete across Phases 1, 2, and 3 and unlock sequentially', () => {
  const expectedLettersByStep: Record<number, string[]> = {
    1: ['ا', 'ب', 'ت', 'ث', 'ج', 'ح'],
    2: ['خ', 'د', 'ذ', 'ر', 'ز', 'س'],
    3: ['ش', 'ص', 'ض', 'ط', 'ظ', 'ع'],
    4: ['غ', 'ف', 'ق', 'ك', 'ل', 'م'],
    5: ['ن', 'هـ', 'و', 'ي'],
  };

  let simState = createInitialPlayerState({ hasOnboarded: true });
  const seenLetters = new Set<string>();

  for (const map of ALPHABET_MAPS) {
    const displayed = map.letters.map((l) => l.displayArabic ?? l.arabic);
    assert.deepEqual(displayed, expectedLettersByStep[map.stepNumber]);
    displayed.forEach((ch) => seenLetters.add(ch));

    for (let lvl = 1; lvl <= 5; lvl++) {
      const stages = resolveLearningPath(map.id, simState);
      assert.equal(stages.length, 5);
      for (let k = 1; k <= 5; k++) {
        const expectedStatus = k < lvl ? 'completed' : k === lvl ? 'active' : 'locked';
        assert.equal(stages[k - 1].status, expectedStatus, `${map.id} L${k} status mismatch`);
      }

      const stage = stages[lvl - 1];
      const items = getStageLessonItems(stage);
      assert.ok(items.length >= 4, `${stage.id} must have at least 4 items`);

      const pairs = groupItemsIntoPairs(items);
      assert.ok(pairs.every((p) => p.length === 2), `${stage.id} pairs must all be length 2`);
      items.forEach((it) => {
        assert.ok(it.arabic && it.speechText && it.pronunciationLabel && it.visualTip && it.tracingChar);
        assert.ok(!it.tracingChar.includes('ـ'), `${stage.id}/${it.id} tracingChar must not contain tatweel`);
      });
      pairs.forEach((pair, pIdx) => {
        const qs = buildPairMicroQuestions(pair, pIdx);
        assert.equal(qs.length, PAIR_QUIZ_COUNT);
        const ids = new Set(pair.map((p) => p.id));
        for (const q of qs) {
          assert.equal(q.options.length, 2);
          assert.equal(new Set(q.options.map((o) => o.label)).size, 2);
          assert.ok(q.options.some((o) => o.id === q.correctOptionId));
          q.options.forEach((o) => assert.ok(ids.has(o.id), `${stage.id} leaked unknown item ${o.id}`));
        }
      });

      const train = buildBlindTrainingQuestions(items);
      assert.equal(train.length, TRAINING_QUESTION_COUNT);
      assert.ok(train.some((q) => q.kind === 'listening'));
      assert.ok(train.some((q) => q.kind === 'reading'));
      for (const q of train) {
        assert.equal(new Set(q.options.map((o) => o.label)).size, q.options.length);
        assert.ok(q.options.some((o) => o.id === q.correctOptionId));
        assert.ok(q.reminder.visualTip.length > 0);
        if (q.kind === 'reading') assert.ok(Boolean(q.arabicDisplay));
        if (q.kind === 'listening') assert.ok(Boolean(q.speechText));
      }

      const exam = buildFinalExamQuestions(stage, items);
      assert.equal(exam.length, EXAM_QUESTION_COUNT);
      for (const q of exam) {
        assert.equal(new Set(q.options.map((o) => o.label)).size, q.options.length);
        assert.ok(q.options.some((o) => o.id === q.correctOptionId));
        if (q.kind === 'listening') assert.ok(Boolean(q.speechText));
      }

      simState = completePathStage(simState, stage.id, stage.itemIds);
    }
  }

  assert.equal(seenLetters.size, 28, 'All 28 Arabic letters must be covered exactly once');
});

