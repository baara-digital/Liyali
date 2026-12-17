import assert from 'node:assert/strict';
import test from 'node:test';
import { completePathStage, createInitialPlayerState } from './engine';
import {
  LEARNING_PATH_STAGES,
  OASIS_PREVIEW_WORDS,
  OASIS_VOWELS_QUIZ,
  resolveLearningPath,
  SIX_LETTER_GROUP,
} from './learningPath';

test('desert path connects 5 progressive stages for 6 letters + Fatha, Kasra, Damma, and Oasis quiz', () => {
  assert.equal(SIX_LETTER_GROUP.length, 6);
  const prologueStages = LEARNING_PATH_STAGES.prologue;
  assert.equal(prologueStages.length, 5);
  assert.equal(prologueStages[0].cards?.length, 6);
  assert.equal(prologueStages[1].cards?.length, 6);
  assert.equal(prologueStages[2].cards?.length, 6);
  assert.equal(prologueStages[3].cards?.length, 6);
  assert.equal(prologueStages[4].useOasisQuiz, true);
  assert.ok(OASIS_PREVIEW_WORDS.length >= 3);
  assert.ok(OASIS_VOWELS_QUIZ.length >= 6);
});

test('desert path starts with stage 1 active and stages 2..5 locked', () => {
  const state = createInitialPlayerState();
  const stages = resolveLearningPath('prologue', state);

  assert.equal(stages.length, 5);
  assert.equal(stages[0].status, 'active');
  assert.equal(stages[1].status, 'locked');
  assert.equal(stages[2].status, 'locked');
  assert.equal(stages[3].status, 'locked');
  assert.equal(stages[4].status, 'locked');
});

test('succeeding stages 1..4 sequentially unlocks each next short-vowel stage and Oasis quiz', () => {
  let state = createInitialPlayerState();
  state = completePathStage(state, 'prologue_1', ['letter_ba']);
  assert.equal(resolveLearningPath('prologue', state)[0].status, 'completed');
  assert.equal(resolveLearningPath('prologue', state)[1].status, 'active');
  assert.equal(resolveLearningPath('prologue', state)[2].status, 'locked');

  state = completePathStage(state, 'prologue_2');
  assert.equal(resolveLearningPath('prologue', state)[1].status, 'completed');
  assert.equal(resolveLearningPath('prologue', state)[2].status, 'active');

  state = completePathStage(state, 'prologue_3');
  assert.equal(resolveLearningPath('prologue', state)[2].status, 'completed');
  assert.equal(resolveLearningPath('prologue', state)[3].status, 'active');

  state = completePathStage(state, 'prologue_4');
  assert.equal(resolveLearningPath('prologue', state)[3].status, 'completed');
  assert.equal(resolveLearningPath('prologue', state)[4].status, 'active');

  state = { ...state, completedQuizzes: ['prologue_quiz'] };
  assert.equal(
    resolveLearningPath('prologue', state).every((s) => s.status === 'completed'),
    true
  );
});

test('completing all 4 stages in aladin_1 unlocks stage 5 quiz and finishing quiz marks all 5 completed', () => {
  let state = createInitialPlayerState();
  state = completePathStage(state, 'aladin_1_1', ['phrase_marhaba']);
  state = completePathStage(state, 'aladin_1_2', ['phrase_salam']);
  state = completePathStage(state, 'aladin_1_3', ['phrase_sabah']);
  state = completePathStage(state, 'aladin_1_4', ['phrase_chokran', 'phrase_naam_la']);

  let stages = resolveLearningPath('aladin_1', state);
  assert.equal(stages[3].status, 'completed');
  assert.equal(stages[4].status, 'active');

  state = {
    ...state,
    completedQuizzes: ['aladin_1_quiz'],
  };
  stages = resolveLearningPath('aladin_1', state);
  assert.equal(stages.every((s) => s.status === 'completed'), true);
});

test('getDesertBackdropStage maps stage 1->oasis, 2->dunes, 3->caverne, 4+->palais', async () => {
  const { getDesertBackdropStage } = await import('./learningPath');

  let state = createInitialPlayerState();
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'oasis');

  state = completePathStage(state, 'prologue_1');
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'dunes');

  state = completePathStage(state, 'prologue_2');
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'caverne');

  state = completePathStage(state, 'prologue_3');
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'palais');

  state = completePathStage(state, 'prologue_4');
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'palais');

  state = { ...state, completedQuizzes: ['prologue_quiz'] };
  assert.equal(getDesertBackdropStage(resolveLearningPath('prologue', state)).key, 'palais');
});

