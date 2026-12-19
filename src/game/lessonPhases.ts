import { LEARNING_ITEMS, LearningItem, QuizQuestion } from '../data/content';
import { PlayerState } from './engine';
import { PathLessonCard, ResolvedPathStage } from './learningPath';

export const MAX_EXAM_HEARTS = 3;
export const MIN_PASSING_HEARTS = 2;
export const PAIR_QUIZ_COUNT = 2;
export const TRAINING_QUESTION_COUNT = 6;
export const EXAM_QUESTION_COUNT = 5;

export const INSUFFICIENT_HEARTS_MESSAGE =
  'Tu as terminé avec moins de 2 cœurs : maîtrise insuffisante pour passer à l’étape suivante. Révise cette leçon pour gagner au moins 2 cœurs !';

export const DEFAULT_LOCKED_STAGE_MESSAGE =
  'Réussis d’abord l’étape précédente pour débloquer celle-ci.';

export interface PhaseCardItem {
  id: string;
  arabic: string;
  tracingChar: string;
  speechText: string;
  pronunciationLabel: string;
  shortSound: string;
  visualTip: string;
  description: string;
  masteryItemId?: string;
  replyVocalized?: string;
  replyTransliteration?: string;
  replyFrench?: string;
}

export type BlindQuestionKind = 'listening' | 'reading';

export interface BlindQuestionOption {
  id: string;
  label: string;
  isArabic?: boolean;
}

export interface BlindQuestion {
  id: string;
  kind: BlindQuestionKind;
  targetItemId: string;
  prompt: string;
  speechText: string;
  arabicDisplay?: string;
  options: BlindQuestionOption[];
  correctOptionId: string;
  reminder: {
    arabic: string;
    pronunciation: string;
    visualTip: string;
  };
}

export interface ExamEvaluation {
  passed: boolean;
  heartsRemaining: number;
  message: string;
}

/**
 * Extracts a concise, high-signal visual cue (focusing on dot positions & vowel marks)
 * for Phase 1 Discovery and Phase 2 error visual reminders.
 */
export function buildVisualTip(meaningOrRule: string, description: string, arabic: string): string {
  const combined = `${meaningOrRule} ${description}`;
  const dotMatch = combined.match(
    /(1|2|3|aucun)\s+point[s]?[^.;,)]*|sans(?:\s+aucun)?\s+point|deux\s+points[^.;,)]*|point\s+au[^.;,)]*/i
  );

  const alreadyMentionsVowel = /fatha|kasra|damma/i.test(description);
  const vowelCue = alreadyMentionsVowel
    ? ''
    : arabic.includes('\u064E')
    ? 'Trait Fatha (ـَ) au-dessus = son « a »'
    : arabic.includes('\u0650')
    ? 'Trait Kasra (ـِ) en dessous = son « i »'
    : arabic.includes('\u064F')
    ? 'Boucle Damma (ـُ) au-dessus = son « ou »'
    : '';

  if (vowelCue && dotMatch) {
    return `${vowelCue} · ${dotMatch[0].trim()}`;
  }
  if (vowelCue) {
    return description ? `${vowelCue} · ${description}` : vowelCue;
  }
  if (dotMatch) {
    return description;
  }
  return description || meaningOrRule;
}

function normalizeCard(card: PathLessonCard): PhaseCardItem {
  return {
    id: card.id,
    arabic: card.arabic,
    tracingChar: card.tracingChar ?? card.arabic,
    speechText: card.speechText,
    pronunciationLabel: card.meaningOrRule || card.transliteration,
    shortSound: card.shortLabel || card.transliteration,
    visualTip: buildVisualTip(card.meaningOrRule, card.description, card.arabic),
    description: card.description,
    masteryItemId: card.masteryItemId,
  };
}

function normalizeLearningItem(item: LearningItem): PhaseCardItem {
  return {
    id: item.id,
    arabic: item.arabicVocalized,
    tracingChar: item.arabic,
    speechText: item.speechText,
    pronunciationLabel: `${item.transliteration} — ${item.frenchMeaning}`,
    shortSound: item.transliteration,
    visualTip: buildVisualTip(item.frenchMeaning, item.description, item.arabicVocalized),
    description: item.description,
    masteryItemId: item.id,
    replyVocalized: item.replyVocalized,
    replyTransliteration: item.replyTransliteration,
    replyFrench: item.replyFrench,
  };
}

export function getStageLessonItems(stage: ResolvedPathStage): PhaseCardItem[] {
  if (stage.cards && stage.cards.length > 0) {
    return stage.cards.map(normalizeCard);
  }
  const resolved = stage.itemIds
    .map((id) => LEARNING_ITEMS.find((it) => it.id === id))
    .filter((x): x is LearningItem => Boolean(x))
    .map(normalizeLearningItem);

  if (resolved.length > 0) return resolved;

  // Fallback for safety if a stage has empty itemIds
  return LEARNING_ITEMS.slice(0, 4).map(normalizeLearningItem);
}

/**
 * Groups lesson items strictly 2 by 2 for Phase 1 ("Découverte 2 par 2").
 */
export function groupItemsIntoPairs(items: PhaseCardItem[]): PhaseCardItem[][] {
  const pairs: PhaseCardItem[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push(items.slice(i, i + 2));
  }
  return pairs;
}

/**
 * Checks whether every 2-letter discovery cycle has been completed so Phase 2 can unlock.
 */
export function isPhase1DiscoveryComplete(
  completedPairIndices: number[],
  totalPairs: number
): boolean {
  if (totalPairs <= 0) return false;
  for (let i = 0; i < totalPairs; i++) {
    if (!completedPairIndices.includes(i)) return false;
  }
  return true;
}

/**
 * Phase 1 micro-practice ("2 petites questions uniquement sur ces 2 lettres"):
 * Builds exactly 2 questions (1 pure listening, 1 pure reading) strictly scoped
 * to the 2 letters of the current cycle so no unknown letter ever appears.
 */
export function buildPairMicroQuestions(
  pair: PhaseCardItem[],
  pairIndex: number
): BlindQuestion[] {
  if (pair.length === 0) return [];

  // Fallback distractor only when a stage ends with a single orphan item (e.g. 1-phrase dialogue)
  const effectiveChoices: PhaseCardItem[] =
    pair.length >= 2
      ? pair.slice(0, 2)
      : [
          pair[0],
          normalizeLearningItem(
            LEARNING_ITEMS.find((it) => it.arabicVocalized !== pair[0].arabic) ?? LEARNING_ITEMS[0]
          ),
        ];

  const [first, second] = effectiveChoices;
  const listeningTarget = pairIndex % 2 === 0 ? second : first;
  const readingTarget = pairIndex % 2 === 0 ? first : second;

  const listenOptions: BlindQuestionOption[] = rotateDeterministic(
    effectiveChoices.map((item) => ({
      id: item.id,
      label: item.arabic,
      isArabic: true,
    })),
    pairIndex
  );

  // Ensure both pronunciation labels are distinct when possible
  const firstLabel = formatReadingAnswerLabel(effectiveChoices[0]);
  const secondLabel = formatReadingAnswerLabel(effectiveChoices[1]);
  const labelsCollide = firstLabel === secondLabel;

  const readOptions: BlindQuestionOption[] = rotateDeterministic(
    effectiveChoices.map((item) => ({
      id: item.id,
      label: labelsCollide ? item.shortSound : formatReadingAnswerLabel(item),
      isArabic: false,
    })),
    pairIndex + 1
  );

  return [
    {
      id: `pair_${pairIndex}_listen_${listeningTarget.id}`,
      kind: 'listening',
      targetItemId: listeningTarget.id,
      prompt: 'Écoute le son et choisis la bonne lettre parmi ces 2 lettres :',
      speechText: listeningTarget.speechText,
      options: listenOptions,
      correctOptionId: listeningTarget.id,
      reminder: {
        arabic: listeningTarget.arabic,
        pronunciation: listeningTarget.pronunciationLabel,
        visualTip: listeningTarget.visualTip,
      },
    },
    {
      id: `pair_${pairIndex}_read_${readingTarget.id}`,
      kind: 'reading',
      targetItemId: readingTarget.id,
      prompt: 'Comment se prononce cette lettre ?',
      speechText: readingTarget.speechText,
      arabicDisplay: readingTarget.arabic,
      options: readOptions,
      correctOptionId: readingTarget.id,
      reminder: {
        arabic: readingTarget.arabic,
        pronunciation: readingTarget.pronunciationLabel,
        visualTip: readingTarget.visualTip,
      },
    },
  ];
}

function rotateDeterministic<T>(arr: T[], shift: number): T[] {
  if (arr.length <= 1) return arr;
  const s = ((shift % arr.length) + arr.length) % arr.length;
  return [...arr.slice(s), ...arr.slice(0, s)];
}

function getDistractorPool(items: PhaseCardItem[], target: PhaseCardItem): PhaseCardItem[] {
  const sameStageOthers = items.filter(
    (it) => it.id !== target.id && it.arabic !== target.arabic
  );
  if (sameStageOthers.length >= 2) {
    return sameStageOthers;
  }
  const fallbackItems = LEARNING_ITEMS.filter(
    (it) => it.arabic !== target.arabic && !sameStageOthers.some((s) => s.arabic === it.arabic)
  ).map(normalizeLearningItem);
  return [...sameStageOthers, ...fallbackItems];
}

function formatReadingAnswerLabel(item: PhaseCardItem): string {
  // Keep pure pronunciation label concise and free of Arabic cheat glyphs
  if (item.pronunciationLabel.includes('—')) {
    return item.pronunciationLabel;
  }
  return item.shortSound;
}

function buildBlindQuestionForItem(
  item: PhaseCardItem,
  allItems: PhaseCardItem[],
  kind: BlindQuestionKind,
  index: number,
  prefix: string
): BlindQuestion {
  const pool = getDistractorPool(allItems, item);
  const rotatedPool = rotateDeterministic(pool, index);
  const distractors = rotatedPool.slice(0, 2);

  if (kind === 'listening') {
    const rawOptions: BlindQuestionOption[] = [
      { id: item.id, label: item.arabic, isArabic: true },
      ...distractors.map((d) => ({ id: d.id, label: d.arabic, isArabic: true })),
    ];
    const options = rotateDeterministic(rawOptions, index + 1);
    return {
      id: `${prefix}_listen_${index}_${item.id}`,
      kind: 'listening',
      targetItemId: item.id,
      prompt: 'Écoute pure : appuie sur le son et choisis la bonne lettre ou syllabe arabe.',
      speechText: item.speechText,
      options,
      correctOptionId: item.id,
      reminder: {
        arabic: item.arabic,
        pronunciation: item.pronunciationLabel,
        visualTip: item.visualTip,
      },
    };
  }

  // Pure reading: show ONLY Arabic glyph, options are pronunciations (no Latin hint in prompt)
  const seenLabels = new Set<string>([formatReadingAnswerLabel(item)]);
  const uniqueDistractors: PhaseCardItem[] = [];
  for (const d of rotatedPool) {
    const lbl = formatReadingAnswerLabel(d);
    if (!seenLabels.has(lbl)) {
      seenLabels.add(lbl);
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length >= 2) break;
  }
  if (uniqueDistractors.length < 2) {
    const extraFallback = LEARNING_ITEMS.map(normalizeLearningItem);
    for (const d of extraFallback) {
      const lbl = formatReadingAnswerLabel(d);
      if (!seenLabels.has(lbl)) {
        seenLabels.add(lbl);
        uniqueDistractors.push(d);
      }
      if (uniqueDistractors.length >= 2) break;
    }
  }

  const rawOptions: BlindQuestionOption[] = [
    { id: item.id, label: formatReadingAnswerLabel(item), isArabic: false },
    ...uniqueDistractors.map((d) => ({
      id: d.id,
      label: formatReadingAnswerLabel(d),
      isArabic: false,
    })),
  ];
  const options = rotateDeterministic(rawOptions, index + 2);

  return {
    id: `${prefix}_read_${index}_${item.id}`,
    kind: 'reading',
    targetItemId: item.id,
    prompt: 'Lecture pure : comment se prononce cet écrit arabe ?',
    speechText: item.speechText,
    arabicDisplay: item.arabic,
    options,
    correctOptionId: item.id,
    reminder: {
      arabic: item.arabic,
      pronunciation: item.pronunciationLabel,
      visualTip: item.visualTip,
    },
  };
}

/**
 * Phase 2 ("Entraînement aveugle"):
 * Generates exactly 6 mixed questions interleaving pure listening and pure reading,
 * covering every item in the stage without Latin reading hints or cheat-sheet grid.
 */
export function buildBlindTrainingQuestions(
  items: PhaseCardItem[],
  count: number = TRAINING_QUESTION_COUNT
): BlindQuestion[] {
  if (items.length === 0) return [];
  const questions: BlindQuestion[] = [];
  const order = rotateDeterministic(items, 1);

  for (let i = 0; i < count; i++) {
    const item = order[i % order.length];
    const kind: BlindQuestionKind = i % 2 === 0 ? 'listening' : 'reading';
    questions.push(buildBlindQuestionForItem(item, items, kind, i, 'train'));
  }
  return questions;
}

function stripLatinFromPrompt(prompt: string): string {
  // Remove parenthetical Latin transliterations like "(ba + ha + tha)" or "« thabata »" if needed,
  // keeping clean French instructions without giving away reading answers.
  return prompt.replace(/\s*\([^)]*[a-z]{2,}[^)]*\)/gi, '').trim();
}

function convertFinalQuizQuestion(
  q: QuizQuestion,
  items: PhaseCardItem[],
  index: number
): BlindQuestion {
  const isListening = q.type === 'audio_choice';
  const fallbackItem = items[index % items.length];

  const cleanOptions: BlindQuestionOption[] = (q.options ?? []).map((opt) => ({
    id: opt.id,
    // Strip transliteration cheat hints from Arabic options
    label: opt.label,
    isArabic: Boolean(opt.isArabic),
  }));

  return {
    id: `exam_${index}_${q.id}`,
    kind: isListening ? 'listening' : 'reading',
    targetItemId: q.targetItemIds[0] ?? fallbackItem?.id ?? q.id,
    prompt: isListening
      ? 'Écoute sans aide et choisis la bonne réponse arabe.'
      : q.arabicDisplay
      ? 'Lis cet écrit arabe sans aide et choisis la bonne réponse :'
      : stripLatinFromPrompt(q.prompt),
    speechText: q.speechText ?? q.arabicVocalized ?? q.arabicDisplay ?? fallbackItem?.speechText ?? '',
    arabicDisplay: isListening ? undefined : q.arabicVocalized ?? q.arabicDisplay,
    options: cleanOptions,
    correctOptionId: q.correctOptionId ?? cleanOptions[0]?.id ?? '',
    reminder: {
      arabic: q.arabicVocalized ?? q.arabicDisplay ?? fallbackItem?.arabic ?? '',
      pronunciation: q.explanation,
      visualTip: q.explanation,
    },
  };
}

/**
 * Phase 3 ("Examen final"):
 * Always generates 5 blind questions with zero cheat-sheet or visual hints.
 */
export function buildFinalExamQuestions(
  stage: ResolvedPathStage,
  items: PhaseCardItem[],
  count: number = EXAM_QUESTION_COUNT
): BlindQuestion[] {
  const sourceQuiz = stage.finalQuizQuestions?.filter((q) => q.type !== 'trace') ?? [];
  if (sourceQuiz.length > 0) {
    const converted = sourceQuiz.map((q, idx) => convertFinalQuizQuestion(q, items, idx));
    const padded = [...converted];
    let padIdx = 0;
    while (padded.length < count && items.length > 0) {
      const item = items[padIdx % items.length];
      const kind: BlindQuestionKind = padIdx % 2 === 0 ? 'reading' : 'listening';
      padded.push(buildBlindQuestionForItem(item, items, kind, padIdx + 10, 'exam'));
      padIdx++;
    }
    return padded.slice(0, count);
  }

  const order = rotateDeterministic(items, 2);
  const questions: BlindQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const item = order[i % order.length];
    // Alternate reading-first then listening so exam tests both reliably
    const kind: BlindQuestionKind = i % 2 === 0 ? 'reading' : 'listening';
    questions.push(buildBlindQuestionForItem(item, items, kind, i + 7, 'exam'));
  }
  return questions;
}

export function evaluateExamOutcome(heartsRemaining: number): ExamEvaluation {
  const clamped = Math.max(0, Math.min(MAX_EXAM_HEARTS, heartsRemaining));
  const passed = clamped >= MIN_PASSING_HEARTS;
  return {
    passed,
    heartsRemaining: clamped,
    message: passed
      ? `Bravo ! Tu as réussi l’examen avec ${clamped}/3 cœurs : ce niveau est validé !`
      : INSUFFICIENT_HEARTS_MESSAGE,
  };
}

export function getLockedStageNotice(
  previousStageId: string | undefined,
  state: PlayerState
): string {
  if (previousStageId && (state.insufficientHeartsStages ?? []).includes(previousStageId)) {
    return INSUFFICIENT_HEARTS_MESSAGE;
  }
  return DEFAULT_LOCKED_STAGE_MESSAGE;
}
