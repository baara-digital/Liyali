export interface ComicBubble {
  id: string;
  speaker: 'seller' | 'stranger' | 'hero';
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
  speechText: string;
  isCorrect: boolean;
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
    title: 'Page 3 · L’étranger des dunes',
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
      "Ce soir, je te raconte l'histoire d'Aladin, un garçon pauvre mais rêveur.",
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
      arabic: 'صَبَاحُ الْخَيْرِ !',
      transliteration: 'sabâh el-khayr',
      french: 'Bonjour (le matin)',
      speechText: 'صَبَاحُ الْخَيْرِ',
      tailDirection: 'left',
    },
  },
  p4: {
    id: 'p4',
    number: 4,
    pageIndex: 1,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Comment lui réponds-tu ?',
    choices: [
      {
        id: 'A',
        arabic: 'صَبَاحُ النُّورِ',
        transliteration: 'sabâh en-nour',
        speechText: 'صَبَاحُ النُّورِ',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'شُكْرًا',
        transliteration: 'chokran',
        speechText: 'شُكْرًا',
        isCorrect: false,
      },
      {
        id: 'C',
        arabic: 'لَا',
        transliteration: 'lâ',
        speechText: 'لَا',
        isCorrect: false,
      },
    ],
  },
  p5: {
    id: 'p5',
    number: 5,
    pageIndex: 1,
    size: 'medium',
    // Content dynamically rendered based on sellerChoice ('A' vs wrong)
  },
  p6: {
    id: 'p6',
    number: 6,
    pageIndex: 1,
    size: 'wide',
    narration: "Au loin, un étranger s'approche.",
    bubble: {
      id: 'b_p6',
      speaker: 'stranger',
      kind: 'speech',
      arabic: 'السَّلَامُ عَلَيْكُمْ',
      transliteration: "as-salâmou 'alaykoum",
      french: 'La paix soit sur vous.',
      speechText: 'السَّلَامُ عَلَيْكُمْ',
      tailDirection: 'right',
    },
  },
  p7: {
    id: 'p7',
    number: 7,
    pageIndex: 2,
    size: 'medium',
    choicePrompt: 'À toi de jouer · Comment lui réponds-tu ?',
    choices: [
      {
        id: 'A',
        arabic: 'وَعَلَيْكُمُ السَّلَامُ',
        transliteration: "wa 'alaykoum as-salâm",
        speechText: 'وَعَلَيْكُمُ السَّلَامُ',
        isCorrect: true,
      },
      {
        id: 'B',
        arabic: 'مَرْحَبًا',
        transliteration: 'marhaba',
        speechText: 'مَرْحَبًا',
        isCorrect: false,
      },
      {
        id: 'C',
        arabic: 'لَا',
        transliteration: 'lâ',
        speechText: 'لَا',
        isCorrect: false,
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
    narration: 'Mais cet homme cache un secret... Rendez-vous demain, au chapitre 2.',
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

  // If the currently exposed panel is p4 and sellerChoice isn't 'A', player must pick 'A' before advancing past p5
  if (lastRevealedId === 'p4' && state.sellerChoice === null) {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p4' };
  }
  if (lastRevealedId === 'p5' && state.sellerChoice !== 'A') {
    return { canRevealNextPanel: false, canGoNextPage: false, blockedByChoicePanel: 'p4' };
  }
  if (lastRevealedId === 'p7' && state.strangerChoice === null) {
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
  const currRevealed = state.revealedCountByPage[1] ?? 1;
  return {
    ...state,
    sellerChoice: choice,
    // Immediately reveal panel 5 reaction when player picks any choice on p4
    revealedCountByPage: {
      ...state.revealedCountByPage,
      1: Math.max(currRevealed, 2),
    },
  };
}

export function applyStrangerChoice(
  state: ComicReaderState,
  choice: 'A' | 'B' | 'C'
): { nextState: ComicReaderState; awardCoins: number } {
  const currRevealed = state.revealedCountByPage[2] ?? 1;
  const shouldAward = choice === 'A' && !state.strangerRewarded;
  return {
    awardCoins: shouldAward ? 5 : 0,
    nextState: {
      ...state,
      strangerChoice: choice,
      strangerRewarded: state.strangerRewarded || choice === 'A',
      revealedCountByPage: {
        ...state.revealedCountByPage,
        2: Math.max(currRevealed, 2),
      },
    },
  };
}
