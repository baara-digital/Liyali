import { PlayerState } from './engine';
import { resolveAlphabetMapSummaries } from './learningPath';

export interface ComicBubble {
  id: string;
  speaker: 'seller' | 'stranger' | 'hero' | 'genie' | 'princess' | 'sultan' | 'fake_merchant';
  kind: 'speech' | 'thought';
  arabic: string;
  transliteration: string;
  french: string;
  speechText: string;
  tailDirection: 'left' | 'right' | 'bottom-left' | 'bottom-right';
}

export interface ComicChoiceOption {
  id: 'A' | 'B' | 'C';
  arabic: string;
  transliteration: string;
  french?: string;
  speechText: string;
  isCorrect: boolean;
  retryHint?: string;
}

export interface ComicPanelDef {
  id: string;
  number: number;
  pageIndex: number;
  size: 'grand' | 'medium' | 'closeup' | 'wide' | 'finale';
  narration?: string;
  bubble?: ComicBubble;
  choicePrompt?: string;
  choices?: ComicChoiceOption[];
}

// ============================================================================
// Mots-clés du chapitre & mini-quiz express (3 questions sans aide)
// ============================================================================

export type ChapterId = 'aladin_1' | 'aladin_2' | 'aladin_3' | 'aladin_4' | 'aladin_5' | 'aladin_6' | 'aladin_7';

export interface ChapterKeywordCard {
  id: string;
  arabic: string;
  transliteration: string;
  french: string;
  speechText: string;
}

export interface ChapterKeywordQuizOption {
  id: string;
  label: string;
  isArabic?: boolean;
}

export interface ChapterKeywordQuizQuestion {
  id: string;
  prompt: string;
  /** Arabic word displayed prominently (no transliteration/translation hint!) */
  arabicDisplay?: string;
  /** Audio clip text when player clicks Listen (optional) */
  speechText?: string;
  options: ChapterKeywordQuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface ChapterPrepConfig {
  chapterId: ChapterId;
  title: string;
  subtitle: string;
  keywords: ChapterKeywordCard[];
  quiz: ChapterKeywordQuizQuestion[];
}

export const CHAPTER_PREP_CONTENT: Record<ChapterId, ChapterPrepConfig> = {
  aladin_1: {
    chapterId: 'aladin_1',
    title: 'Chapitre 1 · Le marché de l’oasis',
    subtitle: 'Découvre ces 3 mots essentiels avant d’entrer dans le marché.',
    keywords: [
      {
        id: 'kw_c1_salam',
        arabic: 'السَّلَامُ عَلَيْكُمْ',
        transliteration: "as-salâmou 'alaykoum",
        french: 'Que la paix soit sur vous',
        speechText: 'السَّلَامُ عَلَيْكُمْ',
      },
      {
        id: 'kw_c1_tamr',
        arabic: 'تَمْر',
        transliteration: 'tamr',
        french: 'Datte',
        speechText: 'تَمْر',
      },
      {
        id: 'kw_c1_chokran',
        arabic: 'شُكْرًا',
        transliteration: 'chokran',
        french: 'Merci',
        speechText: 'شُكْرًا',
      },
    ],
    quiz: [
      {
        id: 'q_c1_1',
        prompt: 'Que signifie cette expression ?',
        arabicDisplay: 'السَّلَامُ عَلَيْكُمْ',
        speechText: 'السَّلَامُ عَلَيْكُمْ',
        options: [
          { id: 'paix', label: 'Que la paix soit sur vous' },
          { id: 'datte', label: 'Datte' },
          { id: 'merci', label: 'Merci' },
        ],
        correctOptionId: 'paix',
        explanation: 'السَّلَامُ عَلَيْكُمْ signifie « Que la paix soit sur vous ».',
      },
      {
        id: 'q_c1_2',
        prompt: 'Quel mot arabe veut dire « Datte » ?',
        options: [
          { id: 'tamr', label: 'تَمْر', isArabic: true },
          { id: 'chokran', label: 'شُكْرًا', isArabic: true },
          { id: 'salam', label: 'السَّلَامُ عَلَيْكُمْ', isArabic: true },
        ],
        correctOptionId: 'tamr',
        explanation: 'تَمْر (tamr) signifie « datte ».',
      },
      {
        id: 'q_c1_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'شُكْرًا',
        speechText: 'شُكْرًا',
        options: [
          { id: 'merci', label: 'Merci' },
          { id: 'datte', label: 'Datte' },
          { id: 'paix', label: 'Que la paix soit sur vous' },
        ],
        correctOptionId: 'merci',
        explanation: 'شُكْرًا (chokran) signifie « merci ».',
      },
    ],
  },
  aladin_2: {
    chapterId: 'aladin_2',
    title: 'Chapitre 2 · L’étranger (الْغَرِيبُ)',
    subtitle: 'Découvre ces 3 mots essentiels avant de retrouver l’étranger au puits.',
    keywords: [
      {
        id: 'kw_c2_ismi',
        arabic: 'اسْمِي',
        transliteration: 'ismî',
        french: 'Je m’appelle / Mon nom',
        speechText: 'اسْمِي',
      },
      {
        id: 'kw_c2_ab',
        arabic: 'أَب',
        transliteration: 'ab',
        french: 'Père',
        speechText: 'أَب',
      },
      {
        id: 'kw_c2_umm',
        arabic: 'أُمّ',
        transliteration: 'umm',
        french: 'Mère',
        speechText: 'أُمّ',
      },
    ],
    quiz: [
      {
        id: 'q_c2_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'اسْمِي',
        speechText: 'اسْمِي',
        options: [
          { id: 'ismi', label: 'Je m’appelle / Mon nom' },
          { id: 'ab', label: 'Père' },
          { id: 'umm', label: 'Mère' },
        ],
        correctOptionId: 'ismi',
        explanation: 'اسْمِي (ismî) signifie « mon nom / je m’appelle ».',
      },
      {
        id: 'q_c2_2',
        prompt: 'Quel mot arabe veut dire « Père » ?',
        options: [
          { id: 'ab', label: 'أَب', isArabic: true },
          { id: 'umm', label: 'أُمّ', isArabic: true },
          { id: 'ismi', label: 'اسْمِي', isArabic: true },
        ],
        correctOptionId: 'ab',
        explanation: 'أَب (ab) signifie « père ».',
      },
      {
        id: 'q_c2_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'أُمّ',
        speechText: 'أُمّ',
        options: [
          { id: 'umm', label: 'Mère' },
          { id: 'ab', label: 'Père' },
          { id: 'ismi', label: 'Je m’appelle / Mon nom' },
        ],
        correctOptionId: 'umm',
        explanation: 'أُمّ (umm) signifie « mère ».',
      },
    ],
  },
  aladin_3: {
    chapterId: 'aladin_3',
    title: 'Chapitre 3 · La grotte (الْكَهْفُ)',
    subtitle: 'Découvre ces 4 mots essentiels avant d’entrer dans la grotte.',
    keywords: [
      {
        id: 'kw_c3_ayna',
        arabic: 'أَيْنَ',
        transliteration: 'Ayna',
        french: 'Où',
        speechText: 'أَيْنَ',
      },
      {
        id: 'kw_c3_yamin',
        arabic: 'يَمِين',
        transliteration: 'Yamîn',
        french: 'Droite',
        speechText: 'يَمِين',
      },
      {
        id: 'kw_c3_yasar',
        arabic: 'يَسَار',
        transliteration: 'Yasâr',
        french: 'Gauche',
        speechText: 'يَسَار',
      },
      {
        id: 'kw_c3_uridu',
        arabic: 'أُرِيدُ',
        transliteration: 'Urîdu',
        french: 'Je veux',
        speechText: 'أُرِيدُ',
      },
    ],
    quiz: [
      {
        id: 'q_c3_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'أَيْنَ',
        speechText: 'أَيْنَ',
        options: [
          { id: 'ou', label: 'Où' },
          { id: 'droite', label: 'Droite' },
          { id: 'gauche', label: 'Gauche' },
          { id: 'veux', label: 'Je veux' },
        ],
        correctOptionId: 'ou',
        explanation: 'أَيْنَ (Ayna) signifie « Où ».',
      },
      {
        id: 'q_c3_2',
        prompt: 'Quel mot arabe veut dire « Droite » ?',
        options: [
          { id: 'yamin', label: 'يَمِين', isArabic: true },
          { id: 'yasar', label: 'يَسَار', isArabic: true },
          { id: 'ayna', label: 'أَيْنَ', isArabic: true },
          { id: 'uridu', label: 'أُرِيدُ', isArabic: true },
        ],
        correctOptionId: 'yamin',
        explanation: 'يَمِين (Yamîn) signifie « droite » (et يَسَار signifie « gauche »).',
      },
      {
        id: 'q_c3_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'أُرِيدُ',
        speechText: 'أُرِيدُ',
        options: [
          { id: 'veux', label: 'Je veux' },
          { id: 'ou', label: 'Où' },
          { id: 'droite', label: 'Droite' },
          { id: 'gauche', label: 'Gauche' },
        ],
        correctOptionId: 'veux',
        explanation: 'أُرِيدُ (Urîdu) signifie « Je veux ».',
      },
    ],
  },
  aladin_4: {
    chapterId: 'aladin_4',
    title: 'Chapitre 4 · Le génie de la lampe (جِنِّيُّ الْمِصْبَاحِ)',
    subtitle: 'Découvre ces 4 mots essentiels avant de frotter la vieille lampe.',
    keywords: [
      {
        id: 'kw_c4_khubz',
        arabic: 'خُبْز',
        transliteration: 'Khubz',
        french: 'Pain',
        speechText: 'خُبْز',
      },
      {
        id: 'kw_c4_ma',
        arabic: 'مَاء',
        transliteration: "Mâ'",
        french: 'Eau',
        speechText: 'مَاء',
      },
      {
        id: 'kw_c4_tamr',
        arabic: 'تَمْر',
        transliteration: 'Tamr',
        french: 'Dattes',
        speechText: 'تَمْر',
      },
      {
        id: 'kw_c4_thalatha',
        arabic: 'ثَلَاثَة',
        transliteration: 'Thalâtha',
        french: 'Trois',
        speechText: 'ثَلَاثَة',
      },
    ],
    quiz: [
      {
        id: 'q_c4_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'خُبْز',
        speechText: 'خُبْز',
        options: [
          { id: 'pain', label: 'Pain' },
          { id: 'eau', label: 'Eau' },
          { id: 'dattes', label: 'Dattes' },
          { id: 'trois', label: 'Trois' },
        ],
        correctOptionId: 'pain',
        explanation: 'خُبْز (Khubz) signifie « Pain ».',
      },
      {
        id: 'q_c4_2',
        prompt: 'Quel mot arabe veut dire « Eau » ?',
        options: [
          { id: 'ma', label: 'مَاء', isArabic: true },
          { id: 'khubz', label: 'خُبْز', isArabic: true },
          { id: 'tamr', label: 'تَمْر', isArabic: true },
          { id: 'thalatha', label: 'ثَلَاثَة', isArabic: true },
        ],
        correctOptionId: 'ma',
        explanation: "مَاء (Mâ') signifie « Eau ».",
      },
      {
        id: 'q_c4_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'ثَلَاثَة',
        speechText: 'ثَلَاثَة',
        options: [
          { id: 'trois', label: 'Trois' },
          { id: 'pain', label: 'Pain' },
          { id: 'eau', label: 'Eau' },
          { id: 'dattes', label: 'Dattes' },
        ],
        correctOptionId: 'trois',
        explanation: 'ثَلَاثَة (Thalâtha) signifie « Trois ».',
      },
    ],
  },
  aladin_5: {
    chapterId: 'aladin_5',
    title: 'Chapitre 5 · La princesse (الْأَمِيرَةُ)',
    subtitle: 'Découvre ces 4 mots essentiels avant d’entrer au palais royal.',
    keywords: [
      {
        id: 'kw_c5_amira',
        arabic: 'أَمِيرَة',
        transliteration: 'Amîra',
        french: 'Princesse',
        speechText: 'أَمِيرَة',
      },
      {
        id: 'kw_c5_sultan',
        arabic: 'سُلْطَان',
        transliteration: 'Sultân',
        french: 'Sultan',
        speechText: 'سُلْطَان',
      },
      {
        id: 'kw_c5_qasr',
        arabic: 'قَصْر',
        transliteration: 'Qasr',
        french: 'Palais',
        speechText: 'قَصْر',
      },
      {
        id: 'kw_c5_jamil_kabir',
        arabic: 'جَمِيل / كَبِير',
        transliteration: 'Jamîl / Kabîr',
        french: 'Beau / Grand',
        speechText: 'جَمِيل، كَبِير',
      },
    ],
    quiz: [
      {
        id: 'q_c5_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'أَمِيرَة',
        speechText: 'أَمِيرَة',
        options: [
          { id: 'princesse', label: 'Princesse' },
          { id: 'sultan', label: 'Sultan' },
          { id: 'palais', label: 'Palais' },
          { id: 'beau', label: 'Beau / Grand' },
        ],
        correctOptionId: 'princesse',
        explanation: 'أَمِيرَة (Amîra) signifie « Princesse ».',
      },
      {
        id: 'q_c5_2',
        prompt: 'Quel mot arabe veut dire « Palais » ?',
        options: [
          { id: 'qasr', label: 'قَصْر', isArabic: true },
          { id: 'sultan', label: 'سُلْطَان', isArabic: true },
          { id: 'amira', label: 'أَمِيرَة', isArabic: true },
          { id: 'jamil', label: 'جَمِيل / كَبِير', isArabic: true },
        ],
        correctOptionId: 'qasr',
        explanation: 'قَصْر (Qasr) signifie « Palais ».',
      },
      {
        id: 'q_c5_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'سُلْطَان',
        speechText: 'سُلْطَان',
        options: [
          { id: 'sultan', label: 'Sultan' },
          { id: 'princesse', label: 'Princesse' },
          { id: 'palais', label: 'Palais' },
          { id: 'beau', label: 'Beau / Grand' },
        ],
        correctOptionId: 'sultan',
        explanation: 'سُلْطَان (Sultân) signifie « Sultan ».',
      },
    ],
  },
  aladin_6: {
    chapterId: 'aladin_6',
    title: 'Chapitre 6 · Le piège (الْفَخُّ)',
    subtitle: 'Découvre ces 4 mots essentiels avant de déjouer la ruse du magicien.',
    keywords: [
      {
        id: 'kw_c6_kam',
        arabic: 'كَمْ؟',
        transliteration: 'Kam ?',
        french: 'Combien ?',
        speechText: 'كَمْ؟',
      },
      {
        id: 'kw_c6_jadid',
        arabic: 'جَدِيد',
        transliteration: 'Jadîd',
        french: 'Neuf',
        speechText: 'جَدِيد',
      },
      {
        id: 'kw_c6_qadim',
        arabic: 'قَدِيم',
        transliteration: 'Qadîm',
        french: 'Ancien',
        speechText: 'قَدِيم',
      },
      {
        id: 'kw_c6_ayna_qasr',
        arabic: 'أَيْنَ الْقَصْرُ؟',
        transliteration: 'Ayna al-qasru ?',
        french: 'Où est le palais ?',
        speechText: 'أَيْنَ الْقَصْرُ؟',
      },
    ],
    quiz: [
      {
        id: 'q_c6_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'كَمْ؟',
        speechText: 'كَمْ؟',
        options: [
          { id: 'combien', label: 'Combien ?' },
          { id: 'neuf', label: 'Neuf' },
          { id: 'ancien', label: 'Ancien' },
          { id: 'palais', label: 'Où est le palais ?' },
        ],
        correctOptionId: 'combien',
        explanation: 'كَمْ؟ (Kam ?) signifie « Combien ? ».',
      },
      {
        id: 'q_c6_2',
        prompt: 'Quel mot arabe veut dire « Neuf » ?',
        options: [
          { id: 'jadid', label: 'جَدِيد', isArabic: true },
          { id: 'qadim', label: 'قَدِيم', isArabic: true },
          { id: 'kam', label: 'كَمْ؟', isArabic: true },
          { id: 'ayna_qasr', label: 'أَيْنَ الْقَصْرُ؟', isArabic: true },
        ],
        correctOptionId: 'jadid',
        explanation: 'جَدِيد (Jadîd) signifie « Neuf ».',
      },
      {
        id: 'q_c6_3',
        prompt: 'Que veut dire ce mot ?',
        arabicDisplay: 'قَدِيم',
        speechText: 'قَدِيم',
        options: [
          { id: 'ancien', label: 'Ancien' },
          { id: 'neuf', label: 'Neuf' },
          { id: 'combien', label: 'Combien ?' },
          { id: 'palais', label: 'Palais' },
        ],
        correctOptionId: 'ancien',
        explanation: 'قَدِيم (Qadîm) signifie « Ancien ».',
      },
    ],
  },
  aladin_7: {
    chapterId: 'aladin_7',
    title: 'Chapitre 7 · Le retour (الْعَوْدَةُ)',
    subtitle: 'Apprends ces 4 derniers mots essentiels avant le grand final du conte.',
    keywords: [
      {
        id: 'kw_c7_safara',
        arabic: 'سَافَرَ',
        transliteration: 'Sâfara',
        french: 'Voyager',
        speechText: 'سَافَرَ',
      },
      {
        id: 'kw_c7_udna',
        arabic: 'عُدْنَا',
        transliteration: "'Udnâ",
        french: 'Nous sommes revenus',
        speechText: 'عُدْنَا',
      },
      {
        id: 'kw_c7_watan',
        arabic: 'الْوَطَن',
        transliteration: 'Al-watan',
        french: 'Le pays / La maison',
        speechText: 'الْوَطَن',
      },
      {
        id: 'kw_c7_shukran_jazilan',
        arabic: 'شُكْرًا جَزِيلًا',
        transliteration: 'Shukran jazîlan',
        french: 'Merci beaucoup',
        speechText: 'شُكْرًا جَزِيلًا',
      },
    ],
    quiz: [
      {
        id: 'q_c7_1',
        prompt: 'Que signifie ce mot ?',
        arabicDisplay: 'سَافَرَ',
        speechText: 'سَافَرَ',
        options: [
          { id: 'voyager', label: 'Voyager' },
          { id: 'revenus', label: 'Nous sommes revenus' },
          { id: 'pays', label: 'Le pays / La maison' },
          { id: 'merci', label: 'Merci beaucoup' },
        ],
        correctOptionId: 'voyager',
        explanation: 'سَافَرَ (Sâfara) signifie « Voyager ».',
      },
      {
        id: 'q_c7_2',
        prompt: 'Comment dit-on « Nous sommes revenus » en arabe ?',
        options: [
          { id: 'udna', label: 'عُدْنَا', isArabic: true },
          { id: 'safara', label: 'سَافَرَ', isArabic: true },
          { id: 'watan', label: 'الْوَطَن', isArabic: true },
          { id: 'merci', label: 'شُكْرًا جَزِيلًا', isArabic: true },
        ],
        correctOptionId: 'udna',
        explanation: "عُدْنَا ('Udnâ) signifie « Nous sommes revenus ».",
      },
      {
        id: 'q_c7_3',
        prompt: 'Que veut dire cette expression ?',
        arabicDisplay: 'شُكْرًا جَزِيلًا',
        speechText: 'شُكْرًا جَزِيلًا',
        options: [
          { id: 'merci', label: 'Merci beaucoup' },
          { id: 'voyager', label: 'Voyager' },
          { id: 'pays', label: 'Le pays / La maison' },
          { id: 'revenus', label: 'Nous sommes revenus' },
        ],
        correctOptionId: 'merci',
        explanation: 'شُكْرًا جَزِيلًا (Shukran jazîlan) signifie « Merci beaucoup ».',
      },
    ],
  },
};

export interface ChapterPrepQuizState {
  questionIds: string[];
  currentIndex: number;
  selectedOptionId: string | null;
  lastCorrect: boolean | null;
  completed: boolean;
}

export function createChapterPrepQuizState(chapterId: ChapterId): ChapterPrepQuizState {
  const prep = CHAPTER_PREP_CONTENT[chapterId];
  return {
    questionIds: prep.quiz.map((q) => q.id),
    currentIndex: 0,
    selectedOptionId: null,
    lastCorrect: null,
    completed: false,
  };
}

export function answerChapterPrepQuiz(
  chapterId: ChapterId,
  state: ChapterPrepQuizState,
  optionId: string
): ChapterPrepQuizState {
  if (state.completed) return state;
  const prep = CHAPTER_PREP_CONTENT[chapterId];
  const activeId = state.questionIds[state.currentIndex];
  const question = prep.quiz.find((q) => q.id === activeId);
  if (!question) return state;

  const isCorrect = optionId === question.correctOptionId;
  return {
    ...state,
    selectedOptionId: optionId,
    lastCorrect: isCorrect,
  };
}

export function advanceChapterPrepQuiz(state: ChapterPrepQuizState): ChapterPrepQuizState {
  if (state.completed || state.lastCorrect === null) return state;

  if (!state.lastCorrect) {
    // Allow immediate retry on the same question so every word is retained before entering the story
    return {
      ...state,
      selectedOptionId: null,
      lastCorrect: null,
    };
  }

  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= state.questionIds.length) {
    return {
      ...state,
      selectedOptionId: null,
      lastCorrect: null,
      completed: true,
    };
  }

  return {
    ...state,
    currentIndex: nextIndex,
    selectedOptionId: null,
    lastCorrect: null,
  };
}

// ============================================================================
// Chapitre 1 : Le marché de l'oasis
// ============================================================================

export const CHAPTER_1_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · L’oasis à l’aube',
    panelIds: ['p1', 'p2', 'p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · Le vendeur de l’oasis',
    panelIds: ['p4', 'p5', 'p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · La datte d’or',
    panelIds: ['p7', 'p8', 'p9'],
  },
];

export const CHAPTER_1_PANELS: Record<string, ComicPanelDef> = {
  p1: {
    id: 'p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      "Ce soir, je te raconte Le Conte de la Lampe Merveilleuse — et c'est toi qui en es le héros !",
  },
  p2: {
    id: 'p2',
    number: 2,
    pageIndex: 0,
    size: 'medium',
    narration:
      "Un matin, tu traverses le marché de l'oasis. Parmi la foule, un voyageur au turban bleu attire ton regard.",
  },
  p3: {
    id: 'p3',
    number: 3,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_p3',
      speaker: 'seller',
      kind: 'speech',
      arabic: 'السَّلَامُ عَلَيْكُمْ!',
      transliteration: "as-salâmou 'alaykoum !",
      french: 'Que la paix soit sur vous !',
      speechText: 'السَّلَامُ عَلَيْكُمْ',
      tailDirection: 'left',
    },
  },
  p4: {
    id: 'p4',
    number: 4,
    pageIndex: 1,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Réponds au marchand :',
    choices: [
      {
        id: 'A',
        arabic: 'وَعَلَيْكُمُ السَّلَامُ',
        transliteration: "wa 'alaykoum as-salâm",
        french: 'Et sur vous la paix !',
        speechText: 'وَعَلَيْكُمُ السَّلَامُ',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'شُكْرًا',
        transliteration: 'chokran',
        french: 'Merci',
        speechText: 'شُكْرًا',
        isCorrect: false,
        retryHint: "شُكْرًا veut dire « Merci ». Pour répondre au salut, choisis وَعَلَيْكُمُ السَّلَامُ !",
      },
      {
        id: 'C',
        arabic: 'تَمْر',
        transliteration: 'tamr',
        french: 'Datte',
        speechText: 'تَمْر',
        isCorrect: false,
        retryHint: "تَمْر veut dire « Datte ». Réponds d'abord au salut avec وَعَلَيْكُمُ السَّلَامُ !",
      },
    ],
  },
  p5: {
    id: 'p5',
    number: 5,
    pageIndex: 1,
    size: 'medium',
    // Content dynamically rendered based on sellerChoice ('A' -> تَمْرٌ؟ vs retry)
  },
  p6: {
    id: 'p6',
    number: 6,
    pageIndex: 1,
    size: 'wide',
    narration: "Au loin, l'étranger au turban bleu s'approche de l'étal.",
  },
  p7: {
    id: 'p7',
    number: 7,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'Le marchand te tend une datte (تَمْرٌ؟). Comment réponds-tu ?',
    choices: [
      {
        id: 'A',
        arabic: 'نَعَمْ، شُكْرًا!',
        transliteration: "na'am, chokran !",
        french: 'Oui, merci !',
        speechText: 'نَعَمْ، شُكْرًا',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'لَا',
        transliteration: 'lâ',
        french: 'Non',
        speechText: 'لَا',
        isCorrect: false,
        retryHint: "لَا veut dire « Non ». Accepte poliment la datte avec نَعَمْ، شُكْرًا !",
      },
      {
        id: 'C',
        arabic: 'السَّلَامُ عَلَيْكُمْ',
        transliteration: "as-salâmou 'alaykoum",
        french: 'Bonjour',
        speechText: 'السَّلَامُ عَلَيْكُمْ',
        isCorrect: false,
        retryHint: "C'est le bonjour du début ! Ici, accepte poliment avec نَعَمْ، شُكْرًا !",
      },
    ],
  },
  p8: {
    id: 'p8',
    number: 8,
    pageIndex: 2,
    size: 'medium',
    // Content dynamically rendered based on strangerChoice
  },
  p9: {
    id: 'p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration: 'Mais cet homme cache un secret... Rendez-vous au chapitre 2 !',
  },
};

export interface ComicReaderState {
  currentPage: number;
  unlockedPages: number[];
  /** Number of panels currently revealed on the active page (1..panelIds.length) */
  revealedCountByPage: Record<number, number>;
  sellerChoice: 'A' | 'B' | 'C' | null;
  strangerChoice: 'A' | 'B' | 'C' | null;
  strangerRewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialComicState(): ComicReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    sellerChoice: null,
    strangerChoice: null,
    strangerRewarded: false,
    chapterCompleted: false,
  };
}

export function canAdvanceCurrentPage(state: ComicReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'p4' | 'p7' | null;
} {
  const page = CHAPTER_1_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'p4' && state.sellerChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p4' };
  }
  if (lastRevealedId === 'p5' && state.sellerChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p4' };
  }
  if (lastRevealedId === 'p7' && state.strangerChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p7' };
  }
  if (lastRevealedId === 'p8' && state.strangerChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p7' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_1_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextPanel(state: ComicReaderState): ComicReaderState {
  const check = canAdvanceCurrentPage(state);
  if (!check.canRevealNextPanel) return state;
  const page = CHAPTER_1_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];

  return {
    ...state,
    revealedCountByPage: {
      ...state.revealedCountByPage,
      [state.currentPage]: nextCount,
    },
    chapterCompleted: state.chapterCompleted || revealedPanelId === 'p9',
  };
}

export function applySellerChoice(
  state: ComicReaderState,
  choice: 'A' | 'B' | 'C'
): ComicReaderState {
  return {
    ...state,
    sellerChoice: choice,
  };
}

export function applyStrangerChoice(
  state: ComicReaderState,
  choice: 'A' | 'B' | 'C'
): { nextState: ComicReaderState; awardCoins: number } {
  const shouldAward = choice === 'A' && !state.strangerRewarded;
  return {
    awardCoins: shouldAward ? 5 : 0,
    nextState: {
      ...state,
      strangerChoice: choice,
      strangerRewarded: state.strangerRewarded || choice === 'A',
    },
  };
}

// ============================================================================
// Chapitre 2 : L'étranger (الْغَرِيبُ)
// ============================================================================

export const CHAPTER_2_ID = 'aladin_2' as const;
export const CHAPTER_2_REWARD_COINS = 10;

export function isChapter2Unlocked(state: PlayerState): boolean {
  const step1 = resolveAlphabetMapSummaries(state).find((m) => m.id === 'alpha_1');
  return step1?.status === 'completed';
}

export const CHAPTER_2_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · Près du puits de l’oasis',
    panelIds: ['c2_p1', 'c2_p2', 'c2_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · Un ami de ton père',
    panelIds: ['c2_p4', 'c2_p5', 'c2_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · La route des dunes',
    panelIds: ['c2_p7', 'c2_p8', 'c2_p9'],
  },
];

export const CHAPTER_2_FAMILY_KEYWORD = {
  id: 'family_keyword',
  title: 'Mot-clé de la famille',
  arabic: 'أَب / أُمّ',
  transliteration: 'ab / umm',
  french: 'Père / Mère',
  detail: 'Débloqué au Chapitre 2 : L’étranger (الْغَرِيبُ)',
} as const;

export interface Chapter2ChoiceOption extends ComicChoiceOption {
  french: string;
  retryHint?: string;
}

export interface Chapter2PanelDef extends Omit<ComicPanelDef, 'choices'> {
  choices?: Chapter2ChoiceOption[];
}

export function buildChapter2Panels(heroName: string): Record<string, Chapter2PanelDef> {
  const cleanName = heroName.trim() || 'Voyageur';

  return {
    c2_p1: {
      id: 'c2_p1',
      number: 1,
      pageIndex: 0,
      size: 'grand',
      narration:
        "Après le marché, l'étranger au turban bleu t'invite près du puits de l'oasis.",
    },
    c2_p2: {
      id: 'c2_p2',
      number: 2,
      pageIndex: 0,
      size: 'closeup',
      bubble: {
        id: 'b_c2_p2',
        speaker: 'stranger',
        kind: 'speech',
        arabic: 'مَا اسْمُكَ؟',
        transliteration: 'Mâ ismuka ?',
        french: "Comment t'appelles-tu ?",
        speechText: 'مَا اسْمُكَ؟',
        tailDirection: 'left',
      },
    },
    c2_p3: {
      id: 'c2_p3',
      number: 3,
      pageIndex: 0,
      size: 'medium',
      choicePrompt: 'À toi de jouer · Réponds à l’étranger :',
      choices: [
        {
          id: 'A',
          arabic: `اسْمِي ${cleanName}`,
          transliteration: `Ismî ${cleanName}`,
          french: `Je m'appelle ${cleanName}`,
          speechText: `اسْمِي ${cleanName}`,
          isCorrect: true,
        },
        {
          id: 'B',
          arabic: 'شُكْرًا',
          transliteration: 'chokran',
          french: 'Merci',
          speechText: 'شُكْرًا',
          isCorrect: false,
          retryHint: 'شُكْرًا veut dire « Merci ». Réponds avec اسْمِي !',
        },
        {
          id: 'C',
          arabic: 'تَمْر',
          transliteration: 'tamr',
          french: 'Datte',
          speechText: 'تَمْر',
          isCorrect: false,
          retryHint: 'تَمْر veut dire « Datte ». Réponds plutôt avec اسْمِي !',
        },
      ],
    },
    c2_p4: {
      id: 'c2_p4',
      number: 4,
      pageIndex: 1,
      size: 'closeup',
      bubble: {
        id: 'b_c2_p4',
        speaker: 'stranger',
        kind: 'speech',
        arabic: 'أَنَا صَدِيقُ أَبِيكَ!',
        transliteration: 'Anâ sadîqu abîka !',
        french: 'Je suis un ami de ton père !',
        speechText: 'أَنَا صَدِيقُ أَبِيكَ!',
        tailDirection: 'left',
      },
    },
    c2_p5: {
      id: 'c2_p5',
      number: 5,
      pageIndex: 1,
      size: 'medium',
      narration:
        'Il te parle avec émotion de ta famille et demande des nouvelles de ta mère.',
    },
    c2_p6: {
      id: 'c2_p6',
      number: 6,
      pageIndex: 1,
      size: 'closeup',
      bubble: {
        id: 'b_c2_p6',
        speaker: 'stranger',
        kind: 'speech',
        arabic: 'كَيْفَ أُمُّكَ؟',
        transliteration: 'Kayfa ummuka ?',
        french: 'Comment va ta mère ?',
        speechText: 'كَيْفَ أُمُّكَ؟',
        tailDirection: 'right',
      },
    },
    c2_p7: {
      id: 'c2_p7',
      number: 7,
      pageIndex: 2,
      size: 'medium',
      choicePrompt: 'À toi de jouer · Réponds à « كَيْفَ أُمُّكَ؟ » :',
      choices: [
        {
          id: 'A',
          arabic: 'أُمِّي بِخَيْرٍ',
          transliteration: 'Ummî bikhayrin',
          french: 'Ma mère va bien',
          speechText: 'أُمِّي بِخَيْرٍ',
          isCorrect: true,
        },
        {
          id: 'B',
          arabic: 'أَبِي هُنَا',
          transliteration: 'abî hunâ',
          french: 'Mon père est ici',
          speechText: 'أَبِي هُنَا',
          isCorrect: false,
          retryHint: "أَبِي هُنَا veut dire « Mon père est ici ». Cherche la réponse avec أُمِّي !",
        },
        {
          id: 'C',
          arabic: 'مَا اسْمُكَ؟',
          transliteration: 'mâ ismuka ?',
          french: "Comment t'appelles-tu ?",
          speechText: 'مَا اسْمُكَ؟',
          isCorrect: false,
          retryHint: "مَا اسْمُكَ؟ signifie « Comment t'appelles-tu ? ». Réponds avec أُمِّي بِخَيْرٍ.",
        },
      ],
    },
    c2_p8: {
      id: 'c2_p8',
      number: 8,
      pageIndex: 2,
      size: 'wide',
      bubble: {
        id: 'b_c2_p8',
        speaker: 'stranger',
        kind: 'speech',
        arabic: 'هَيَّا إِلَى الْكُثْبَانِ!',
        transliteration: 'Hayyâ ilâ al-kuthbân !',
        french: 'Allons vers les dunes !',
        speechText: 'هَيَّا إِلَى الْكُثْبَانِ!',
        tailDirection: 'right',
      },
    },
    c2_p9: {
      id: 'c2_p9',
      number: 9,
      pageIndex: 2,
      size: 'finale',
      narration:
        "Tu acceptes la mission et prends la route des dunes. Tu gagnes +10 pièces d'or et débloques le mot-clé de la famille !",
      bubble: {
        id: 'b_c2_p9',
        speaker: 'hero',
        kind: 'speech',
        arabic: 'نَعَمْ، هَيَّا بِنَا!',
        transliteration: "Na'am, hayyâ binâ !",
        french: 'Oui, allons-y !',
        speechText: 'نَعَمْ، هَيَّا بِنَا!',
        tailDirection: 'bottom-left',
      },
    },
  };
}

export interface Chapter2ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  nameChoice: 'A' | 'B' | 'C' | null;
  motherChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter2State(alreadyCompleted = false): Chapter2ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    nameChoice: null,
    motherChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter2Page(state: Chapter2ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c2_p3' | 'c2_p7' | null;
} {
  const page = CHAPTER_2_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c2_p3' && state.nameChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c2_p3' };
  }
  if (lastRevealedId === 'c2_p7' && state.motherChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c2_p7' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_2_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter2Panel(state: Chapter2ReaderState): {
  nextState: Chapter2ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter2Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_2_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c2_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_2_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter2NameChoice(
  state: Chapter2ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter2ReaderState {
  return {
    ...state,
    nameChoice: choice,
  };
}

export function applyChapter2MotherChoice(
  state: Chapter2ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter2ReaderState {
  return {
    ...state,
    motherChoice: choice,
  };
}

// ============================================================================
// Chapitre 3 : La grotte (الْكَهْفُ)
// ============================================================================

export const CHAPTER_3_ID = 'aladin_3' as const;
export const CHAPTER_3_REWARD_COINS = 15;

export function isChapter3Unlocked(state: PlayerState): boolean {
  const step2 = resolveAlphabetMapSummaries(state).find((m) => m.id === 'alpha_2');
  return step2?.status === 'completed';
}

export const CHAPTER_3_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · L’entrée secrète',
    panelIds: ['c3_p1', 'c3_p2', 'c3_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · La salle des trésors',
    panelIds: ['c3_p4', 'c3_p5', 'c3_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · La lampe mystérieuse',
    panelIds: ['c3_p7', 'c3_p8', 'c3_p9'],
  },
];

export const CHAPTER_3_LAMP_REWARD = {
  id: 'mysterious_lamp',
  title: 'Lampe mystérieuse',
  arabic: 'الْمِصْبَاح',
  transliteration: 'Al-misbâh',
  french: 'La lampe',
  detail: 'Débloquée au Chapitre 3 : La grotte (الْكَهْفُ)',
} as const;

export const CHAPTER_3_PANELS: Record<string, Chapter2PanelDef> = {
  c3_p1: {
    id: 'c3_p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      "Au cœur des dunes, l'étranger ouvre l'entrée secrète d'une grotte mystérieuse.",
  },
  c3_p2: {
    id: 'c3_p2',
    number: 2,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c3_p2',
      speaker: 'stranger',
      kind: 'speech',
      arabic: 'ادْخُلْ!',
      transliteration: 'Udkhul !',
      french: 'Entre !',
      speechText: 'ادْخُلْ!',
      tailDirection: 'left',
    },
  },
  c3_p3: {
    id: 'c3_p3',
    number: 3,
    pageIndex: 0,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Quelle question poses-tu ?',
    choices: [
      {
        id: 'A',
        arabic: 'أَيْنَ؟',
        transliteration: 'Ayna ?',
        french: 'Où ?',
        speechText: 'أَيْنَ؟',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'اسْمِي',
        transliteration: 'Ismî',
        french: "Je m'appelle",
        speechText: 'اسْمِي',
        isCorrect: false,
        retryHint: "اسْمِي veut dire « Je m'appelle ». Demande-lui « Où ? » (أَيْنَ؟).",
      },
      {
        id: 'C',
        arabic: 'شُكْرًا',
        transliteration: 'Chokran',
        french: 'Merci',
        speechText: 'شُكْرًا',
        isCorrect: false,
        retryHint: 'شُكْرًا veut dire « Merci ». Demande plutôt « Où ? » (أَيْنَ؟).',
      },
    ],
  },
  c3_p4: {
    id: 'c3_p4',
    number: 4,
    pageIndex: 1,
    size: 'medium',
    bubble: {
      id: 'b_c3_p4',
      speaker: 'stranger',
      kind: 'speech',
      arabic: 'يَمِين، يَسَار!',
      transliteration: 'Yamîn, yasâr !',
      french: 'Droite, gauche !',
      speechText: 'يَمِين، يَسَار!',
      tailDirection: 'left',
    },
  },
  c3_p5: {
    id: 'c3_p5',
    number: 5,
    pageIndex: 1,
    size: 'wide',
    narration:
      "Tu traverses une salle remplie d'or et de fruits de pierres précieuses, jusqu'à la vieille lampe.",
  },
  c3_p6: {
    id: 'c3_p6',
    number: 6,
    pageIndex: 1,
    size: 'closeup',
    bubble: {
      id: 'b_c3_p6',
      speaker: 'stranger',
      kind: 'speech',
      arabic: 'الْمِصْبَاح!',
      transliteration: 'Al-misbâh !',
      french: 'La lampe !',
      speechText: 'الْمِصْبَاح!',
      tailDirection: 'right',
    },
  },
  c3_p7: {
    id: 'c3_p7',
    number: 7,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Que lui réponds-tu ?',
    choices: [
      {
        id: 'A',
        arabic: 'أُرِيدُ أَنْ أَخْرُجَ!',
        transliteration: 'Urîdu an akhruja !',
        french: 'Je veux sortir !',
        speechText: 'أُرِيدُ أَنْ أَخْرُجَ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'يَمِين',
        transliteration: 'Yamîn',
        french: 'Droite',
        speechText: 'يَمِين',
        isCorrect: false,
        retryHint: 'يَمِين veut dire « Droite ». Choisis la phrase avec أُرِيدُ (Je veux).',
      },
      {
        id: 'C',
        arabic: 'أَيْنَ؟',
        transliteration: 'Ayna ?',
        french: 'Où ?',
        speechText: 'أَيْنَ؟',
        isCorrect: false,
        retryHint: 'أَيْنَ؟ veut dire « Où ? ». Dis-lui plutôt que tu veux sortir (أُرِيدُ أَنْ أَخْرُجَ!).',
      },
    ],
  },
  c3_p8: {
    id: 'c3_p8',
    number: 8,
    pageIndex: 2,
    size: 'closeup',
    bubble: {
      id: 'b_c3_p8',
      speaker: 'stranger',
      kind: 'speech',
      arabic: 'ابْقَ هُنَا!',
      transliteration: 'Ibqa hunâ !',
      french: 'Reste ici !',
      speechText: 'ابْقَ هُنَا!',
      tailDirection: 'left',
    },
  },
  c3_p9: {
    id: 'c3_p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration:
      "Furieux, il scelle la grotte. Tu es enfermé dans le noir, mais tu tiens la vieille lampe ! Tu gagnes +15 pièces d'or et la Lampe mystérieuse.",
  },
};

export interface Chapter3ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  whereChoice: 'A' | 'B' | 'C' | null;
  exitChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter3State(alreadyCompleted = false): Chapter3ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    whereChoice: null,
    exitChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter3Page(state: Chapter3ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c3_p3' | 'c3_p7' | null;
} {
  const page = CHAPTER_3_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c3_p3' && state.whereChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c3_p3' };
  }
  if (lastRevealedId === 'c3_p7' && state.exitChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c3_p7' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_3_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter3Panel(state: Chapter3ReaderState): {
  nextState: Chapter3ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter3Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_3_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c3_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_3_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter3WhereChoice(
  state: Chapter3ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter3ReaderState {
  return { ...state, whereChoice: choice };
}

export function applyChapter3ExitChoice(
  state: Chapter3ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter3ReaderState {
  return { ...state, exitChoice: choice };
}

// ============================================================================
// Chapitre 4 : Le génie de la lampe (جِنِّيُّ الْمِصْبَاحِ)
// ============================================================================

export const CHAPTER_4_ID = 'aladin_4' as const;
export const CHAPTER_4_REWARD_COINS = 20;

export function isChapter4Unlocked(state: PlayerState): boolean {
  const step3 = resolveAlphabetMapSummaries(state).find((m) => m.id === 'alpha_3');
  return step3?.status === 'completed';
}

export const CHAPTER_4_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · Le réveil du génie',
    panelIds: ['c4_p1', 'c4_p2', 'c4_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · Le premier vœu',
    panelIds: ['c4_p4', 'c4_p5', 'c4_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · Libre sous les étoiles',
    panelIds: ['c4_p7', 'c4_p8', 'c4_p9'],
  },
];

export const CHAPTER_4_PANELS: Record<string, Chapter2PanelDef> = {
  c4_p1: {
    id: 'c4_p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      'Seul dans le noir, tu frottes la vieille lampe... Un tourbillon de fumée bleue et dorée jaillit soudain !',
  },
  c4_p2: {
    id: 'c4_p2',
    number: 2,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c4_p2',
      speaker: 'genie',
      kind: 'speech',
      arabic: 'أَنَا جِنِّيُّ الْمِصْبَاحِ!',
      transliteration: 'Anâ jinniyyu al-misbâh !',
      french: 'Je suis le génie de la lampe !',
      speechText: 'أَنَا جِنِّيُّ الْمِصْبَاحِ!',
      tailDirection: 'left',
    },
  },
  c4_p3: {
    id: 'c4_p3',
    number: 3,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c4_p3',
      speaker: 'genie',
      kind: 'speech',
      arabic: 'ثَلَاثَةُ أَمَانٍ!',
      transliteration: 'Thalâthatu amânin !',
      french: 'Trois vœux !',
      speechText: 'ثَلَاثَةُ أَمَانٍ!',
      tailDirection: 'right',
    },
  },
  c4_p4: {
    id: 'c4_p4',
    number: 4,
    pageIndex: 1,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Formule ton premier vœu :',
    choices: [
      {
        id: 'A',
        arabic: 'خُبْز وَ مَاء!',
        transliteration: "Khubz wa mâ' !",
        french: "Du pain et de l'eau !",
        speechText: 'خُبْز وَ مَاء!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'يَمِين وَ يَسَار',
        transliteration: 'Yamîn wa yasâr',
        french: 'Droite et gauche',
        speechText: 'يَمِين وَ يَسَار',
        isCorrect: false,
        retryHint: "يَمِين وَ يَسَار veut dire « Droite et gauche ». Demande du pain et de l'eau (خُبْز وَ مَاء!).",
      },
      {
        id: 'C',
        arabic: 'أَيْنَ أَبِي؟',
        transliteration: 'Ayna abî ?',
        french: 'Où est mon père ?',
        speechText: 'أَيْنَ أَبِي؟',
        isCorrect: false,
        retryHint: "أَيْنَ أَبِي؟ signifie « Où est mon père ? ». Demande plutôt خُبْز وَ مَاء!",
      },
    ],
  },
  c4_p5: {
    id: 'c4_p5',
    number: 5,
    pageIndex: 1,
    size: 'wide',
    narration:
      "D'un claquement de doigts, le génie fait apparaître du pain chaud, de l'eau fraîche et des dattes sucrées.",
  },
  c4_p6: {
    id: 'c4_p6',
    number: 6,
    pageIndex: 1,
    size: 'closeup',
    bubble: {
      id: 'b_c4_p6',
      speaker: 'genie',
      kind: 'speech',
      arabic: 'خُبْزٌ، مَاءٌ، وَ تَمْرٌ!',
      transliteration: "Khubzun, mâ'un, wa tamrun !",
      french: "Du pain, de l'eau et des dattes !",
      speechText: 'خُبْزٌ، مَاءٌ، وَ تَمْرٌ!',
      tailDirection: 'left',
    },
  },
  c4_p7: {
    id: 'c4_p7',
    number: 7,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Quel est ton deuxième vœu ?',
    choices: [
      {
        id: 'A',
        arabic: 'أُرِيدُ أَنْ أَخْرُجَ!',
        transliteration: 'Urîdu an akhruja !',
        french: 'Je veux sortir !',
        speechText: 'أُرِيدُ أَنْ أَخْرُجَ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'مَا اسْمُكَ؟',
        transliteration: 'Mâ ismuka ?',
        french: 'Quel est ton nom ?',
        speechText: 'مَا اسْمُكَ؟',
        isCorrect: false,
        retryHint: 'مَا اسْمُكَ؟ veut dire « Quel est ton nom ? ». Dis plutôt que tu veux sortir (أُرِيدُ أَنْ أَخْرُجَ!).',
      },
      {
        id: 'C',
        arabic: 'أُمِّي بِخَيْرٍ',
        transliteration: 'Ummî bikhayrin',
        french: 'Ma mère va bien',
        speechText: 'أُمِّي بِخَيْرٍ',
        isCorrect: false,
        retryHint: 'أُمِّي بِخَيْرٍ signifie « Ma mère va bien ». Choisis أُرِيدُ أَنْ أَخْرُجَ!',
      },
    ],
  },
  c4_p8: {
    id: 'c4_p8',
    number: 8,
    pageIndex: 2,
    size: 'closeup',
    bubble: {
      id: 'b_c4_p8',
      speaker: 'genie',
      kind: 'speech',
      arabic: 'تَمَّ ذٰلِكَ!',
      transliteration: 'Tamma dhâlika !',
      french: "C'est accompli !",
      speechText: 'تَمَّ ذٰلِكَ!',
      tailDirection: 'left',
    },
  },
  c4_p9: {
    id: 'c4_p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration:
      "En un éclair, tu te retrouves libre sous les étoiles du désert avec un coffre d'or et la lampe magique ! Tu gagnes +20 pièces d'or.",
  },
};

export interface Chapter4ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  foodChoice: 'A' | 'B' | 'C' | null;
  exitChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter4State(alreadyCompleted = false): Chapter4ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    foodChoice: null,
    exitChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter4Page(state: Chapter4ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c4_p4' | 'c4_p7' | null;
} {
  const page = CHAPTER_4_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c4_p4' && state.foodChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c4_p4' };
  }
  if (lastRevealedId === 'c4_p7' && state.exitChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c4_p7' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_4_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter4Panel(state: Chapter4ReaderState): {
  nextState: Chapter4ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter4Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_4_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c4_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_4_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter4FoodChoice(
  state: Chapter4ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter4ReaderState {
  return { ...state, foodChoice: choice };
}

export function applyChapter4ExitChoice(
  state: Chapter4ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter4ReaderState {
  return { ...state, exitChoice: choice };
}

// ============================================================================
// Chapitre 5 : La princesse (الْأَمِيرَةُ)
// ============================================================================

export const CHAPTER_5_ID = 'aladin_5' as const;
export const CHAPTER_5_REWARD_COINS = 25;

export function isChapter5Unlocked(state: PlayerState): boolean {
  const step4 = resolveAlphabetMapSummaries(state).find((m) => m.id === 'alpha_4');
  return step4?.status === 'completed';
}

export const CHAPTER_5_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · Le balcon du palais',
    panelIds: ['c5_p1', 'c5_p2', 'c5_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · Devant le Sultan',
    panelIds: ['c5_p4', 'c5_p5', 'c5_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · Le palais d’or et la fête',
    panelIds: ['c5_p7', 'c5_p8', 'c5_p9'],
  },
];

export const CHAPTER_5_ROYAL_SEAL_REWARD = {
  id: 'royal_seal',
  title: 'Sceau Royal',
  arabic: 'الْخَاتَمُ الْمَلَكِيُّ',
  transliteration: 'Al-khâtamu al-malakiyyu',
  french: 'Le Sceau Royal',
  detail: 'Débloqué au Chapitre 5 : La princesse (الْأَمِيرَةُ)',
} as const;

export const CHAPTER_5_PANELS: Record<string, Chapter2PanelDef> = {
  c5_p1: {
    id: 'c5_p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      "De retour en ville avec tes richesses, tu aperçois la fille du Sultan sur son balcon : c'est le coup de foudre !",
  },
  c5_p2: {
    id: 'c5_p2',
    number: 2,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c5_p2',
      speaker: 'princess',
      kind: 'speech',
      arabic: 'مَرْحَبًا!',
      transliteration: 'Marhaban !',
      french: 'Bienvenue !',
      speechText: 'مَرْحَبًا!',
      tailDirection: 'right',
    },
  },
  c5_p3: {
    id: 'c5_p3',
    number: 3,
    pageIndex: 0,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Que penses-tu en la voyant ?',
    choices: [
      {
        id: 'A',
        arabic: 'أَمِيرَةٌ جَمِيلَةٌ!',
        transliteration: 'Amîratun jamîlatun !',
        french: 'Une belle princesse !',
        speechText: 'أَمِيرَةٌ جَمِيلَةٌ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'خُبْزٌ وَ مَاءٌ',
        transliteration: "Khubzun wa mâ'un",
        french: "Du pain et de l'eau",
        speechText: 'خُبْزٌ وَ مَاءٌ',
        isCorrect: false,
        retryHint: "خُبْزٌ وَ مَاءٌ veut dire « Du pain et de l'eau ». Choisis أَمِيرَةٌ جَمِيلَةٌ!",
      },
      {
        id: 'C',
        arabic: 'أَيْنَ الْمِصْبَاحُ؟',
        transliteration: 'Ayna al-misbâhu ?',
        french: 'Où est la lampe ?',
        speechText: 'أَيْنَ الْمِصْبَاحُ؟',
        isCorrect: false,
        retryHint: 'أَيْنَ الْمِصْبَاحُ؟ signifie « Où est la lampe ? ». Complimente la princesse : أَمِيرَةٌ جَمِيلَةٌ!',
      },
    ],
  },
  c5_p4: {
    id: 'c5_p4',
    number: 4,
    pageIndex: 1,
    size: 'wide',
    narration:
      "Tu te rends au palais avec des coffres remplis d'or et de joyaux pour demander sa main au Sultan.",
  },
  c5_p5: {
    id: 'c5_p5',
    number: 5,
    pageIndex: 1,
    size: 'closeup',
    bubble: {
      id: 'b_c5_p5',
      speaker: 'sultan',
      kind: 'speech',
      arabic: 'أَيْنَ قَصْرُكَ الْكَبِيرُ؟',
      transliteration: 'Ayna qasruka al-kabîru ?',
      french: 'Où est ton grand palais ?',
      speechText: 'أَيْنَ قَصْرُكَ الْكَبِيرُ؟',
      tailDirection: 'left',
    },
  },
  c5_p6: {
    id: 'c5_p6',
    number: 6,
    pageIndex: 1,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Que demandes-tu au Génie ?',
    choices: [
      {
        id: 'A',
        arabic: 'أُرِيدُ قَصْرًا كَبِيرًا!',
        transliteration: 'Urîdu qasran kabîran !',
        french: 'Je veux un grand palais !',
        speechText: 'أُرِيدُ قَصْرًا كَبِيرًا!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'يَمِين وَ يَسَار',
        transliteration: 'Yamîn wa yasâr',
        french: 'Droite et gauche',
        speechText: 'يَمِين وَ يَسَار',
        isCorrect: false,
        retryHint: 'يَمِين وَ يَسَار veut dire « Droite et gauche ». Demande un grand palais : أُرِيدُ قَصْرًا كَبِيرًا!',
      },
      {
        id: 'C',
        arabic: 'أُمِّي بِخَيْرٍ',
        transliteration: 'Ummî bikhayrin',
        french: 'Ma mère va bien',
        speechText: 'أُمِّي بِخَيْرٍ',
        isCorrect: false,
        retryHint: 'أُمِّي بِخَيْرٍ signifie « Ma mère va bien ». Choisis أُرِيدُ قَصْرًا كَبِيرًا!',
      },
    ],
  },
  c5_p7: {
    id: 'c5_p7',
    number: 7,
    pageIndex: 2,
    size: 'grand',
    narration:
      "En une seule nuit, le Génie fait surgir un palais d'or et de marbre blanc en face de celui du Sultan !",
  },
  c5_p8: {
    id: 'c5_p8',
    number: 8,
    pageIndex: 2,
    size: 'closeup',
    bubble: {
      id: 'b_c5_p8',
      speaker: 'sultan',
      kind: 'speech',
      arabic: 'قَصْرٌ كَبِيرٌ وَ جَمِيلٌ!',
      transliteration: 'Qasrun kabîrun wa jamîlun !',
      french: 'Un palais grand et beau !',
      speechText: 'قَصْرٌ كَبِيرٌ وَ جَمِيلٌ!',
      tailDirection: 'left',
    },
  },
  c5_p9: {
    id: 'c5_p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration:
      "Ébloui, le Sultan accepte le mariage et célèbre une grande fête dans ton nouveau palais ! Tu gagnes +25 pièces d'or et le Sceau Royal.",
  },
};

export interface Chapter5ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  princessChoice: 'A' | 'B' | 'C' | null;
  palaceChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter5State(alreadyCompleted = false): Chapter5ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    princessChoice: null,
    palaceChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter5Page(state: Chapter5ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c5_p3' | 'c5_p6' | null;
} {
  const page = CHAPTER_5_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c5_p3' && state.princessChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c5_p3' };
  }
  if (lastRevealedId === 'c5_p6' && state.palaceChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c5_p6' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_5_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter5Panel(state: Chapter5ReaderState): {
  nextState: Chapter5ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter5Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_5_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c5_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_5_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter5PrincessChoice(
  state: Chapter5ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter5ReaderState {
  return { ...state, princessChoice: choice };
}

export function applyChapter5PalaceChoice(
  state: Chapter5ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter5ReaderState {
  return { ...state, palaceChoice: choice };
}

// ============================================================================
// Chapitre 6 : Le piège (الْفَخُّ)
// ============================================================================

export const CHAPTER_6_ID = 'aladin_6' as const;
export const CHAPTER_6_REWARD_COINS = 25;

export function isChapter6Unlocked(state: PlayerState): boolean {
  return state.completedPathStages.includes('alpha_5_3');
}

export const CHAPTER_6_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · Le faux marchand',
    panelIds: ['c6_p1', 'c6_p2', 'c6_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · L’échange fatal',
    panelIds: ['c6_p4', 'c6_p5', 'c6_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · Sur la piste magique',
    panelIds: ['c6_p7', 'c6_p8', 'c6_p9'],
  },
];

export const CHAPTER_6_PANELS: Record<string, Chapter2PanelDef> = {
  c6_p1: {
    id: 'c6_p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      'Pendant ton absence, le magicien revient déguisé en marchand devant ton palais.',
  },
  c6_p2: {
    id: 'c6_p2',
    number: 2,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c6_p2',
      speaker: 'fake_merchant',
      kind: 'speech',
      arabic: 'مَصَابِيحُ جَدِيدَةٌ بِالْقَدِيمَةِ!',
      transliteration: 'Masâbîhu jadîdatun bil-qadîmati !',
      french: 'Lampes neuves contre vieilles lampes !',
      speechText: 'مَصَابِيحُ جَدِيدَةٌ بِالْقَدِيمَةِ!',
      tailDirection: 'left',
    },
  },
  c6_p3: {
    id: 'c6_p3',
    number: 3,
    pageIndex: 0,
    size: 'medium',
    bubble: {
      id: 'b_c6_p3',
      speaker: 'princess',
      kind: 'speech',
      arabic: 'كَمْ هٰذَا الْجَدِيدُ؟',
      transliteration: 'Kam hâdhâ al-jadîdu ?',
      french: 'Combien coûte cette neuve ?',
      speechText: 'كَمْ هٰذَا الْجَدِيدُ؟',
      tailDirection: 'right',
    },
  },
  c6_p4: {
    id: 'c6_p4',
    number: 4,
    pageIndex: 1,
    size: 'closeup',
    bubble: {
      id: 'b_c6_p4',
      speaker: 'fake_merchant',
      kind: 'speech',
      arabic: 'الْمِصْبَاحُ الْقَدِيمُ فَقَطْ!',
      transliteration: 'Al-misbâhu al-qadîmu faqat !',
      french: 'Seulement la vieille lampe !',
      speechText: 'الْمِصْبَاحُ الْقَدِيمُ فَقَطْ!',
      tailDirection: 'left',
    },
  },
  c6_p5: {
    id: 'c6_p5',
    number: 5,
    pageIndex: 1,
    size: 'medium',
    narration:
      'Ignorant le secret de la vieille lampe, la princesse la lui échange avec le sourire.',
  },
  c6_p6: {
    id: 'c6_p6',
    number: 6,
    pageIndex: 1,
    size: 'wide',
    narration:
      'Aussitôt, le magicien frotte la lampe et emporte le palais et la princesse très loin dans un tourbillon !',
  },
  c6_p7: {
    id: 'c6_p7',
    number: 7,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Que cries-tu en découvrant le vide ?',
    choices: [
      {
        id: 'A',
        arabic: 'أَيْنَ الْقَصْرُ وَ الْأَمِيرَةُ؟!',
        transliteration: 'Ayna al-qasru wa al-amîratu ?!',
        french: 'Où sont le palais et la princesse ?!',
        speechText: 'أَيْنَ الْقَصْرُ وَ الْأَمِيرَةُ؟!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'قَصْرٌ جَدِيدٌ',
        transliteration: 'Qasrun jadîdun',
        french: 'Un palais neuf',
        speechText: 'قَصْرٌ جَدِيدٌ',
        isCorrect: false,
        retryHint: 'قَصْرٌ جَدِيدٌ veut dire « Un palais neuf ». Demande où sont le palais et la princesse : أَيْنَ الْقَصْرُ وَ الْأَمِيرَةُ؟!',
      },
      {
        id: 'C',
        arabic: 'خُبْزٌ وَ تَمْرٌ',
        transliteration: 'Khubzun wa tamrun',
        french: 'Du pain et des dattes',
        speechText: 'خُبْزٌ وَ تَمْرٌ',
        isCorrect: false,
        retryHint: 'خُبْزٌ وَ تَمْرٌ signifie « Du pain et des dattes ». Choisis أَيْنَ الْقَصْرُ وَ الْأَمِيرَةُ؟!',
      },
    ],
  },
  c6_p8: {
    id: 'c6_p8',
    number: 8,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Qui a enlevé le palais ?',
    choices: [
      {
        id: 'A',
        arabic: 'الْمِصْبَاحُ الْقَدِيمُ! إِنَّهُ السَّاحِرُ!',
        transliteration: 'Al-misbâhu al-qadîmu ! Innahu as-sâhiru !',
        french: "La vieille lampe ! C'est le magicien !",
        speechText: 'الْمِصْبَاحُ الْقَدِيمُ! إِنَّهُ السَّاحِرُ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'كَمْ ثَمَنُ التَّمْرِ؟',
        transliteration: 'Kam thamanu at-tamri ?',
        french: 'Combien coûtent les dattes ?',
        speechText: 'كَمْ ثَمَنُ التَّمْرِ؟',
        isCorrect: false,
        retryHint: 'كَمْ ثَمَنُ التَّمْرِ؟ veut dire « Combien coûtent les dattes ? ». Choisis الْمِصْبَاحُ الْقَدِيمُ! إِنَّهُ السَّاحِرُ!',
      },
      {
        id: 'C',
        arabic: 'مَرْحَبًا يَا سُلْطَان',
        transliteration: 'Marhaban yâ Sultân',
        french: 'Bienvenue Sultan',
        speechText: 'مَرْحَبًا يَا سُلْطَان',
        isCorrect: false,
        retryHint: 'مَرْحَبًا يَا سُلْطَان signifie « Bienvenue Sultan ». Choisis الْمِصْبَاحُ الْقَدِيمُ! إِنَّهُ السَّاحِرُ!',
      },
    ],
  },
  c6_p9: {
    id: 'c6_p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration:
      "Déterminé à sauver la princesse, tu pars à cheval sur la piste magique à travers le désert. Tu gagnes +25 pièces d'or !",
  },
};

export interface Chapter6ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  whereChoice: 'A' | 'B' | 'C' | null;
  sorcererChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter6State(alreadyCompleted = false): Chapter6ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    whereChoice: null,
    sorcererChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter6Page(state: Chapter6ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c6_p7' | 'c6_p8' | null;
} {
  const page = CHAPTER_6_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c6_p7' && state.whereChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c6_p7' };
  }
  if (lastRevealedId === 'c6_p8' && state.sorcererChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c6_p8' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_6_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter6Panel(state: Chapter6ReaderState): {
  nextState: Chapter6ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter6Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_6_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c6_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_6_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter6WhereChoice(
  state: Chapter6ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter6ReaderState {
  return { ...state, whereChoice: choice };
}

export function applyChapter6SorcererChoice(
  state: Chapter6ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter6ReaderState {
  return { ...state, sorcererChoice: choice };
}

// ============================================================================
// Chapitre 7 : Le retour (الْعَوْدَةُ)
// ============================================================================

export const CHAPTER_7_ID = 'aladin_7' as const;
export const CHAPTER_7_REWARD_COINS = 50;

export function isChapter7Unlocked(state: PlayerState): boolean {
  const step5 = resolveAlphabetMapSummaries(state).find((m) => m.id === 'alpha_5');
  return step5?.status === 'completed';
}

export const CHAPTER_7_PAGES: {
  pageIndex: number;
  title: string;
  panelIds: string[];
}[] = [
  {
    pageIndex: 0,
    title: 'Page 1 · Le palais retrouvé',
    panelIds: ['c7_p1', 'c7_p2', 'c7_p3'],
  },
  {
    pageIndex: 1,
    title: 'Page 2 · La reconquête',
    panelIds: ['c7_p4', 'c7_p5', 'c7_p6'],
  },
  {
    pageIndex: 2,
    title: 'Page 3 · Le retour triomphal',
    panelIds: ['c7_p7', 'c7_p8', 'c7_p9'],
  },
];

export const CHAPTER_7_TROPHY_REWARD = {
  id: 'supreme_trophy',
  title: 'Trophée Suprême',
  arabic: 'كَأْسُ أَلْفِ لَيْلَةٍ وَ لَيْلَةٍ',
  transliteration: "Ka'su alfi laylatin wa laylatin",
  french: 'Le Trophée Suprême des Mille et Une Nuits',
  detail: 'Débloqué à la fin du Conte de la Lampe Merveilleuse (Chapitre 7)',
} as const;

export const CHAPTER_7_PANELS: Record<string, Chapter2PanelDef> = {
  c7_p1: {
    id: 'c7_p1',
    number: 1,
    pageIndex: 0,
    size: 'grand',
    narration:
      'Après un long voyage, tu retrouves ton palais isolé au milieu des montagnes et entres secrètement.',
  },
  c7_p2: {
    id: 'c7_p2',
    number: 2,
    pageIndex: 0,
    size: 'closeup',
    bubble: {
      id: 'b_c7_p2',
      speaker: 'princess',
      kind: 'speech',
      arabic: 'الْمِصْبَاحُ مَعَ السَّاحِرِ!',
      transliteration: "Al-misbâhu ma'a as-sâhiri !",
      french: 'La lampe est avec le magicien !',
      speechText: 'الْمِصْبَاحُ مَعَ السَّاحِرِ!',
      tailDirection: 'right',
    },
  },
  c7_p3: {
    id: 'c7_p3',
    number: 3,
    pageIndex: 0,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Que réponds-tu à la princesse ?',
    choices: [
      {
        id: 'A',
        arabic: 'أُرِيدُ الْمِصْبَاحَ الْآنَ!',
        transliteration: 'Urîdu al-misbâha al-ân !',
        french: 'Je veux la lampe maintenant !',
        speechText: 'أُرِيدُ الْمِصْبَاحَ الْآنَ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'كَمْ ثَمَنُ الْقَصْرِ؟',
        transliteration: 'Kam thamanu al-qasri ?',
        french: 'Combien coûte le palais ?',
        speechText: 'كَمْ ثَمَنُ الْقَصْرِ؟',
        isCorrect: false,
        retryHint: 'كَمْ ثَمَنُ الْقَصْرِ؟ veut dire « Combien coûte le palais ? ». Choisis أُرِيدُ الْمِصْبَاحَ الْآنَ!',
      },
      {
        id: 'C',
        arabic: 'أَيْنَ التَّمْرُ؟',
        transliteration: 'Ayna at-tamru ?',
        french: 'Où sont les dattes ?',
        speechText: 'أَيْنَ التَّمْرُ؟',
        isCorrect: false,
        retryHint: 'أَيْنَ التَّمْرُ؟ signifie « Où sont les dattes ? ». Choisis أُرِيدُ الْمِصْبَاحَ الْآنَ!',
      },
    ],
  },
  c7_p4: {
    id: 'c7_p4',
    number: 4,
    pageIndex: 1,
    size: 'medium',
    narration:
      "Grâce à une potion de sommeil versée dans sa coupe, le magicien s'endort et tu récupères la vieille lampe !",
  },
  c7_p5: {
    id: 'c7_p5',
    number: 5,
    pageIndex: 1,
    size: 'closeup',
    bubble: {
      id: 'b_c7_p5',
      speaker: 'genie',
      kind: 'speech',
      arabic: 'لَبَّيْكَ يَا سَيِّدِي!',
      transliteration: 'Labbayka yâ sayyidî !',
      french: 'À tes ordres, mon maître !',
      speechText: 'لَبَّيْكَ يَا سَيِّدِي!',
      tailDirection: 'left',
    },
  },
  c7_p6: {
    id: 'c7_p6',
    number: 6,
    pageIndex: 1,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Quel ordre donnes-tu au Génie ?',
    choices: [
      {
        id: 'A',
        arabic: 'أُرِيدُ الْعَوْدَةَ إِلَى الْوَطَنِ!',
        transliteration: "Urîdu al-'awdata ilâ al-watani !",
        french: 'Je veux rentrer au pays !',
        speechText: 'أُرِيدُ الْعَوْدَةَ إِلَى الْوَطَنِ!',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'يَمِين وَ يَسَار',
        transliteration: 'Yamîn wa yasâr',
        french: 'Droite et gauche',
        speechText: 'يَمِين وَ يَسَار',
        isCorrect: false,
        retryHint: 'يَمِين وَ يَسَار veut dire « Droite et gauche ». Choisis أُرِيدُ الْعَوْدَةَ إِلَى الْوَطَنِ!',
      },
      {
        id: 'C',
        arabic: 'مَا اسْمُكَ؟',
        transliteration: 'Mâ ismuka ?',
        french: 'Quel est ton nom ?',
        speechText: 'مَا اسْمُكَ؟',
        isCorrect: false,
        retryHint: 'مَا اسْمُكَ؟ signifie « Quel est ton nom ? ». Choisis أُرِيدُ الْعَوْدَةَ إِلَى الْوَطَنِ!',
      },
    ],
  },
  c7_p7: {
    id: 'c7_p7',
    number: 7,
    pageIndex: 2,
    size: 'wide',
    narration:
      "Dans une lumière dorée éclatante, le palais retrouve sa place dans l'oasis sous les acclamations du peuple !",
  },
  c7_p8: {
    id: 'c7_p8',
    number: 8,
    pageIndex: 2,
    size: 'closeup',
    bubble: {
      id: 'b_c7_p8',
      speaker: 'princess',
      kind: 'speech',
      arabic: 'عُدْنَا! شُكْرًا جَزِيلًا!',
      transliteration: "'Udnâ ! Shukran jazîlan !",
      french: 'Nous sommes revenus ! Merci beaucoup !',
      speechText: 'عُدْنَا! شُكْرًا جَزِيلًا!',
      tailDirection: 'right',
    },
  },
  c7_p9: {
    id: 'c7_p9',
    number: 9,
    pageIndex: 2,
    size: 'finale',
    narration:
      "Félicitations ! Tu as achevé le Conte de la Lampe Merveilleuse et maîtrisé les clés de la langue arabe. Tu gagnes +50 pièces d'or et le Trophée Suprême des Mille et Une Nuits !",
  },
};

export interface Chapter7ReaderState {
  currentPage: number;
  unlockedPages: number[];
  revealedCountByPage: Record<number, number>;
  lampOrderChoice: 'A' | 'B' | 'C' | null;
  returnChoice: 'A' | 'B' | 'C' | null;
  rewarded: boolean;
  chapterCompleted: boolean;
}

export function createInitialChapter7State(alreadyCompleted = false): Chapter7ReaderState {
  return {
    currentPage: 0,
    unlockedPages: [0],
    revealedCountByPage: { 0: 1, 1: 1, 2: 1 },
    lampOrderChoice: null,
    returnChoice: null,
    rewarded: alreadyCompleted,
    chapterCompleted: false,
  };
}

export function canAdvanceChapter7Page(state: Chapter7ReaderState): {
  canRevealNextPanel: boolean;
  canGoNextPage: boolean;
  blockedByChoicePanel: 'c7_p3' | 'c7_p6' | null;
} {
  const page = CHAPTER_7_PAGES[state.currentPage];
  const revealed = state.revealedCountByPage[state.currentPage] ?? 1;
  const lastRevealedId = page.panelIds[revealed - 1];

  if (lastRevealedId === 'c7_p3' && state.lampOrderChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c7_p3' };
  }
  if (lastRevealedId === 'c7_p6' && state.returnChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'c7_p6' };
  }

  if (revealed < page.panelIds.length) {
    return { canRevealNextPanel: true, canGoNextPage: false, blockedByChoicePanel: null };
  }

  const hasNextPage = state.currentPage < CHAPTER_7_PAGES.length - 1;
  return {
    canRevealNextPanel: false,
    canGoNextPage: hasNextPage,
    blockedByChoicePanel: null,
  };
}

export function revealNextChapter7Panel(state: Chapter7ReaderState): {
  nextState: Chapter7ReaderState;
  awardCoins: number;
  justCompleted: boolean;
} {
  const check = canAdvanceChapter7Page(state);
  if (!check.canRevealNextPanel) {
    return { nextState: state, awardCoins: 0, justCompleted: false };
  }
  const page = CHAPTER_7_PAGES[state.currentPage];
  const curr = state.revealedCountByPage[state.currentPage] ?? 1;
  const nextCount = Math.min(page.panelIds.length, curr + 1);
  const revealedPanelId = page.panelIds[nextCount - 1];
  const isFinale = revealedPanelId === 'c7_p9';
  const shouldAward = isFinale && !state.rewarded;

  return {
    awardCoins: shouldAward ? CHAPTER_7_REWARD_COINS : 0,
    justCompleted: isFinale && !state.chapterCompleted,
    nextState: {
      ...state,
      revealedCountByPage: {
        ...state.revealedCountByPage,
        [state.currentPage]: nextCount,
      },
      rewarded: state.rewarded || isFinale,
      chapterCompleted: state.chapterCompleted || isFinale,
    },
  };
}

export function applyChapter7LampOrderChoice(
  state: Chapter7ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter7ReaderState {
  return { ...state, lampOrderChoice: choice };
}

export function applyChapter7ReturnChoice(
  state: Chapter7ReaderState,
  choice: 'A' | 'B' | 'C'
): Chapter7ReaderState {
  return { ...state, returnChoice: choice };
}




