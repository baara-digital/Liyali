import assert from 'node:assert/strict';
import test from 'node:test';
import { completePathStage, createInitialPlayerState } from './engine';
import {
  ALL_ARABIC_LETTERS,
  ALPHABET_MAPS,
  getDesertBackdropStage,
  LEARNING_PATH_STAGES,
  OASIS_PREVIEW_WORDS,
  OASIS_VOWELS_QUIZ,
  resolveAlphabetMapSummaries,
  resolveLearningPath,
  SIX_LETTER_GROUP,
} from './learningPath';

test('alphabet curriculum covers all 28 Arabic letters across 5 successive steps', () => {
  assert.equal(ALL_ARABIC_LETTERS.length, 28);
  assert.equal(ALPHABET_MAPS.length, 5);
  assert.equal(SIX_LETTER_GROUP.length, 6);

  assert.deepEqual(
    ALPHABET_MAPS.map((m) => m.letters.map((l) => l.displayArabic ?? l.arabic).join(' ')),
    [
      'ا ب ت ث ج ح',
      'خ د ذ ر ز س',
      'ش ص ض ط ظ ع',
      'غ ف ق ك ل م',
      'ن هـ و ي',
    ]
  );

  for (const map of ALPHABET_MAPS) {
    const stages = LEARNING_PATH_STAGES[map.id];
    assert.equal(stages.length, 5);
    assert.equal(stages[0].cards?.length, map.letters.length);
    assert.equal(stages[1].cards?.length, map.letters.length);
    assert.equal(stages[2].cards?.length, map.letters.length);
    assert.equal(stages[3].cards?.length, map.letters.length);
    assert.ok((stages[4].cards?.length ?? 0) >= 3);
    assert.ok((stages[4].finalQuizQuestions?.length ?? 0) >= 5);
  }

  assert.ok(OASIS_PREVIEW_WORDS.length >= 3);
  assert.ok(OASIS_VOWELS_QUIZ.length >= 5);
});

test('desert path starts with stage 1 active and stages 2..5 locked', () => {
  const state = createInitialPlayerState();
  const stages = resolveLearningPath('alpha_1', state);

  assert.equal(stages.length, 5);
  assert.equal(stages[0].status, 'active');
  assert.equal(stages[1].status, 'locked');
  assert.equal(stages[2].status, 'locked');
  assert.equal(stages[3].status, 'locked');
  assert.equal(stages[4].status, 'locked');
});

test('succeeding levels 1..5 sequentially unlocks the next alphabet map step', () => {
  let state = createInitialPlayerState();
  let maps = resolveAlphabetMapSummaries(state);
  assert.equal(maps[0].status, 'active');
  assert.equal(maps[1].status, 'locked');
  assert.equal(maps[4].status, 'locked');

  // Complete levels 1..4 of Étape 1
  state = completePathStage(state, 'alpha_1_1', ['letter_alif', 'letter_ba']);
  state = completePathStage(state, 'alpha_1_2');
  state = completePathStage(state, 'alpha_1_3');
  state = completePathStage(state, 'alpha_1_4');
  assert.equal(resolveLearningPath('alpha_1', state)[4].status, 'active');
  assert.equal(resolveAlphabetMapSummaries(state)[1].status, 'locked');

  // Complete Étape 1 Niveau 5 final quiz -> Étape 1 completed, Étape 2 active!
  state = completePathStage(state, 'alpha_1_5');
  maps = resolveAlphabetMapSummaries(state);
  assert.equal(maps[0].status, 'completed');
  assert.equal(maps[1].status, 'active');
  assert.equal(maps[2].status, 'locked');

  // Completing Étape 2..4 unlocks Étape 5
  for (const mapId of ['alpha_2', 'alpha_3', 'alpha_4'] as const) {
    for (let lvl = 1; lvl <= 5; lvl++) {
      state = completePathStage(state, `${mapId}_${lvl}`);
    }
  }
  maps = resolveAlphabetMapSummaries(state);
  assert.equal(maps[3].status, 'completed');
  assert.equal(maps[4].status, 'active');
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

test('getDesertBackdropStage maps alphabet maps 1..5 to oasis, dunes, caverne, palais, palais_etoile', () => {
  const state = createInitialPlayerState();
  const s1 = resolveLearningPath('alpha_1', state);
  assert.equal(getDesertBackdropStage(s1, undefined, 'alpha_1').key, 'oasis');
  assert.equal(getDesertBackdropStage(s1, undefined, 'alpha_2').key, 'dunes');
  assert.equal(getDesertBackdropStage(s1, undefined, 'alpha_3').key, 'caverne');
  assert.equal(getDesertBackdropStage(s1, undefined, 'alpha_4').key, 'palais');
  assert.equal(getDesertBackdropStage(s1, undefined, 'alpha_5').key, 'palais_etoile');
});
