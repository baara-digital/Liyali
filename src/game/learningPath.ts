import { QuizQuestion } from '../data/content';
import { MASTERY_THRESHOLD, PlayerState } from './engine';

export type PathChapterId = 'prologue' | 'aladin_1';
export type PathStageStatus = 'completed' | 'active' | 'locked';

export interface PathLessonCard {
  id: string;
  arabic: string;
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
  /** Dedicated 6-tile cards when stage teaches the 6-letter vowel group */
  cards?: PathLessonCard[];
  quizId?: 'prologue_quiz' | 'aladin_1_quiz';
  useOasisQuiz?: boolean;
  miniQuiz?: PathMiniQuiz;
}

export interface ResolvedPathStage extends LearningPathStage {
  status: PathStageStatus;
}

export interface BaseLetterSpec {
  key: string;
  arabic: string;
  speechName: string;
  name: string;
  sound: string;
  description: string;
  masteryItemId?: string;
}

/**
 * Progressive 6-letter group chosen so every letter supports all 3 short vowels
 * cleanly and forms real, 100% decodable Arabic words in Level 5.
 */
export const SIX_LETTER_GROUP: BaseLetterSpec[] = [
  {
    key: 'ba',
    arabic: 'ب',
    speechName: 'بَاء',
    name: 'bâ',
    sound: 'b',
    description: 'Forme de bateau avec 1 point en dessous.',
    masteryItemId: 'letter_ba',
  },
  {
    key: 'ta',
    arabic: 'ت',
    speechName: 'تَاء',
    name: 'tâ',
    sound: 't',
    description: 'Même bateau avec 2 points au-dessus.',
    masteryItemId: 'letter_ta',
  },
  {
    key: 'tha',
    arabic: 'ث',
    speechName: 'ثَاء',
    name: 'thâ',
    sound: 'th',
    description: 'Bateau avec 3 points en triangle au-dessus (« think »).',
    masteryItemId: 'letter_tha',
  },
  {
    key: 'noun',
    arabic: 'ن',
    speechName: 'نُون',
    name: 'noun',
    sound: 'n',
    description: 'Bol profond avec 1 point au-dessus.',
    masteryItemId: 'letter_noun',
  },
  {
    key: 'mim',
    arabic: 'م',
    speechName: 'مِيم',
    name: 'mîm',
    sound: 'm',
    description: 'Petite boucle ronde prolongée vers le bas.',
  },
  {
    key: 'ra',
    arabic: 'ر',
    speechName: 'رَاء',
    name: 'râ',
    sound: 'r',
    description: 'Croissant fluide qui glisse sous la ligne (« r » roulé).',
  },
];

function buildVowelCards(
  vowelMark: '' | '\u064E' | '\u0650' | '\u064F',
  vowelMode: 'isolated' | 'fatha' | 'kasra' | 'damma'
): PathLessonCard[] {
  return SIX_LETTER_GROUP.map((letter) => {
    if (vowelMode === 'isolated') {
      return {
        id: `path_iso_${letter.key}`,
        arabic: letter.arabic,
        speechText: letter.speechName,
        transliteration: letter.name,
        shortLabel: letter.name,
        meaningOrRule: `${letter.name} — son « ${letter.sound} »`,
        description: letter.description,
        masteryItemId: letter.masteryItemId,
      };
    }

    const combined = `${letter.arabic}${vowelMark}`;
    const vowelInfo =
      vowelMode === 'fatha'
        ? { suffix: 'a', rule: 'Fatha (ـَ) au-dessus = son « a »', label: 'Fatha' }
        : vowelMode === 'kasra'
        ? { suffix: 'i', rule: 'Kasra (ـِ) en dessous = son « i »', label: 'Kasra' }
        : { suffix: 'ou', rule: 'Damma (ـُ) au-dessus = son « ou »', label: 'Damma' };

    const syllable = `${letter.sound}${vowelInfo.suffix}`;
    return {
      id: `path_${vowelMode}_${letter.key}`,
      arabic: combined,
      speechText: combined,
      transliteration: syllable,
      shortLabel: syllable,
      meaningOrRule: `${letter.name} + ${vowelInfo.label} → « ${syllable} »`,
      description: `${vowelInfo.rule} · avec ${letter.arabic} (${letter.name}).`,
      masteryItemId: letter.masteryItemId,
    };
  });
}

export const OASIS_PREVIEW_WORDS: PathLessonCard[] = [
  {
    id: 'oasis_word_nabata',
    arabic: 'نَبَتَ',
    speechText: 'نَبَتَ',
    transliteration: 'nabata',
    shortLabel: 'nabata',
    meaningOrRule: 'نَبَتَ (na-ba-ta) = Germer, pousser',
    description: 'Formé de نَ + بَ + تَ uniquement avec la Fatha.',
    masteryItemId: 'word_nabat',
  },
  {
    id: 'oasis_word_namirou',
    arabic: 'نَمِرُ',
    speechText: 'نَمِرُ',
    transliteration: 'namirou',
    shortLabel: 'namirou',
    meaningOrRule: 'نَمِرُ (na-mi-rou) = Tigre',
    description: 'Réunit les 3 accents : Fatha (نَ) + Kasra (مِ) + Damma (رُ).',
  },
  {
    id: 'oasis_word_thamarou',
    arabic: 'ثَمَرُ',
    speechText: 'ثَمَرُ',
    transliteration: 'thamarou',
    shortLabel: 'thamarou',
    meaningOrRule: 'ثَمَرُ (tha-ma-rou) = Fruit',
    description: 'Formé de ثَ + مَ + رُ avec Fatha et Damma.',
  },
  {
    id: 'oasis_word_tamarou',
    arabic: 'تَمَرُ',
    speechText: 'تَمَرُ',
    transliteration: 'tamarou',
    shortLabel: 'tamarou',
    meaningOrRule: 'تَمَرُ (ta-ma-rou) = Datte',
    description: 'Formé de تَ + مَ + رُ — le trésor des palmiers de l’oasis.',
  },
];

export const OASIS_VOWELS_QUIZ: QuizQuestion[] = [
  {
    id: 'ovq_1',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ba', 'letter_ta'],
    type: 'audio_choice',
    prompt: 'Écoute le nom de la lettre isolée. Laquelle entends-tu ?',
    speechText: 'مِيم',
    transliterationHint: 'mîm — son « m »',
    frenchHint: 'Petite boucle ronde prolongée vers le bas',
    options: [
      { id: 'م', label: 'م', isArabic: true, transliteration: 'mîm' },
      { id: 'ر', label: 'ر', isArabic: true, transliteration: 'râ' },
      { id: 'ن', label: 'ن', isArabic: true, transliteration: 'noun' },
      { id: 'ب', label: 'ب', isArabic: true, transliteration: 'bâ' },
    ],
    correctOptionId: 'م',
    explanation: 'م (mîm) donne le son « m ».',
  },
  {
    id: 'ovq_2',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_tha'],
    type: 'choice',
    prompt: 'Avec la Fatha (ـَ) au-dessus, comment se prononce رَ ?',
    arabicDisplay: 'رَ',
    arabicVocalized: 'رَ',
    speechText: 'رَ',
    transliterationHint: 'râ + Fatha (son « a »)',
    frenchHint: 'La Fatha donne toujours le son « a »',
    options: [
      { id: 'ra', label: 'ra' },
      { id: 'ri', label: 'ri' },
      { id: 'rou', label: 'rou' },
    ],
    correctOptionId: 'ra',
    explanation: 'رَ réunit ر (râ) et la Fatha (ـَ) : on lit « ra ».',
  },
  {
    id: 'ovq_3',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ba'],
    type: 'choice',
    prompt: 'Quelle syllabe porte la Kasra (ـِ) et se lit « bi » ?',
    transliterationHint: 'Kasra = petit trait en dessous (« i »)',
    frenchHint: 'Cherche le trait placé sous ب',
    options: [
      { id: 'بَ', label: 'بَ', isArabic: true, transliteration: 'ba' },
      { id: 'بِ', label: 'بِ', isArabic: true, transliteration: 'bi' },
      { id: 'بُ', label: 'بُ', isArabic: true, transliteration: 'bou' },
    ],
    correctOptionId: 'بِ',
    explanation: 'بِ porte la Kasra (ـِ) en dessous et se prononce « bi ».',
  },
  {
    id: 'ovq_4',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ta'],
    type: 'choice',
    prompt: 'Quel son donne la Damma (ـُ) au-dessus de تُ ?',
    arabicDisplay: 'تُ',
    arabicVocalized: 'تُ',
    speechText: 'تُ',
    transliterationHint: 'tâ + Damma (son « ou »)',
    frenchHint: 'La Damma est la petite boucle au-dessus',
    options: [
      { id: 'ta', label: 'ta' },
      { id: 'ti', label: 'ti' },
      { id: 'tou', label: 'tou' },
    ],
    correctOptionId: 'tou',
    explanation: 'تُ porte une Damma (ـُ) : elle se lit « tou ».',
  },
  {
    id: 'ovq_5',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_noun'],
    type: 'audio_choice',
    prompt: 'Écoute cette syllabe avec Damma (« mou »). Laquelle correspond ?',
    speechText: 'مُ',
    transliterationHint: 'mîm + Damma (ـُ)',
    frenchHint: 'Petite boucle (Damma) au-dessus de م',
    options: [
      { id: 'مَ', label: 'مَ', isArabic: true, transliteration: 'ma' },
      { id: 'مِ', label: 'مِ', isArabic: true, transliteration: 'mi' },
      { id: 'مُ', label: 'مُ', isArabic: true, transliteration: 'mou' },
    ],
    correctOptionId: 'مُ',
    explanation: 'مُ associe م (m) et Damma (ـُ = ou) → « mou ».',
  },
  {
    id: 'ovq_6',
    quizId: 'prologue_quiz',
    targetItemIds: ['word_nabat'],
    type: 'choice',
    prompt: 'Lis ce mot simple de droite à gauche (نَ + بَ + تَ) :',
    arabicDisplay: 'نَبَتَ',
    arabicVocalized: 'نَبَتَ',
    speechText: 'نَبَتَ',
    transliterationHint: 'na · ba · ta (germer / pousser)',
    frenchHint: 'Trois Fatha successives sur ن, ب et ت',
    options: [
      { id: 'nabata', label: 'nabata (pousser)' },
      { id: 'namirou', label: 'namirou (tigre)' },
      { id: 'tamarou', label: 'tamarou (datte)' },
    ],
    correctOptionId: 'nabata',
    explanation: 'نَبَتَ se lit na-ba-ta (« germer / pousser »).',
  },
  {
    id: 'ovq_7',
    quizId: 'prologue_quiz',
    targetItemIds: ['word_bint', 'letter_noun'],
    type: 'choice',
    prompt: 'Ce mot mélange Fatha, Kasra et Damma (نَ + مِ + رُ). Comment se lit-il ?',
    arabicDisplay: 'نَمِرُ',
    arabicVocalized: 'نَمِرُ',
    speechText: 'نَمِرُ',
    transliterationHint: 'na · mi · rou',
    frenchHint: 'n+a, m+i, r+ou (tigre)',
    options: [
      { id: 'namirou', label: 'namirou (tigre)' },
      { id: 'namara', label: 'namara' },
      { id: 'nimarou', label: 'nimarou' },
    ],
    correctOptionId: 'namirou',
    explanation: 'نَ (na) + مِ (mi) + رُ (rou) = namirou (« tigre »).',
  },
  {
    id: 'ovq_8',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_tha', 'word_ibn'],
    type: 'audio_choice',
    prompt: 'Écoute le mot « thamarou » (fruit). Quel mot arabe correspond ?',
    speechText: 'ثَمَرُ',
    transliterationHint: 'tha (ثَ) · ma (مَ) · rou (رُ)',
    frenchHint: 'Commence par ث (3 points au-dessus)',
    options: [
      { id: 'ثَمَرُ', label: 'ثَمَرُ', isArabic: true, transliteration: 'thamarou' },
      { id: 'تَمَرُ', label: 'تَمَرُ', isArabic: true, transliteration: 'tamarou' },
      { id: 'نَبَتَ', label: 'نَبَتَ', isArabic: true, transliteration: 'nabata' },
    ],
    correctOptionId: 'ثَمَرُ',
    explanation: 'ثَمَرُ (tha-ma-rou) commence par ث (3 points) et signifie « fruit ».',
  },
];

export const LEARNING_PATH_STAGES: Record<PathChapterId, LearningPathStage[]> = {
  prologue: [
    {
      id: 'prologue_1',
      chapterId: 'prologue',
      levelNumber: 1,
      title: 'Les 6 lettres',
      arabicBadge: 'ب ت',
      subtitle: 'Forme isolée, nom & son',
      ruleBanner: 'Forme isolée : nom et son pur des 6 lettres.',
      itemIds: ['letter_ba', 'letter_ta', 'letter_tha', 'letter_noun'],
      cards: buildVowelCards('', 'isolated'),
      miniQuiz: {
        prompt: 'Laquelle de ces lettres se prononce « mîm » (son « m ») ?',
        options: [
          { id: 'mim', label: 'م', isArabic: true },
          { id: 'ra', label: 'ر', isArabic: true },
          { id: 'ba', label: 'ب', isArabic: true },
        ],
        correctOptionId: 'mim',
        explanation: 'م (mîm) forme une petite boucle descendante et donne le son « m ».',
      },
    },
    {
      id: 'prologue_2',
      chapterId: 'prologue',
      levelNumber: 2,
      title: 'Accent Fatha',
      arabicBadge: 'بَ',
      subtitle: 'Voyelle courte « a »',
      ruleBanner: 'Fatha : petit trait au-dessus = son « a ».',
      itemIds: ['letter_ba', 'letter_ta', 'letter_tha', 'letter_noun'],
      cards: buildVowelCards('\u064E', 'fatha'),
      miniQuiz: {
        prompt: 'Comment se lit تَ avec la Fatha au-dessus ?',
        arabicDisplay: 'تَ',
        options: [
          { id: 'ta', label: 'ta (son « a »)' },
          { id: 'ti', label: 'ti (son « i »)' },
          { id: 'tou', label: 'tou (son « ou »)' },
        ],
        correctOptionId: 'ta',
        explanation: 'La Fatha placée au-dessus donne toujours le son « a » → تَ = « ta ».',
      },
    },
    {
      id: 'prologue_3',
      chapterId: 'prologue',
      levelNumber: 3,
      title: 'Accent Kasra',
      arabicBadge: 'بِ',
      subtitle: 'Voyelle courte « i »',
      ruleBanner: 'Kasra : petit trait en dessous = son « i ».',
      itemIds: ['letter_ba', 'letter_ta', 'letter_tha', 'letter_noun'],
      cards: buildVowelCards('\u0650', 'kasra'),
      miniQuiz: {
        prompt: 'Laquelle de ces syllabes se prononce « ni » grâce à la Kasra ?',
        options: [
          { id: 'ni', label: 'نِ', isArabic: true },
          { id: 'na', label: 'نَ', isArabic: true },
          { id: 'nou', label: 'نُ', isArabic: true },
        ],
        correctOptionId: 'ni',
        explanation: 'نِ porte le trait de la Kasra en dessous et se lit « ni ».',
      },
    },
    {
      id: 'prologue_4',
      chapterId: 'prologue',
      levelNumber: 4,
      title: 'Accent Damma',
      arabicBadge: 'بُ',
      subtitle: 'Voyelle courte « ou »',
      ruleBanner: 'Damma : petite boucle au-dessus = son « ou ».',
      itemIds: ['letter_ba', 'letter_ta', 'letter_tha', 'letter_noun'],
      cards: buildVowelCards('\u064F', 'damma'),
      miniQuiz: {
        prompt: 'Comment se lit رُ avec la Damma au-dessus ?',
        arabicDisplay: 'رُ',
        options: [
          { id: 'rou', label: 'rou (son « ou »)' },
          { id: 'ra', label: 'ra (son « a »)' },
          { id: 'ri', label: 'ri (son « i »)' },
        ],
        correctOptionId: 'rou',
        explanation: 'La Damma donne le son « ou » → رُ = « rou ».',
      },
    },
    {
      id: 'prologue_5',
      chapterId: 'prologue',
      levelNumber: 5,
      title: 'Oasis finale',
      arabicBadge: '★',
      subtitle: 'Quiz lettres, accents & mots',
      ruleBanner: 'Mélange les 6 lettres, les 3 voyelles courtes et tes premiers mots simples !',
      itemIds: [
        'letter_ba',
        'letter_ta',
        'letter_tha',
        'letter_noun',
        'word_nabat',
        'word_bint',
        'word_ibn',
      ],
      cards: OASIS_PREVIEW_WORDS,
      quizId: 'prologue_quiz',
      useOasisQuiz: true,
    },
  ],
  aladin_1: [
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
  ],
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
  const stages = LEARNING_PATH_STAGES[chapterId];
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

export type DesertBackdropKey = 'oasis' | 'dunes' | 'caverne' | 'palais';

export interface DesertBackdropSpec {
  key: DesertBackdropKey;
  stageLevel: number;
  alt: string;
}

/**
 * Selects the full-screen desert backdrop illustration matching the chosen/active stage:
 * - Étape 1 -> oasis au coucher du soleil
 * - Étape 2 -> dunes et caravane de chameaux
 * - Étape 3 -> caverne aux trésors d'Ali Baba
 * - Étape 4 et suite -> cour du palais étoilé
 */
export function getDesertBackdropStage(
  stages: ResolvedPathStage[],
  selectedStageId?: string
): DesertBackdropSpec {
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

