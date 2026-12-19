import { QuizQuestion } from '../data/content';
import { MASTERY_THRESHOLD, PlayerState } from './engine';

export type AlphabetMapId = 'alpha_1' | 'alpha_2' | 'alpha_3' | 'alpha_4' | 'alpha_5';
export type PathChapterId = AlphabetMapId | 'prologue' | 'aladin_1';
export type PathStageStatus = 'completed' | 'active' | 'locked';
export type DesertBackdropKey = 'oasis' | 'dunes' | 'caverne' | 'palais' | 'palais_etoile';

export interface PathLessonCard {
  id: string;
  arabic: string;
  /** Clean base glyph for canvas tracing when display uses tatweel (e.g. هـ -> ه) */
  tracingChar?: string;
  speechText: string;
  transliteration: string;
  shortLabel: string;
  meaningOrRule: string;
  description: string;
  masteryItemId?: string;
}

export interface PathMiniQuiz {
  prompt: string;
  arabicDisplay?: string;
  options: { id: string; label: string; isArabic?: boolean }[];
  correctOptionId: string;
  explanation: string;
}

export interface LearningPathStage {
  id: string;
  chapterId: PathChapterId;
  levelNumber: number;
  title: string;
  arabicBadge: string;
  subtitle: string;
  ruleBanner?: string;
  itemIds: string[];
  /** Dedicated cards when stage teaches a letter group + short vowels or preview words */
  cards?: PathLessonCard[];
  quizId?: 'prologue_quiz' | 'aladin_1_quiz';
  useOasisQuiz?: boolean;
  /** Multi-question Niveau 5 final quiz dedicated to this map */
  finalQuizQuestions?: QuizQuestion[];
  finalQuizTitle?: string;
  miniQuiz?: PathMiniQuiz;
}

export interface ResolvedPathStage extends LearningPathStage {
  status: PathStageStatus;
}

export interface BaseLetterSpec {
  key: string;
  stepNumber: 1 | 2 | 3 | 4 | 5;
  arabic: string;
  /** Display form for isolated card when different (e.g. هـ for ه) */
  displayArabic?: string;
  speechName: string;
  name: string;
  sound: string;
  description: string;
  masteryItemId?: string;
  /** Override vocalized forms for letters with special carrier rules (alif -> أَ/إِ/أُ) */
  vowelForms?: {
    fatha: { arabic: string; syllable: string };
    kasra: { arabic: string; syllable: string };
    damma: { arabic: string; syllable: string };
  };
}

export interface AlphabetMapConfig {
  id: AlphabetMapId;
  stepNumber: 1 | 2 | 3 | 4 | 5;
  name: string;
  shortName: string;
  pathTitle: string;
  backdropKey: DesertBackdropKey;
  arabicPreview: string;
  compactRange: string;
  letters: BaseLetterSpec[];
  previewWords: PathLessonCard[];
  finalQuizQuestions: QuizQuestion[];
  legacyQuizId?: 'prologue_quiz';
}

export interface AlphabetMapSummary {
  id: AlphabetMapId;
  stepNumber: 1 | 2 | 3 | 4 | 5;
  name: string;
  shortName: string;
  pathTitle: string;
  backdropKey: DesertBackdropKey;
  arabicPreview: string;
  compactRange: string;
  letterCount: number;
  completedLevels: number;
  totalLevels: number;
  status: PathStageStatus;
}

/**
 * Complete 28-letter Arabic alphabet distributed across 5 successive desert maps:
 * - Étape 1 (Oasis) : ا ب ت ث ج ح
 * - Étape 2 (Dunes) : خ د ذ ر ز س
 * - Étape 3 (Caverne) : ش ص ض ط ظ ع
 * - Étape 4 (Palais) : غ ف ق ك ل م
 * - Étape 5 (Palais étoilé) : ن هـ و ي
 */
export const ALL_ARABIC_LETTERS: BaseLetterSpec[] = [
  // ÉTAPE 1 (OASIS) : ا ب ت ث ج ح
  {
    key: 'alif',
    stepNumber: 1,
    arabic: 'ا',
    speechName: 'أَلِف',
    name: 'alif',
    sound: 'â',
    description: 'Bâton droit, ne se lie pas à la lettre suivante.',
    masteryItemId: 'letter_alif',
    vowelForms: {
      fatha: { arabic: 'أَ', syllable: 'a' },
      kasra: { arabic: 'إِ', syllable: 'i' },
      damma: { arabic: 'أُ', syllable: 'ou' },
    },
  },
  {
    key: 'ba',
    stepNumber: 1,
    arabic: 'ب',
    speechName: 'بَاء',
    name: 'bâ',
    sound: 'b',
    description: 'Forme de bateau avec 1 point en dessous.',
    masteryItemId: 'letter_ba',
  },
  {
    key: 'ta',
    stepNumber: 1,
    arabic: 'ت',
    speechName: 'تَاء',
    name: 'tâ',
    sound: 't',
    description: 'Même bateau avec 2 points au-dessus.',
    masteryItemId: 'letter_ta',
  },
  {
    key: 'tha',
    stepNumber: 1,
    arabic: 'ث',
    speechName: 'ثَاء',
    name: 'thâ',
    sound: 'th',
    description: 'Bateau avec 3 points en triangle au-dessus (« think »).',
    masteryItemId: 'letter_tha',
  },
  {
    key: 'jim',
    stepNumber: 1,
    arabic: 'ج',
    speechName: 'جِيم',
    name: 'jîm',
    sound: 'j',
    description: 'Courbe élégante avec 1 point au creux du ventre.',
  },
  {
    key: 'ha_doux',
    stepNumber: 1,
    arabic: 'ح',
    speechName: 'حَاء',
    name: 'hâ',
    sound: 'h',
    description: 'Même forme que ج, mais sans aucun point (souffle doux).',
  },

  // ÉTAPE 2 (DUNES) : خ د ذ ر ز س
  {
    key: 'kha',
    stepNumber: 2,
    arabic: 'خ',
    speechName: 'خَاء',
    name: 'khâ',
    sound: 'kh',
    description: 'Même courbe que ح avec 1 point au-dessus (son « jota »).',
  },
  {
    key: 'dal',
    stepNumber: 2,
    arabic: 'د',
    speechName: 'دَال',
    name: 'dâl',
    sound: 'd',
    description: 'Angle doux posé sur la ligne, sans point.',
  },
  {
    key: 'dhal',
    stepNumber: 2,
    arabic: 'ذ',
    speechName: 'ذَال',
    name: 'dhâl',
    sound: 'dh',
    description: 'Même forme que د avec 1 point au-dessus (« that »).',
  },
  {
    key: 'ra',
    stepNumber: 2,
    arabic: 'ر',
    speechName: 'رَاء',
    name: 'râ',
    sound: 'r',
    description: 'Croissant fluide qui glisse sous la ligne (« r » roulé).',
  },
  {
    key: 'zay',
    stepNumber: 2,
    arabic: 'ز',
    speechName: 'زَاي',
    name: 'zây',
    sound: 'z',
    description: 'Même croissant que ر avec 1 point au-dessus.',
  },
  {
    key: 'sin',
    stepNumber: 2,
    arabic: 'س',
    speechName: 'سِين',
    name: 'sîn',
    sound: 's',
    description: 'Trois petites dents suivies d’un grand bol sans point.',
  },

  // ÉTAPE 3 (CAVERNE) : ش ص ض ط ظ ع
  {
    key: 'chin',
    stepNumber: 3,
    arabic: 'ش',
    speechName: 'شِين',
    name: 'chîn',
    sound: 'ch',
    description: 'Même forme que س avec 3 points au-dessus (« ch »).',
  },
  {
    key: 'sad',
    stepNumber: 3,
    arabic: 'ص',
    speechName: 'صَاد',
    name: 'sâd',
    sound: 's',
    description: 'Boucle allongée suivie d’un bol profond (« s » emphatique).',
  },
  {
    key: 'dad',
    stepNumber: 3,
    arabic: 'ض',
    speechName: 'ضَاد',
    name: 'dâd',
    sound: 'd',
    description: 'Même forme que ص avec 1 point au-dessus (« d » emphatique).',
  },
  {
    key: 'ta_emph',
    stepNumber: 3,
    arabic: 'ط',
    speechName: 'طَاء',
    name: 'tâ',
    sound: 't',
    description: 'Boucle aplatie surmontée d’une hampe verticale (« t » grave).',
  },
  {
    key: 'za_emph',
    stepNumber: 3,
    arabic: 'ظ',
    speechName: 'ظَاء',
    name: 'zâ',
    sound: 'z',
    description: 'Même lettre que ط avec 1 point au-dessus (« dh/z » grave).',
  },
  {
    key: 'ayn',
    stepNumber: 3,
    arabic: 'ع',
    speechName: 'عَيْن',
    name: "'ayn",
    sound: "'",
    description: 'Petite boucle ouverte à droite suivie d’un grand arc.',
  },

  // ÉTAPE 4 (PALAIS) : غ ف ق ك ل م
  {
    key: 'ghayn',
    stepNumber: 4,
    arabic: 'غ',
    speechName: 'غَيْن',
    name: 'ghayn',
    sound: 'gh',
    description: 'Même forme que ع avec 1 point au-dessus (« r » parisien).',
  },
  {
    key: 'fa',
    stepNumber: 4,
    arabic: 'ف',
    speechName: 'فَاء',
    name: 'fâ',
    sound: 'f',
    description: 'Boucle fine posée sur un long plateau, 1 point au-dessus.',
  },
  {
    key: 'qaf',
    stepNumber: 4,
    arabic: 'ق',
    speechName: 'قَاف',
    name: 'qâf',
    sound: 'q',
    description: 'Boucle profonde qui descend sous la ligne, 2 points au-dessus.',
  },
  {
    key: 'kaf',
    stepNumber: 4,
    arabic: 'ك',
    speechName: 'كَاف',
    name: 'kâf',
    sound: 'k',
    description: 'Grand angle droit abritant une petite hamza décorative.',
  },
  {
    key: 'lam',
    stepNumber: 4,
    arabic: 'ل',
    speechName: 'لَام',
    name: 'lâm',
    sound: 'l',
    description: 'Grande canne droite terminée par un bol sous la ligne.',
  },
  {
    key: 'mim',
    stepNumber: 4,
    arabic: 'م',
    speechName: 'مِيم',
    name: 'mîm',
    sound: 'm',
    description: 'Petite boucle ronde prolongée d’une tige vers le bas.',
  },

  // ÉTAPE 5 (PALAIS ÉTOILÉ) : ن هـ و ي
  {
    key: 'noun',
    stepNumber: 5,
    arabic: 'ن',
    speechName: 'نُون',
    name: 'noun',
    sound: 'n',
    description: 'Bol profond avec 1 point au-dessus.',
    masteryItemId: 'letter_noun',
  },
  {
    key: 'ha_fin',
    stepNumber: 5,
    arabic: 'ه',
    displayArabic: 'هـ',
    speechName: 'هَاء',
    name: 'hâ',
    sound: 'h',
    description: 'Doux souffle léger ; boucle initiale (هـ) ou ronde isolée (ه).',
  },
  {
    key: 'waw',
    stepNumber: 5,
    arabic: 'و',
    speechName: 'وَاو',
    name: 'wâw',
    sound: 'w',
    description: 'Petite tête ronde suivie d’une virgule sous la ligne (« w/ou »).',
  },
  {
    key: 'ya',
    stepNumber: 5,
    arabic: 'ي',
    speechName: 'يَاء',
    name: 'yâ',
    sound: 'y',
    description: 'Courbe en S plongeante avec 2 points en dessous (« y/î »).',
  },
];

/** Backward-compatible 6-letter reference export */
export const SIX_LETTER_GROUP: BaseLetterSpec[] = ALL_ARABIC_LETTERS.slice(0, 6);

function getLettersForStep(step: 1 | 2 | 3 | 4 | 5): BaseLetterSpec[] {
  return ALL_ARABIC_LETTERS.filter((l) => l.stepNumber === step);
}

function buildStageCardsForLetters(
  letters: BaseLetterSpec[],
  stagePrefix: string,
  vowelMark: '' | '\u064E' | '\u0650' | '\u064F',
  vowelMode: 'isolated' | 'fatha' | 'kasra' | 'damma'
): PathLessonCard[] {
  return letters.map((letter) => {
    if (vowelMode === 'isolated') {
      return {
        id: `${stagePrefix}_iso_${letter.key}`,
        arabic: letter.displayArabic ?? letter.arabic,
        tracingChar: letter.arabic,
        speechText: letter.speechName,
        transliteration: letter.name,
        shortLabel: letter.name,
        meaningOrRule: `${letter.name} — son « ${letter.sound} »`,
        description: letter.description,
        masteryItemId: letter.masteryItemId,
      };
    }

    const customForm = letter.vowelForms?.[vowelMode];
    const combined = customForm?.arabic ?? `${letter.arabic}${vowelMark}`;
    const vowelInfo =
      vowelMode === 'fatha'
        ? { suffix: 'a', rule: 'Fatha (ـَ) au-dessus = son « a »', label: 'Fatha' }
        : vowelMode === 'kasra'
        ? { suffix: 'i', rule: 'Kasra (ـِ) en dessous = son « i »', label: 'Kasra' }
        : { suffix: 'ou', rule: 'Damma (ـُ) au-dessus = son « ou »', label: 'Damma' };

    const syllable = customForm?.syllable ?? `${letter.sound}${vowelInfo.suffix}`;
    return {
      id: `${stagePrefix}_${vowelMode}_${letter.key}`,
      arabic: combined,
      tracingChar: letter.arabic,
      speechText: combined,
      transliteration: syllable,
      shortLabel: syllable,
      meaningOrRule: `${letter.name} + ${vowelInfo.label} → « ${syllable} »`,
      description:
        letter.key === 'alif'
          ? `${vowelInfo.rule} · avec hamza sur ا (${combined}).`
          : `${vowelInfo.rule} · avec ${letter.arabic} (${letter.name}).`,
      masteryItemId: letter.masteryItemId,
    };
  });
}

function buildMiniQuizForStage(
  letters: BaseLetterSpec[],
  vowelMode: 'isolated' | 'fatha' | 'kasra' | 'damma'
): PathMiniQuiz {
  // Pick a clear representative consonant (avoiding alif carrier ambiguity for Fatha/Kasra/Damma)
  const sample = letters.find((l) => l.key !== 'alif') ?? letters[0];
  const alt1 = letters.find((l) => l.key !== sample.key && l.key !== 'alif') ?? letters[1];
  const alt2 =
    letters.find((l) => l.key !== sample.key && l.key !== alt1.key && l.key !== 'alif') ??
    letters[letters.length - 1];

  if (vowelMode === 'isolated') {
    const target = letters[letters.length - 1];
    const d1 = letters[0];
    const d2 = letters[1];
    return {
      prompt: `Laquelle de ces lettres se prononce « ${target.name} » (son « ${target.sound} ») ?`,
      options: [
        { id: d1.key, label: d1.displayArabic ?? d1.arabic, isArabic: true },
        { id: target.key, label: target.displayArabic ?? target.arabic, isArabic: true },
        { id: d2.key, label: d2.displayArabic ?? d2.arabic, isArabic: true },
      ],
      correctOptionId: target.key,
      explanation: `${target.displayArabic ?? target.arabic} (${target.name}) donne le son « ${target.sound} ».`,
    };
  }

  if (vowelMode === 'fatha') {
    const syl = `${sample.arabic}\u064E`;
    const correct = `${sample.sound}a`;
    return {
      prompt: `Comment se lit ${syl} avec la Fatha au-dessus ?`,
      arabicDisplay: syl,
      options: [
        { id: 'a', label: `${sample.sound}a (son « a »)` },
        { id: 'i', label: `${sample.sound}i (son « i »)` },
        { id: 'ou', label: `${sample.sound}ou (son « ou »)` },
      ],
      correctOptionId: 'a',
      explanation: `La Fatha placée au-dessus donne toujours le son « a » → ${syl} = « ${correct} ».`,
    };
  }

  if (vowelMode === 'kasra') {
    const target = alt1;
    const targetSyl = `${target.arabic}\u0650`;
    return {
      prompt: `Laquelle de ces syllabes se prononce « ${target.sound}i » grâce à la Kasra ?`,
      options: [
        { id: 'fatha', label: `${target.arabic}\u064E`, isArabic: true },
        { id: 'kasra', label: targetSyl, isArabic: true },
        { id: 'damma', label: `${target.arabic}\u064F`, isArabic: true },
      ],
      correctOptionId: 'kasra',
      explanation: `${targetSyl} porte le trait de la Kasra en dessous et se lit « ${target.sound}i ».`,
    };
  }

  // Damma
  const targetDamma = alt2.key === 'alif' ? sample : alt2;
  const sylDamma = `${targetDamma.arabic}\u064F`;
  return {
    prompt: `Comment se lit ${sylDamma} avec la Damma au-dessus ?`,
    arabicDisplay: sylDamma,
    options: [
      { id: 'a', label: `${targetDamma.sound}a (son « a »)` },
      { id: 'ou', label: `${targetDamma.sound}ou (son « ou »)` },
      { id: 'i', label: `${targetDamma.sound}i (son « i »)` },
    ],
    correctOptionId: 'ou',
    explanation: `La Damma donne le son « ou » → ${sylDamma} = « ${targetDamma.sound}ou ».`,
  };
}

// --- STEP 1 (OASIS): ا ب ت ث ج ح ---
const STEP1_WORDS: PathLessonCard[] = [
  {
    id: 'a1_word_bahatha',
    arabic: 'بَحَثَ',
    speechText: 'بَحَثَ',
    transliteration: 'bahatha',
    shortLabel: 'bahatha',
    meaningOrRule: 'بَحَثَ (ba-ha-tha) = Chercher',
    description: 'Formé de بَ + حَ + ثَ uniquement avec la Fatha.',
  },
  {
    id: 'a1_word_thabata',
    arabic: 'ثَبَتَ',
    speechText: 'ثَبَتَ',
    transliteration: 'thabata',
    shortLabel: 'thabata',
    meaningOrRule: 'ثَبَتَ (tha-ba-ta) = Être ferme',
    description: 'Réunit les trois bateaux : ثَ (3 pts) + بَ (1 pt) + تَ (2 pts).',
  },
  {
    id: 'a1_word_hajaba',
    arabic: 'حَجَبَ',
    speechText: 'حَجَبَ',
    transliteration: 'hajaba',
    shortLabel: 'hajaba',
    meaningOrRule: 'حَجَبَ (ha-ja-ba) = Voiler, protéger',
    description: 'Mélange حَ (sans point), جَ (1 point dedans) et بَ.',
  },
  {
    id: 'a1_word_taba',
    arabic: 'تَابَ',
    speechText: 'تَابَ',
    transliteration: 'tâba',
    shortLabel: 'tâba',
    meaningOrRule: 'تَابَ (tâ-ba) = Revenir',
    description: 'Le ا après تَ allonge le son « tâ ».',
  },
];

const STEP1_FINAL_QUIZ: QuizQuestion[] = [
  {
    id: 'a1_q1',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_tha'],
    type: 'audio_choice',
    prompt: 'Écoute le nom de la lettre. Laquelle entends-tu ?',
    speechText: 'جِيم',
    transliterationHint: 'jîm — 1 point au creux de la lettre',
    frenchHint: 'Lettre qui donne le son « j »',
    options: [
      { id: 'ج', label: 'ج', isArabic: true, transliteration: 'jîm' },
      { id: 'ح', label: 'ح', isArabic: true, transliteration: 'hâ' },
      { id: 'ب', label: 'ب', isArabic: true, transliteration: 'bâ' },
      { id: 'ت', label: 'ت', isArabic: true, transliteration: 'tâ' },
    ],
    correctOptionId: 'ج',
    explanation: 'ج (jîm) porte un point à l’intérieur de sa courbe et donne le son « j ».',
  },
  {
    id: 'a1_q2',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ba'],
    type: 'choice',
    prompt: 'Avec la Kasra (ـِ) en dessous, comment se lit بِ ?',
    arabicDisplay: 'بِ',
    arabicVocalized: 'بِ',
    speechText: 'بِ',
    transliterationHint: 'bâ + Kasra (son « i »)',
    frenchHint: 'La Kasra donne le son « i »',
    options: [
      { id: 'ba', label: 'ba' },
      { id: 'bi', label: 'bi' },
      { id: 'bou', label: 'bou' },
    ],
    correctOptionId: 'bi',
    explanation: 'بِ réunit ب et la Kasra (ـِ) : on lit « bi ».',
  },
  {
    id: 'a1_q3',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ta'],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Damma (ـُ) et se lit « jou » ?',
    transliterationHint: 'Damma = petite boucle au-dessus (« ou »)',
    frenchHint: 'Cherche la boucle au-dessus de ج',
    options: [
      { id: 'جَ', label: 'جَ', isArabic: true, transliteration: 'ja' },
      { id: 'جِ', label: 'جِ', isArabic: true, transliteration: 'ji' },
      { id: 'جُ', label: 'جُ', isArabic: true, transliteration: 'jou' },
    ],
    correctOptionId: 'جُ',
    explanation: 'جُ porte la Damma (ـُ) au-dessus et se prononce « jou ».',
  },
  {
    id: 'a1_q4',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_alif', 'letter_ba'],
    type: 'choice',
    prompt: 'Lis ce mot simple de droite à gauche (بَ + حَ + ثَ) :',
    arabicDisplay: 'بَحَثَ',
    arabicVocalized: 'بَحَثَ',
    speechText: 'بَحَثَ',
    transliterationHint: 'ba · ha · tha (chercher)',
    frenchHint: 'ب (1 pt dessous) + ح (souffle) + ث (3 pts)',
    options: [
      { id: 'bahatha', label: 'bahatha (chercher)' },
      { id: 'thabata', label: 'thabata (être ferme)' },
      { id: 'hajaba', label: 'hajaba (voiler)' },
    ],
    correctOptionId: 'bahatha',
    explanation: 'بَحَثَ se lit ba-ha-tha et signifie « chercher ».',
  },
  {
    id: 'a1_q5',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_tha', 'letter_ta'],
    type: 'audio_choice',
    prompt: 'Écoute le mot « thabata » (être ferme). Quel mot arabe correspond ?',
    speechText: 'ثَبَتَ',
    transliterationHint: 'tha (ثَ) · ba (بَ) · ta (تَ)',
    frenchHint: 'Commence par ث (3 points au-dessus)',
    options: [
      { id: 'ثَبَتَ', label: 'ثَبَتَ', isArabic: true, transliteration: 'thabata' },
      { id: 'حَجَبَ', label: 'حَجَبَ', isArabic: true, transliteration: 'hajaba' },
      { id: 'تَابَ', label: 'تَابَ', isArabic: true, transliteration: 'tâba' },
    ],
    correctOptionId: 'ثَبَتَ',
    explanation: 'ثَبَتَ commence par ثَ (3 points), puis بَ et تَ.',
  },
];

// --- STEP 2 (DUNES): خ د ذ ر ز س ---
const STEP2_WORDS: PathLessonCard[] = [
  {
    id: 'a2_word_darasa',
    arabic: 'دَرَسَ',
    speechText: 'دَرَسَ',
    transliteration: 'darasa',
    shortLabel: 'darasa',
    meaningOrRule: 'دَرَسَ (da-ra-sa) = Étudier',
    description: 'Formé de دَ + رَ + سَ — trois nouvelles lettres des Dunes !',
  },
  {
    id: 'a2_word_kharaja',
    arabic: 'خَرَجَ',
    speechText: 'خَرَجَ',
    transliteration: 'kharaja',
    shortLabel: 'kharaja',
    meaningOrRule: 'خَرَجَ (kha-ra-ja) = Sortir',
    description: 'Réunit خَ (1 pt dessus), رَ et جَ (Étape 1).',
  },
  {
    id: 'a2_word_akhadha',
    arabic: 'أَخَذَ',
    speechText: 'أَخَذَ',
    transliteration: 'akhadha',
    shortLabel: 'akhadha',
    meaningOrRule: 'أَخَذَ (a-kha-dha) = Prendre',
    description: 'Associe أَ (a), خَ (kha) et ذَ (dha).',
  },
  {
    id: 'a2_word_sajada',
    arabic: 'سَجَدَ',
    speechText: 'سَجَدَ',
    transliteration: 'sajada',
    shortLabel: 'sajada',
    meaningOrRule: 'سَجَدَ (sa-ja-da) = Se prosterner',
    description: 'Formé de سَ + جَ + دَ avec trois Fatha.',
  },
];

const STEP2_FINAL_QUIZ: QuizQuestion[] = [
  {
    id: 'a2_q1',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute cette lettre des Dunes. Laquelle entends-tu ?',
    speechText: 'سِين',
    transliterationHint: 'sîn — 3 dents sans point',
    frenchHint: 'Donne le son « s »',
    options: [
      { id: 'س', label: 'س', isArabic: true, transliteration: 'sîn' },
      { id: 'ز', label: 'ز', isArabic: true, transliteration: 'zây' },
      { id: 'خ', label: 'خ', isArabic: true, transliteration: 'khâ' },
      { id: 'د', label: 'د', isArabic: true, transliteration: 'dâl' },
    ],
    correctOptionId: 'س',
    explanation: 'س (sîn) possède trois petites dents et donne le son « s ».',
  },
  {
    id: 'a2_q2',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Avec la Damma (ـُ), comment se prononce زُ ?',
    arabicDisplay: 'زُ',
    arabicVocalized: 'زُ',
    speechText: 'زُ',
    transliterationHint: 'zây + Damma (son « ou »)',
    frenchHint: 'z + ou',
    options: [
      { id: 'za', label: 'za' },
      { id: 'zi', label: 'zi' },
      { id: 'zou', label: 'zou' },
    ],
    correctOptionId: 'zou',
    explanation: 'زُ associe ز (z) et la Damma (ـُ = ou) → « zou ».',
  },
  {
    id: 'a2_q3',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Kasra et se lit « khi » ?',
    transliterationHint: 'خ + Kasra en dessous',
    frenchHint: 'Cherche le trait sous خ',
    options: [
      { id: 'خَ', label: 'خَ', isArabic: true, transliteration: 'kha' },
      { id: 'خِ', label: 'خِ', isArabic: true, transliteration: 'khi' },
      { id: 'خُ', label: 'خُ', isArabic: true, transliteration: 'khou' },
    ],
    correctOptionId: 'خِ',
    explanation: 'خِ porte la Kasra (ـِ) en dessous et se lit « khi ».',
  },
  {
    id: 'a2_q4',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Lis ce mot de droite à gauche (دَ + رَ + سَ) :',
    arabicDisplay: 'دَرَسَ',
    arabicVocalized: 'دَرَسَ',
    speechText: 'دَرَسَ',
    transliterationHint: 'da · ra · sa (étudier)',
    frenchHint: 'د + ر + س avec Fatha',
    options: [
      { id: 'darasa', label: 'darasa (étudier)' },
      { id: 'kharaja', label: 'kharaja (sortir)' },
      { id: 'sajada', label: 'sajada (se prosterner)' },
    ],
    correctOptionId: 'darasa',
    explanation: 'دَرَسَ se lit da-ra-sa et veut dire « étudier ».',
  },
  {
    id: 'a2_q5',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute le mot « kharaja » (sortir). Quel mot correspond ?',
    speechText: 'خَرَجَ',
    transliterationHint: 'kha · ra · ja',
    frenchHint: 'Commence par خ (1 point au-dessus)',
    options: [
      { id: 'خَرَجَ', label: 'خَرَجَ', isArabic: true, transliteration: 'kharaja' },
      { id: 'دَرَسَ', label: 'دَرَسَ', isArabic: true, transliteration: 'darasa' },
      { id: 'أَخَذَ', label: 'أَخَذَ', isArabic: true, transliteration: 'akhadha' },
    ],
    correctOptionId: 'خَرَجَ',
    explanation: 'خَرَجَ (kha-ra-ja) commence par خ et signifie « sortir ».',
  },
];

// --- STEP 3 (CAVERNE): ش ص ض ط ظ ع ---
const STEP3_WORDS: PathLessonCard[] = [
  {
    id: 'a3_word_chariba',
    arabic: 'شَرِبَ',
    speechText: 'شَرِبَ',
    transliteration: 'chariba',
    shortLabel: 'chariba',
    meaningOrRule: 'شَرِبَ (cha-ri-ba) = Boire',
    description: 'Mélange Fatha (شَ), Kasra (رِ) et Fatha (بَ).',
  },
  {
    id: 'a3_word_sabara',
    arabic: 'صَبَرَ',
    speechText: 'صَبَرَ',
    transliteration: 'sabara',
    shortLabel: 'sabara',
    meaningOrRule: 'صَبَرَ (sa-ba-ra) = Patienter',
    description: 'Commence par صَ (sâd emphatique) + بَ + رَ.',
  },
  {
    id: 'a3_word_hadara',
    arabic: 'حَضَرَ',
    speechText: 'حَضَرَ',
    transliteration: 'hadara',
    shortLabel: 'hadara',
    meaningOrRule: 'حَضَرَ (ha-da-ra) = Être présent',
    description: 'Réunit حَ + ضَ (dâd avec 1 pt) + رَ.',
  },
  {
    id: 'a3_word_aticha',
    arabic: 'عَطِشَ',
    speechText: 'عَطِشَ',
    transliteration: "'aticha",
    shortLabel: "'aticha",
    meaningOrRule: "عَطِشَ ('a-ti-cha) = Avoir soif",
    description: 'Associe عَ + طِ (Kasra) + شَ (3 pts).',
  },
];

const STEP3_FINAL_QUIZ: QuizQuestion[] = [
  {
    id: 'a3_q1',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute cette lettre de la Caverne. Laquelle entends-tu ?',
    speechText: 'شِين',
    transliterationHint: 'chîn — 3 points au-dessus',
    frenchHint: 'Donne le son « ch »',
    options: [
      { id: 'ش', label: 'ش', isArabic: true, transliteration: 'chîn' },
      { id: 'ص', label: 'ص', isArabic: true, transliteration: 'sâd' },
      { id: 'ط', label: 'ط', isArabic: true, transliteration: 'tâ' },
      { id: 'ع', label: 'ع', isArabic: true, transliteration: "'ayn" },
    ],
    correctOptionId: 'ش',
    explanation: 'ش (chîn) porte 3 points au-dessus et se prononce « ch ».',
  },
  {
    id: 'a3_q2',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Avec la Kasra (ـِ), comment se prononce طِ ?',
    arabicDisplay: 'طِ',
    arabicVocalized: 'طِ',
    speechText: 'طِ',
    transliterationHint: 'tâ emphatique + Kasra (« i »)',
    frenchHint: 't + i',
    options: [
      { id: 'ta', label: 'ta' },
      { id: 'ti', label: 'ti' },
      { id: 'tou', label: 'tou' },
    ],
    correctOptionId: 'ti',
    explanation: 'طِ porte la Kasra en dessous → « ti ».',
  },
  {
    id: 'a3_q3',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Damma (ـُ) et se lit « sou » ?',
    transliterationHint: 'ص + Damma au-dessus',
    frenchHint: 'Cherche la petite boucle au-dessus de ص',
    options: [
      { id: 'صَ', label: 'صَ', isArabic: true, transliteration: 'sa' },
      { id: 'صِ', label: 'صِ', isArabic: true, transliteration: 'si' },
      { id: 'صُ', label: 'صُ', isArabic: true, transliteration: 'sou' },
    ],
    correctOptionId: 'صُ',
    explanation: 'صُ porte la Damma au-dessus et se prononce « sou ».',
  },
  {
    id: 'a3_q4',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Lis ce mot de droite à gauche (شَ + رِ + بَ) :',
    arabicDisplay: 'شَرِبَ',
    arabicVocalized: 'شَرِبَ',
    speechText: 'شَرِبَ',
    transliterationHint: 'cha · ri · ba (boire)',
    frenchHint: 'ش (ch+a) + رِ (r+i) + بَ (b+a)',
    options: [
      { id: 'chariba', label: 'chariba (boire)' },
      { id: 'sabara', label: 'sabara (patienter)' },
      { id: 'hadara', label: 'hadara (être présent)' },
    ],
    correctOptionId: 'chariba',
    explanation: 'شَرِبَ se lit cha-ri-ba et signifie « boire ».',
  },
  {
    id: 'a3_q5',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute le mot « sabara » (patienter). Quel mot arabe correspond ?',
    speechText: 'صَبَرَ',
    transliterationHint: 'sa · ba · ra',
    frenchHint: 'Commence par ص (boucle sans point)',
    options: [
      { id: 'صَبَرَ', label: 'صَبَرَ', isArabic: true, transliteration: 'sabara' },
      { id: 'حَضَرَ', label: 'حَضَرَ', isArabic: true, transliteration: 'hadara' },
      { id: 'عَطِشَ', label: 'عَطِشَ', isArabic: true, transliteration: "'aticha" },
    ],
    correctOptionId: 'صَبَرَ',
    explanation: 'صَبَرَ (sa-ba-ra) commence par ص et signifie « patienter ».',
  },
];

// --- STEP 4 (PALAIS): غ ف ق ك ل م ---
const STEP4_WORDS: PathLessonCard[] = [
  {
    id: 'a4_word_fataha',
    arabic: 'فَتَحَ',
    speechText: 'فَتَحَ',
    transliteration: 'fataha',
    shortLabel: 'fataha',
    meaningOrRule: 'فَتَحَ (fa-ta-ha) = Ouvrir',
    description: 'Le mot clé des portes de Sésame : ف (1 pt) + ت (2 pts) + ح.',
  },
  {
    id: 'a4_word_qalamou',
    arabic: 'قَلَمُ',
    speechText: 'قَلَمُ',
    transliteration: 'qalamou',
    shortLabel: 'qalamou',
    meaningOrRule: 'قَلَمُ (qa-la-mou) = Plume, calame',
    description: 'Réunit قَ + لَ + مُ (avec Damma à la fin).',
  },
  {
    id: 'a4_word_malikou',
    arabic: 'مَلِكُ',
    speechText: 'مَلِكُ',
    transliteration: 'malikou',
    shortLabel: 'malikou',
    meaningOrRule: 'مَلِكُ (ma-li-kou) = Roi',
    description: 'Mélange les 3 voyelles : مَ (Fatha) + لِ (Kasra) + كُ (Damma).',
  },
  {
    id: 'a4_word_ghasala',
    arabic: 'غَسَلَ',
    speechText: 'غَسَلَ',
    transliteration: 'ghasala',
    shortLabel: 'ghasala',
    meaningOrRule: 'غَسَلَ (gha-sa-la) = Laver',
    description: 'Formé de غَ + سَ + لَ avec trois Fatha.',
  },
];

const STEP4_FINAL_QUIZ: QuizQuestion[] = [
  {
    id: 'a4_q1',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute cette lettre du Palais. Laquelle entends-tu ?',
    speechText: 'كَاف',
    transliterationHint: 'kâf — son « k »',
    frenchHint: 'Grand angle avec petite hamza à l’intérieur',
    options: [
      { id: 'ك', label: 'ك', isArabic: true, transliteration: 'kâf' },
      { id: 'ل', label: 'ل', isArabic: true, transliteration: 'lâm' },
      { id: 'ف', label: 'ف', isArabic: true, transliteration: 'fâ' },
      { id: 'ق', label: 'ق', isArabic: true, transliteration: 'qâf' },
    ],
    correctOptionId: 'ك',
    explanation: 'ك (kâf) donne le son « k ».',
  },
  {
    id: 'a4_q2',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Avec la Damma (ـُ), comment se lit مُ ?',
    arabicDisplay: 'مُ',
    arabicVocalized: 'مُ',
    speechText: 'مُ',
    transliterationHint: 'mîm + Damma (« ou »)',
    frenchHint: 'm + ou',
    options: [
      { id: 'ma', label: 'ma' },
      { id: 'mi', label: 'mi' },
      { id: 'mou', label: 'mou' },
    ],
    correctOptionId: 'mou',
    explanation: 'مُ porte une Damma (ـُ) et se lit « mou ».',
  },
  {
    id: 'a4_q3',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Kasra et se lit « fi » ?',
    transliterationHint: 'ف + Kasra en dessous',
    frenchHint: 'Cherche le trait sous ف',
    options: [
      { id: 'فَ', label: 'فَ', isArabic: true, transliteration: 'fa' },
      { id: 'فِ', label: 'فِ', isArabic: true, transliteration: 'fi' },
      { id: 'فُ', label: 'فُ', isArabic: true, transliteration: 'fou' },
    ],
    correctOptionId: 'فِ',
    explanation: 'فِ porte la Kasra en dessous → « fi ».',
  },
  {
    id: 'a4_q4',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Ce mot mélange les 3 voyelles (مَ + لِ + كُ). Comment se lit-il ?',
    arabicDisplay: 'مَلِكُ',
    arabicVocalized: 'مَلِكُ',
    speechText: 'مَلِكُ',
    transliterationHint: 'ma · li · kou (roi)',
    frenchHint: 'm+a, l+i, k+ou',
    options: [
      { id: 'malikou', label: 'malikou (roi)' },
      { id: 'qalamou', label: 'qalamou (plume)' },
      { id: 'fataha', label: 'fataha (ouvrir)' },
    ],
    correctOptionId: 'malikou',
    explanation: 'مَلِكُ se lit ma-li-kou et signifie « roi ».',
  },
  {
    id: 'a4_q5',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'audio_choice',
    prompt: 'Écoute le mot « fataha » (ouvrir). Quel mot correspond ?',
    speechText: 'فَتَحَ',
    transliterationHint: 'fa · ta · ha',
    frenchHint: 'Commence par ف (1 point au-dessus)',
    options: [
      { id: 'فَتَحَ', label: 'فَتَحَ', isArabic: true, transliteration: 'fataha' },
      { id: 'قَلَمُ', label: 'قَلَمُ', isArabic: true, transliteration: 'qalamou' },
      { id: 'غَسَلَ', label: 'غَسَلَ', isArabic: true, transliteration: 'ghasala' },
    ],
    correctOptionId: 'فَتَحَ',
    explanation: 'فَتَحَ (fa-ta-ha) signifie « ouvrir ».',
  },
];

// --- STEP 5 (PALAIS ÉTOILÉ): ن هـ و ي ---
const STEP5_WORDS: PathLessonCard[] = [
  {
    id: 'a5_word_namirou',
    arabic: 'نَمِرُ',
    speechText: 'نَمِرُ',
    transliteration: 'namirou',
    shortLabel: 'namirou',
    meaningOrRule: 'نَمِرُ (na-mi-rou) = Tigre',
    description: 'Réunit نَ (Fatha), مِ (Kasra) et رُ (Damma).',
  },
  {
    id: 'a5_word_nabata',
    arabic: 'نَبَتَ',
    speechText: 'نَبَتَ',
    transliteration: 'nabata',
    shortLabel: 'nabata',
    meaningOrRule: 'نَبَتَ (na-ba-ta) = Germer, pousser',
    description: 'Formé de نَ + بَ + تَ avec trois Fatha.',
    masteryItemId: 'word_nabat',
  },
  {
    id: 'a5_word_waraqou',
    arabic: 'وَرَقُ',
    speechText: 'وَرَقُ',
    transliteration: 'waraqou',
    shortLabel: 'waraqou',
    meaningOrRule: 'وَرَقُ (wa-ra-qou) = Feuille, papier',
    description: 'Commence par وَ (wâw) + رَ + قُ (Damma).',
  },
  {
    id: 'a5_word_yadou',
    arabic: 'يَدُ',
    speechText: 'يَدُ',
    transliteration: 'yadou',
    shortLabel: 'yadou',
    meaningOrRule: 'يَدُ (ya-dou) = Main',
    description: 'Mot court et courant formé de يَ (2 pts dessous) + دُ.',
  },
];

const STEP5_FINAL_QUIZ: QuizQuestion[] = [
  {
    id: 'a5_q1',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_noun'],
    type: 'audio_choice',
    prompt: 'Écoute la dernière lettre de l’alphabet. Laquelle entends-tu ?',
    speechText: 'يَاء',
    transliterationHint: 'yâ — 2 points en dessous',
    frenchHint: 'Donne le son « y / î »',
    options: [
      { id: 'ي', label: 'ي', isArabic: true, transliteration: 'yâ' },
      { id: 'و', label: 'و', isArabic: true, transliteration: 'wâw' },
      { id: 'ن', label: 'ن', isArabic: true, transliteration: 'noun' },
      { id: 'هـ', label: 'هـ', isArabic: true, transliteration: 'hâ' },
    ],
    correctOptionId: 'ي',
    explanation: 'ي (yâ) a 2 points en dessous et clôt les 28 lettres de l’alphabet.',
  },
  {
    id: 'a5_q2',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Avec la Kasra (ـِ), comment se prononce هِ ?',
    arabicDisplay: 'هِ',
    arabicVocalized: 'هِ',
    speechText: 'هِ',
    transliterationHint: 'hâ + Kasra (son « i »)',
    frenchHint: 'h + i',
    options: [
      { id: 'ha', label: 'ha' },
      { id: 'hi', label: 'hi' },
      { id: 'hou', label: 'hou' },
    ],
    correctOptionId: 'hi',
    explanation: 'هِ associe ه (h) et la Kasra (ـِ = i) → « hi ».',
  },
  {
    id: 'a5_q3',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_noun'],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Damma (ـُ) et se lit « nou » ?',
    transliterationHint: 'ن + Damma au-dessus',
    frenchHint: 'Cherche la boucle au-dessus de ن',
    options: [
      { id: 'نَ', label: 'نَ', isArabic: true, transliteration: 'na' },
      { id: 'نِ', label: 'نِ', isArabic: true, transliteration: 'ni' },
      { id: 'نُ', label: 'نُ', isArabic: true, transliteration: 'nou' },
    ],
    correctOptionId: 'نُ',
    explanation: 'نُ porte la Damma (ـُ) au-dessus et se prononce « nou ».',
  },
  {
    id: 'a5_q4',
    quizId: 'prologue_quiz',
    targetItemIds: [],
    type: 'choice',
    prompt: 'Lis ce mot de droite à gauche (وَ + رَ + قُ) :',
    arabicDisplay: 'وَرَقُ',
    arabicVocalized: 'وَرَقُ',
    speechText: 'وَرَقُ',
    transliterationHint: 'wa · ra · qou (feuille)',
    frenchHint: 'و (w+a) + رَ (r+a) + قُ (q+ou)',
    options: [
      { id: 'waraqou', label: 'waraqou (feuille)' },
      { id: 'namirou', label: 'namirou (tigre)' },
      { id: 'yadou', label: 'yadou (main)' },
    ],
    correctOptionId: 'waraqou',
    explanation: 'وَرَقُ se lit wa-ra-qou et signifie « feuille / papier ».',
  },
  {
    id: 'a5_q5',
    quizId: 'prologue_quiz',
    targetItemIds: ['word_nabat'],
    type: 'audio_choice',
    prompt: 'Écoute le mot « namirou » (tigre). Quel mot arabe correspond ?',
    speechText: 'نَمِرُ',
    transliterationHint: 'na · mi · rou',
    frenchHint: 'Commence par نَ (1 point au-dessus)',
    options: [
      { id: 'نَمِرُ', label: 'نَمِرُ', isArabic: true, transliteration: 'namirou' },
      { id: 'نَبَتَ', label: 'نَبَتَ', isArabic: true, transliteration: 'nabata' },
      { id: 'يَدُ', label: 'يَدُ', isArabic: true, transliteration: 'yadou' },
    ],
    correctOptionId: 'نَمِرُ',
    explanation: 'نَمِرُ (na-mi-rou) réunit les 3 voyelles courtes et signifie « tigre ».',
  },
];

export const OASIS_PREVIEW_WORDS: PathLessonCard[] = STEP1_WORDS;
export const OASIS_VOWELS_QUIZ: QuizQuestion[] = STEP1_FINAL_QUIZ;

export const ALPHABET_MAPS: AlphabetMapConfig[] = [
  {
    id: 'alpha_1',
    stepNumber: 1,
    name: 'Étape 1 · Oasis',
    shortName: 'Oasis',
    pathTitle: 'Oasis · ا ب ت ث ج ح',
    backdropKey: 'oasis',
    arabicPreview: 'ا ب ت ث ج ح',
    compactRange: 'ا–ح',
    letters: getLettersForStep(1),
    previewWords: STEP1_WORDS,
    finalQuizQuestions: STEP1_FINAL_QUIZ,
    legacyQuizId: 'prologue_quiz',
  },
  {
    id: 'alpha_2',
    stepNumber: 2,
    name: 'Étape 2 · Dunes',
    shortName: 'Dunes',
    pathTitle: 'Dunes · خ د ذ ر ز س',
    backdropKey: 'dunes',
    arabicPreview: 'خ د ذ ر ز س',
    compactRange: 'خ–س',
    letters: getLettersForStep(2),
    previewWords: STEP2_WORDS,
    finalQuizQuestions: STEP2_FINAL_QUIZ,
  },
  {
    id: 'alpha_3',
    stepNumber: 3,
    name: 'Étape 3 · Caverne',
    shortName: 'Caverne',
    pathTitle: 'Caverne · ش ص ض ط ظ ع',
    backdropKey: 'caverne',
    arabicPreview: 'ش ص ض ط ظ ع',
    compactRange: 'ش–ع',
    letters: getLettersForStep(3),
    previewWords: STEP3_WORDS,
    finalQuizQuestions: STEP3_FINAL_QUIZ,
  },
  {
    id: 'alpha_4',
    stepNumber: 4,
    name: 'Étape 4 · Palais 1',
    shortName: 'Palais 1',
    pathTitle: 'Palais 1 · غ ف ق ك ل م',
    backdropKey: 'palais',
    arabicPreview: 'غ ف ق ك ل م',
    compactRange: 'غ–م',
    letters: getLettersForStep(4),
    previewWords: STEP4_WORDS,
    finalQuizQuestions: STEP4_FINAL_QUIZ,
  },
  {
    id: 'alpha_5',
    stepNumber: 5,
    name: 'Étape 5 · Palais 2',
    shortName: 'Palais 2',
    pathTitle: 'Palais 2 · ن هـ و ي',
    backdropKey: 'palais_etoile',
    arabicPreview: 'ن هـ و ي',
    compactRange: 'ن–ي',
    letters: getLettersForStep(5),
    previewWords: STEP5_WORDS,
    finalQuizQuestions: STEP5_FINAL_QUIZ,
  },
];

function buildAlphabetMapStages(map: AlphabetMapConfig): LearningPathStage[] {
  const letters = map.letters;
  const itemIds = letters
    .map((l) => l.masteryItemId)
    .filter((id): id is string => Boolean(id));
  const badgeLetter = letters.find((l) => l.key !== 'alif') ?? letters[0];
  const countLabel = `${letters.length} lettres`;

  return [
    {
      id: `${map.id}_1`,
      chapterId: map.id,
      levelNumber: 1,
      title: 'Lettres de base',
      arabicBadge: `${letters[0].displayArabic ?? letters[0].arabic} ${letters[1].displayArabic ?? letters[1].arabic}`,
      subtitle: `${countLabel} · Forme isolée`,
      ruleBanner: `Forme isolée, nom et prononciation des ${letters.length} lettres.`,
      itemIds,
      cards: buildStageCardsForLetters(letters, map.id, '', 'isolated'),
      miniQuiz: buildMiniQuizForStage(letters, 'isolated'),
    },
    {
      id: `${map.id}_2`,
      chapterId: map.id,
      levelNumber: 2,
      title: 'Accent Fatha',
      arabicBadge: `${badgeLetter.arabic}\u064E`,
      subtitle: 'Voyelle courte « a »',
      ruleBanner: 'Fatha (ـَ) au-dessus de la lettre = son « a ».',
      itemIds,
      cards: buildStageCardsForLetters(letters, map.id, '\u064E', 'fatha'),
      miniQuiz: buildMiniQuizForStage(letters, 'fatha'),
    },
    {
      id: `${map.id}_3`,
      chapterId: map.id,
      levelNumber: 3,
      title: 'Accent Kasra',
      arabicBadge: `${badgeLetter.arabic}\u0650`,
      subtitle: 'Voyelle courte « i »',
      ruleBanner: 'Kasra (ـِ) en dessous de la lettre = son « i ».',
      itemIds,
      cards: buildStageCardsForLetters(letters, map.id, '\u0650', 'kasra'),
      miniQuiz: buildMiniQuizForStage(letters, 'kasra'),
    },
    {
      id: `${map.id}_4`,
      chapterId: map.id,
      levelNumber: 4,
      title: 'Accent Damma',
      arabicBadge: `${badgeLetter.arabic}\u064F`,
      subtitle: 'Voyelle courte « ou »',
      ruleBanner: 'Damma (ـُ) au-dessus de la lettre = son « ou ».',
      itemIds,
      cards: buildStageCardsForLetters(letters, map.id, '\u064F', 'damma'),
      miniQuiz: buildMiniQuizForStage(letters, 'damma'),
    },
    {
      id: `${map.id}_5`,
      chapterId: map.id,
      levelNumber: 5,
      title: 'Quiz final',
      arabicBadge: '★',
      subtitle: 'Mots simples & voyelles',
      ruleBanner: `Mélange les ${letters.length} lettres, leurs 3 accents et des mots simples !`,
      itemIds,
      cards: map.previewWords,
      quizId: map.legacyQuizId,
      useOasisQuiz: map.id === 'alpha_1',
      finalQuizQuestions: map.finalQuizQuestions,
      finalQuizTitle: `${map.name} · Quiz final`,
    },
  ];
}

const ALADIN_STAGES: LearningPathStage[] = [
  {
    id: 'aladin_1_1',
    chapterId: 'aladin_1',
    levelNumber: 1,
    title: 'Marhaba',
    arabicBadge: 'مَرْحَبًا',
    subtitle: 'Bonjour chaleureux',
    itemIds: ['phrase_marhaba'],
    miniQuiz: {
      prompt: 'Que signifie مَرْحَبًا (marhaba) ?',
      arabicDisplay: 'مَرْحَبًا',
      options: [
        { id: 'bonjour', label: 'Bonjour, salut' },
        { id: 'merci', label: 'Merci' },
        { id: 'non', label: 'Non' },
      ],
      correctOptionId: 'bonjour',
      explanation: 'مَرْحَبًا (marhaba) est une salutation chaleureuse à tout moment.',
    },
  },
  {
    id: 'aladin_1_2',
    chapterId: 'aladin_1',
    levelNumber: 2,
    title: 'As-salâm',
    arabicBadge: 'السَّلَام',
    subtitle: 'Salutation de paix',
    itemIds: ['phrase_salam'],
    miniQuiz: {
      prompt: 'Quelle est la réponse polie à السَّلَامُ عَلَيْكُمْ ?',
      arabicDisplay: 'السَّلَامُ عَلَيْكُمْ',
      options: [
        { id: 'reply', label: 'وَعَلَيْكُمُ السَّلَامُ', isArabic: true },
        { id: 'chokran', label: 'شُكْرًا', isArabic: true },
        { id: 'la', label: 'لَا', isArabic: true },
      ],
      correctOptionId: 'reply',
      explanation: "On répond par وَعَلَيْكُمُ السَّلَامُ (wa 'alaykoum as-salâm).",
    },
  },
  {
    id: 'aladin_1_3',
    chapterId: 'aladin_1',
    levelNumber: 3,
    title: 'Sabâh el-khayr',
    arabicBadge: 'صَبَاح',
    subtitle: 'Bonjour (le matin)',
    itemIds: ['phrase_sabah'],
    miniQuiz: {
      prompt: 'Comment répond-on à صَبَاحُ الْخَيْرِ ?',
      arabicDisplay: 'صَبَاحُ الْخَيْرِ',
      options: [
        { id: 'nour', label: 'صَبَاحُ النُّورِ', isArabic: true },
        { id: 'marhaba', label: 'مَرْحَبًا', isArabic: true },
        { id: 'naam', label: 'نَعَمْ', isArabic: true },
      ],
      correctOptionId: 'nour',
      explanation: 'À صَبَاحُ الْخَيْرِ, on répond صَبَاحُ النُّورِ (sabâh en-nour).',
    },
  },
  {
    id: 'aladin_1_4',
    chapterId: 'aladin_1',
    levelNumber: 4,
    title: 'Chokran · Oui/Non',
    arabicBadge: 'شُكْرًا',
    subtitle: 'Merci · na’am · lâ',
    itemIds: ['phrase_chokran', 'phrase_naam_la'],
    miniQuiz: {
      prompt: 'Comment dit-on « Merci » en arabe ?',
      options: [
        { id: 'chokran', label: 'شُكْرًا (chokran)', isArabic: false },
        { id: 'naam', label: "نَعَمْ (na'am)", isArabic: false },
        { id: 'la', label: 'لَا (lâ)', isArabic: false },
      ],
      correctOptionId: 'chokran',
      explanation: 'شُكْرًا (chokran) veut dire « merci ».',
    },
  },
  {
    id: 'aladin_1_5',
    chapterId: 'aladin_1',
    levelNumber: 5,
    title: 'Quiz de l’oasis',
    arabicBadge: '★',
    subtitle: 'Épreuve finale (3 questions)',
    itemIds: [
      'phrase_marhaba',
      'phrase_salam',
      'phrase_sabah',
      'phrase_chokran',
      'phrase_naam_la',
    ],
    quizId: 'aladin_1_quiz',
  },
];

const ALPHA_1_STAGES = buildAlphabetMapStages(ALPHABET_MAPS[0]);

export const LEARNING_PATH_STAGES: Record<PathChapterId, LearningPathStage[]> = {
  alpha_1: ALPHA_1_STAGES,
  alpha_2: buildAlphabetMapStages(ALPHABET_MAPS[1]),
  alpha_3: buildAlphabetMapStages(ALPHABET_MAPS[2]),
  alpha_4: buildAlphabetMapStages(ALPHABET_MAPS[3]),
  alpha_5: buildAlphabetMapStages(ALPHABET_MAPS[4]),
  prologue: ALPHA_1_STAGES,
  aladin_1: ALADIN_STAGES,
};

function isStageSatisfied(stage: LearningPathStage, state: PlayerState): boolean {
  if (state.completedPathStages.includes(stage.id)) {
    return true;
  }
  if (stage.quizId && state.completedQuizzes.includes(stage.quizId)) {
    return true;
  }
  if (
    !stage.cards &&
    stage.itemIds.length > 0 &&
    stage.itemIds.every((id) => (state.masteryCounts[id] ?? 0) >= MASTERY_THRESHOLD)
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves the 5 sequential stages along the winding desert path:
 * - Stages remain locked until the previous stage is succeeded (completed).
 * - First uncompleted unlocked stage is marked 'active'.
 * - Completed stages remain clickable for review.
 */
export function resolveLearningPath(
  chapterId: PathChapterId,
  state: PlayerState
): ResolvedPathStage[] {
  const stages = LEARNING_PATH_STAGES[chapterId] ?? ALPHA_1_STAGES;
  let previousCompleted = true;
  let activeAssigned = false;

  return stages.map((stage) => {
    const done = isStageSatisfied(stage, state);
    let status: PathStageStatus;

    if (done) {
      status = 'completed';
    } else if (previousCompleted && !activeAssigned) {
      status = 'active';
      activeAssigned = true;
    } else {
      status = 'locked';
    }

    previousCompleted = done;
    return { ...stage, status };
  });
}

/**
 * Resolves progression across all 5 successive alphabet desert maps (28 letters).
 * Étape N+1 unlocks automatically once all 5 levels of Étape N are completed.
 */
export function resolveAlphabetMapSummaries(state: PlayerState): AlphabetMapSummary[] {
  let previousCompleted = true;
  let activeAssigned = false;

  return ALPHABET_MAPS.map((map) => {
    const stages = resolveLearningPath(map.id, state);
    const completedLevels = stages.filter((s) => s.status === 'completed').length;
    const isCompleted = completedLevels === stages.length;

    let status: PathStageStatus;
    if (isCompleted) {
      status = 'completed';
    } else if (previousCompleted && !activeAssigned) {
      status = 'active';
      activeAssigned = true;
    } else {
      status = 'locked';
    }

    previousCompleted = isCompleted;

    return {
      id: map.id,
      stepNumber: map.stepNumber,
      name: map.name,
      shortName: map.shortName,
      pathTitle: map.pathTitle,
      backdropKey: map.backdropKey,
      arabicPreview: map.arabicPreview,
      compactRange: map.compactRange,
      letterCount: map.letters.length,
      completedLevels,
      totalLevels: stages.length,
      status,
    };
  });
}

export interface DesertBackdropSpec {
  key: DesertBackdropKey;
  stageLevel: number;
  alt: string;
}

/**
 * Selects the full-screen desert backdrop illustration:
 * - For the 5 Alphabet maps: matches the map's themed scene (Oasis, Dunes, Caverne, Palais, Palais étoilé)
 * - Otherwise selects dynamically by active/chosen stage level (1->oasis, 2->dunes, 3->caverne, 4+->palais)
 */
export function getDesertBackdropStage(
  stages: ResolvedPathStage[],
  selectedStageId?: string,
  chapterId?: PathChapterId
): DesertBackdropSpec {
  if (chapterId === 'alpha_1' || chapterId === 'prologue') {
    return { key: 'oasis', stageLevel: 1, alt: "L'oasis au coucher du soleil" };
  }
  if (chapterId === 'alpha_2') {
    return { key: 'dunes', stageLevel: 2, alt: 'Les dunes dorées et la caravane de chameaux' };
  }
  if (chapterId === 'alpha_3') {
    return { key: 'caverne', stageLevel: 3, alt: "La caverne aux trésors d'Ali Baba" };
  }
  if (chapterId === 'alpha_4') {
    return { key: 'palais', stageLevel: 4, alt: 'La cour du palais' };
  }
  if (chapterId === 'alpha_5') {
    return { key: 'palais_etoile', stageLevel: 5, alt: 'La cour du palais étoilé' };
  }

  const selectedUnlocked = selectedStageId
    ? stages.find((s) => s.id === selectedStageId && s.status !== 'locked')
    : undefined;
  const activeStage = stages.find((s) => s.status === 'active');
  const fallbackHighest = stages[stages.length - 1];
  const resolvedStage = selectedUnlocked ?? activeStage ?? fallbackHighest;
  const level = resolvedStage?.levelNumber ?? 1;

  if (level <= 1) {
    return {
      key: 'oasis',
      stageLevel: 1,
      alt: "L'oasis au coucher du soleil",
    };
  }
  if (level === 2) {
    return {
      key: 'dunes',
      stageLevel: 2,
      alt: 'Les dunes dorées et la caravane de chameaux',
    };
  }
  if (level === 3) {
    return {
      key: 'caverne',
      stageLevel: 3,
      alt: "La caverne aux trésors d'Ali Baba",
    };
  }
  return {
    key: 'palais',
    stageLevel: level,
    alt: 'La cour du palais étoilé',
  };
}
