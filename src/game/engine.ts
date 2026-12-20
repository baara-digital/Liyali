import { LEARNING_ITEMS, QuizQuestion } from '../data/content';

export type RankName =
  | 'Voyageur'
  | 'Apprenti magicien'
  | 'Marchand'
  | 'Vizir'
  | 'Sultan';

export type PowerId = 'eye' | 'tongue';
export type JokerPowerId = 'reading' | 'translation' | 'fifty_fifty' | 'shield';

export interface HeroProfile {
  name: string;
  avatarId: string;
  robeColorId: string;
}

export interface PlayerState {
  hasOnboarded: boolean;
  hero: HeroProfile;
  coins: number;
  energy: number;
  maxEnergy: number;
  /** Correct answer count per LearningItem id. >= 2 means mastered. */
  masteryCounts: Record<string, number>;
  /** Letters traced at least once in Écriture */
  tracedLetters: string[];
  completedQuizzes: string[];
  completedChapters: string[];
  completedPathStages: string[];
  powers: {
    eye: { unlocked: boolean; uses: number; maxUses: number };
    tongue: { unlocked: boolean; uses: number; maxUses: number };
  };
  /** Remaining joker charges keyed by shop item id (e.g. shop_lamp, shop_astrolabe, shop_turban, shop_carpet) */
  shopPowerCharges?: Record<string, number>;
  ownedShopItems: string[];
  equippedShopItems: string[];
  showReadingHints: boolean;
  writingErrorsByLetter: Record<string, number>;
  writingReviewRound: number;
  dailyReviewCoins: { date: string; earned: number };
  failedReviewWords: string[];
  /** Stage ids finished with fewer than 2 hearts in Phase 3 final exam */
  insufficientHeartsStages?: string[];
}

export const MAX_ENERGY = 5;
export const MAX_POWER_USES = 3;
export const MASTERY_THRESHOLD = 2;
export const MAX_DAILY_REVIEW_COINS = 20;
export const RECHARGE_POWER_PRICE = 5;
export const STORAGE_KEY = 'layali_save_v1';

export const AVAILABLE_CHAPTER_IDS = [
  'aladin_1',
  'aladin_2',
  'aladin_3',
  'aladin_4',
  'aladin_5',
  'aladin_6',
  'aladin_7',
] as const;

export const ALL_ALPHABET_STAGE_IDS: readonly string[] = [
  'alpha_1_1', 'alpha_1_2', 'alpha_1_3', 'alpha_1_4', 'alpha_1_5',
  'alpha_2_1', 'alpha_2_2', 'alpha_2_3', 'alpha_2_4', 'alpha_2_5',
  'alpha_3_1', 'alpha_3_2', 'alpha_3_3', 'alpha_3_4', 'alpha_3_5',
  'alpha_4_1', 'alpha_4_2', 'alpha_4_3', 'alpha_4_4', 'alpha_4_5',
  'alpha_5_1', 'alpha_5_2', 'alpha_5_3', 'alpha_5_4', 'alpha_5_5',
];

export const RANK_THRESHOLDS: { rank: RankName; minScore: number; subtitle: string }[] = [
  { rank: 'Voyageur', minScore: 0, subtitle: 'Premiers pas sous les étoiles' },
  { rank: 'Apprenti magicien', minScore: 20, subtitle: 'Tu déchiffres les premières clés' },
  { rank: 'Marchand', minScore: 45, subtitle: 'Tu échanges avec aisance au souk' },
  { rank: 'Vizir', minScore: 70, subtitle: 'Conseiller respecté du palais' },
  { rank: 'Sultan', minScore: 100, subtitle: 'Maître souverain des contes et des lettres' },
];

export function createInitialPlayerState(overrides?: Partial<PlayerState>): PlayerState {
  return {
    hasOnboarded: false,
    hero: {
      name: 'Voyageur',
      avatarId: 'layla',
      robeColorId: 'indigo',
    },
    coins: 0,
    energy: MAX_ENERGY,
    maxEnergy: MAX_ENERGY,
    masteryCounts: {},
    tracedLetters: [],
    completedQuizzes: [],
    completedChapters: [],
    completedPathStages: [],
    powers: {
      eye: { unlocked: false, uses: 0, maxUses: MAX_POWER_USES },
      tongue: { unlocked: false, uses: 0, maxUses: MAX_POWER_USES },
    },
    shopPowerCharges: {},
    ownedShopItems: [],
    equippedShopItems: [],
    showReadingHints: true,
    writingErrorsByLetter: {},
    writingReviewRound: 1,
    dailyReviewCoins: { date: '', earned: 0 },
    failedReviewWords: [],
    insufficientHeartsStages: [],
    ...overrides,
  };
}

export function getMasteredItemIds(masteryCounts: Record<string, number>): string[] {
  return Object.entries(masteryCounts)
    .filter(([, count]) => count >= MASTERY_THRESHOLD)
    .map(([id]) => id);
}

/**
 * Monotonic progression percentage (0..100) across the full curriculum:
 * all 5 alphabet steps (25 stages) + all 7 story chapters of "Le Conte de la Lampe Merveilleuse".
 * Never depends on coins and never decreases.
 */
export function getProgressScore(state: PlayerState): number {
  const completedAlphabetStageCount = ALL_ALPHABET_STAGE_IDS.filter((id) =>
    state.completedPathStages.includes(id)
  ).length;
  const completedChapterCount = AVAILABLE_CHAPTER_IDS.filter((id) =>
    state.completedChapters.includes(id)
  ).length;
  const totalAvailable = ALL_ALPHABET_STAGE_IDS.length + AVAILABLE_CHAPTER_IDS.length;
  if (totalAvailable <= 0) return 0;
  return Math.min(
    100,
    Math.round(((completedAlphabetStageCount + completedChapterCount) / totalAvailable) * 100)
  );
}

export function computeRank(state: PlayerState): {
  rank: RankName;
  subtitle: string;
  nextRank: RankName | null;
  currentScore: number;
  nextThreshold: number | null;
  progressPercent: number;
} {
  const score = getProgressScore(state);
  let currentIdx = 0;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (score >= RANK_THRESHOLDS[i].minScore) {
      currentIdx = i;
    }
  }
  const current = RANK_THRESHOLDS[currentIdx];
  const next = RANK_THRESHOLDS[currentIdx + 1] ?? null;
  const progressPercent = next
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(((score - current.minScore) / (next.minScore - current.minScore)) * 100)
        )
      )
    : 100;

  return {
    rank: current.rank,
    subtitle: current.subtitle,
    nextRank: next ? next.rank : null,
    currentScore: score,
    nextThreshold: next ? next.minScore : null,
    progressPercent,
  };
}

export function spendEnergy(state: PlayerState, amount = 1): { nextState: PlayerState; ok: boolean } {
  if (state.energy < amount) {
    return { nextState: state, ok: false };
  }
  return {
    nextState: {
      ...state,
      energy: Math.max(0, state.energy - amount),
    },
    ok: true,
  };
}

export function addEnergy(state: PlayerState, amount: number): PlayerState {
  return {
    ...state,
    energy: Math.min(state.maxEnergy, state.energy + amount),
  };
}

export function usePower(state: PlayerState, powerId: PowerId): { nextState: PlayerState; ok: boolean } {
  const power = state.powers[powerId];
  if (!power.unlocked || power.uses <= 0) {
    return { nextState: state, ok: false };
  }
  return {
    nextState: {
      ...state,
      powers: {
        ...state.powers,
        [powerId]: {
          ...power,
          uses: power.uses - 1,
        },
      },
    },
    ok: true,
  };
}

export function applyQuizCompletion(
  state: PlayerState,
  quizId: 'prologue_quiz' | 'aladin_1_quiz'
): {
  nextState: PlayerState;
  coinsAwarded: number;
  unlockedPower: PowerId | null;
} {
  const isFirstTime = !state.completedQuizzes.includes(quizId);
  const coinsAwarded = isFirstTime ? 10 : 4;
  const unlockedPower: PowerId | null =
    quizId === 'prologue_quiz' && !state.powers.eye.unlocked
      ? 'eye'
      : quizId === 'aladin_1_quiz' && !state.powers.tongue.unlocked
      ? 'tongue'
      : null;

  const eyeUnlocked = state.powers.eye.unlocked || quizId === 'prologue_quiz';
  const tongueUnlocked = state.powers.tongue.unlocked || quizId === 'aladin_1_quiz';

  const nextState: PlayerState = {
    ...state,
    coins: state.coins + coinsAwarded,
    energy: Math.min(state.maxEnergy, state.energy + 3),
    completedQuizzes: isFirstTime
      ? [...state.completedQuizzes, quizId]
      : state.completedQuizzes,
    powers: {
      eye: {
        ...state.powers.eye,
        unlocked: eyeUnlocked,
        uses: eyeUnlocked ? MAX_POWER_USES : 0,
      },
      tongue: {
        ...state.powers.tongue,
        unlocked: tongueUnlocked,
        uses: tongueUnlocked ? MAX_POWER_USES : 0,
      },
    },
  };

  return { nextState, coinsAwarded, unlockedPower };
}

export function recordCorrectItemAnswers(
  state: PlayerState,
  itemIds: string[]
): PlayerState {
  const updated = { ...state.masteryCounts };
  for (const id of itemIds) {
    updated[id] = (updated[id] ?? 0) + 1;
  }
  return {
    ...state,
    masteryCounts: updated,
  };
}

export function completePathStage(
  state: PlayerState,
  stageId: string,
  creditItemIds: string[] = []
): PlayerState {
  const alreadyCompleted = state.completedPathStages.includes(stageId);
  const nextStages = alreadyCompleted
    ? state.completedPathStages
    : [...state.completedPathStages, stageId];
  const nextInsufficient = (state.insufficientHeartsStages ?? []).filter((id) => id !== stageId);

  const nextEnergy = Math.min(state.maxEnergy, state.energy + 1);

  if (creditItemIds.length === 0) {
    return {
      ...state,
      energy: nextEnergy,
      completedPathStages: nextStages,
      insufficientHeartsStages: nextInsufficient,
    };
  }

  const nextMastery = { ...state.masteryCounts };
  if (!alreadyCompleted) {
    for (const id of creditItemIds) {
      nextMastery[id] = (nextMastery[id] ?? 0) + 1;
    }
  }

  return {
    ...state,
    energy: nextEnergy,
    completedPathStages: nextStages,
    masteryCounts: nextMastery,
    insufficientHeartsStages: nextInsufficient,
  };
}

export function recordInsufficientHeartsStage(state: PlayerState, stageId: string): PlayerState {
  const current = state.insufficientHeartsStages ?? [];
  if (current.includes(stageId)) return state;
  return {
    ...state,
    insufficientHeartsStages: [...current, stageId],
  };
}

export function purchaseShopItem(
  state: PlayerState,
  itemId: string,
  price: number
): { nextState: PlayerState; ok: boolean } {
  if (state.ownedShopItems.includes(itemId) || state.coins < price) {
    return { nextState: state, ok: false };
  }
  return {
    nextState: {
      ...state,
      coins: state.coins - price,
      ownedShopItems: [...state.ownedShopItems, itemId],
      equippedShopItems: [...state.equippedShopItems, itemId],
      shopPowerCharges: {
        ...(state.shopPowerCharges ?? {}),
        [itemId]: MAX_POWER_USES,
      },
    },
    ok: true,
  };
}

export function getShopItemCharges(state: PlayerState, itemId: string): number {
  if (!state.ownedShopItems.includes(itemId)) return 0;
  const charges = state.shopPowerCharges?.[itemId];
  if (typeof charges === 'number' && Number.isFinite(charges)) {
    return Math.max(0, Math.min(MAX_POWER_USES, Math.floor(charges)));
  }
  return MAX_POWER_USES;
}

export function rechargeShopItem(
  state: PlayerState,
  itemId: string,
  price: number = RECHARGE_POWER_PRICE
): { nextState: PlayerState; ok: boolean } {
  if (!state.ownedShopItems.includes(itemId)) {
    return { nextState: state, ok: false };
  }
  const current = getShopItemCharges(state, itemId);
  if (current >= MAX_POWER_USES || state.coins < price) {
    return { nextState: state, ok: false };
  }
  return {
    nextState: {
      ...state,
      coins: state.coins - price,
      shopPowerCharges: {
        ...(state.shopPowerCharges ?? {}),
        [itemId]: MAX_POWER_USES,
      },
    },
    ok: true,
  };
}

export function resetPlayerProgress(): PlayerState {
  return createInitialPlayerState({ hasOnboarded: true });
}

export function toggleEquipShopItem(state: PlayerState, itemId: string): PlayerState {
  if (!state.ownedShopItems.includes(itemId)) {
    return state;
  }
  const isEquipped = state.equippedShopItems.includes(itemId);
  return {
    ...state,
    equippedShopItems: isEquipped
      ? state.equippedShopItems.filter((id) => id !== itemId)
      : [...state.equippedShopItems, itemId],
  };
}

export function updateHeroAvatar(state: PlayerState, avatarId: string): PlayerState {
  return {
    ...state,
    hero: {
      ...state.hero,
      avatarId,
    },
  };
}

export function updateHeroProfile(
  state: PlayerState,
  updates: { avatarId?: string; name?: string }
): PlayerState {
  const nextName =
    typeof updates.name === 'string' && updates.name.trim().length > 0
      ? updates.name.trim().slice(0, 24)
      : state.hero.name;
  return {
    ...state,
    hero: {
      ...state.hero,
      avatarId: updates.avatarId ?? state.hero.avatarId,
      name: nextName,
    },
  };
}

/**
 * Pure quiz queue logic:
 * - Correct answer removes current question from the head of queue and increments correctCount.
 * - Wrong answer moves the current question later in the queue (at most 2 positions later, or end) so errors come back later!
 */
export interface QuizSessionState {
  queue: QuizQuestion[];
  totalInitial: number;
  answeredOnceWrong: string[];
  mistakesCount: number;
  finished: boolean;
}

export function createQuizSession(questions: QuizQuestion[]): QuizSessionState {
  return {
    queue: [...questions],
    totalInitial: questions.length,
    answeredOnceWrong: [],
    mistakesCount: 0,
    finished: questions.length === 0,
  };
}

export function stepQuizSession(
  session: QuizSessionState,
  isCorrect: boolean,
  options?: { skipWithoutReward?: boolean }
): QuizSessionState {
  if (session.finished || session.queue.length === 0) {
    return { ...session, finished: true };
  }
  const [current, ...rest] = session.queue;
  if (isCorrect || options?.skipWithoutReward) {
    return {
      ...session,
      queue: rest,
      mistakesCount: isCorrect ? session.mistakesCount : session.mistakesCount + 1,
      finished: rest.length === 0,
    };
  }
  // Re-insert the missed question later in the queue (2 steps ahead or at end)
  const insertAt = Math.min(rest.length, 2);
  const nextQueue = [...rest.slice(0, insertAt), current, ...rest.slice(insertAt)];
  return {
    ...session,
    queue: nextQueue,
    mistakesCount: session.mistakesCount + 1,
    answeredOnceWrong: session.answeredOnceWrong.includes(current.id)
      ? session.answeredOnceWrong
      : [...session.answeredOnceWrong, current.id],
    finished: false,
  };
}

export function loadPlayerState(): PlayerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPlayerState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const base = createInitialPlayerState();
    return {
      ...base,
      ...parsed,
      hero: {
        ...base.hero,
        ...(parsed.hero ?? {}),
      },
      powers: {
        eye: { ...base.powers.eye, ...(parsed.powers?.eye ?? {}) },
        tongue: { ...base.powers.tongue, ...(parsed.powers?.tongue ?? {}) },
      },
      shopPowerCharges:
        parsed.shopPowerCharges && typeof parsed.shopPowerCharges === 'object'
          ? parsed.shopPowerCharges
          : {},
      masteryCounts: parsed.masteryCounts ?? {},
      tracedLetters: parsed.tracedLetters ?? [],
      completedQuizzes: parsed.completedQuizzes ?? [],
      completedChapters: parsed.completedChapters ?? [],
      completedPathStages: parsed.completedPathStages ?? [],
      ownedShopItems: parsed.ownedShopItems ?? [],
      equippedShopItems: parsed.equippedShopItems ?? [],
      writingErrorsByLetter: parsed.writingErrorsByLetter ?? {},
      writingReviewRound:
        typeof parsed.writingReviewRound === 'number' && parsed.writingReviewRound >= 1
          ? parsed.writingReviewRound
          : 1,
      dailyReviewCoins:
        parsed.dailyReviewCoins && typeof parsed.dailyReviewCoins.date === 'string'
          ? {
              date: parsed.dailyReviewCoins.date,
              earned: Number(parsed.dailyReviewCoins.earned) || 0,
            }
          : { date: '', earned: 0 },
      failedReviewWords: parsed.failedReviewWords ?? [],
      insufficientHeartsStages: parsed.insufficientHeartsStages ?? [],
    };
  } catch {
    return createInitialPlayerState();
  }
}

export function savePlayerState(state: PlayerState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getTotalMasterableCount(): number {
  return LEARNING_ITEMS.length;
}

export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyReviewCoinsEarned(
  state: PlayerState,
  dateKey: string = getLocalDateKey()
): number {
  if (state.dailyReviewCoins.date !== dateKey) return 0;
  return Math.max(0, Math.min(MAX_DAILY_REVIEW_COINS, state.dailyReviewCoins.earned));
}

export function awardDailyReviewCoins(
  state: PlayerState,
  amount = 1,
  dateKey: string = getLocalDateKey()
): { nextState: PlayerState; awarded: number; dailyEarned: number } {
  const currentEarned = getDailyReviewCoinsEarned(state, dateKey);
  const remaining = Math.max(0, MAX_DAILY_REVIEW_COINS - currentEarned);
  const awarded = Math.min(amount, remaining);
  const dailyEarned = currentEarned + awarded;

  return {
    awarded,
    dailyEarned,
    nextState: {
      ...state,
      coins: state.coins + awarded,
      dailyReviewCoins: {
        date: dateKey,
        earned: dailyEarned,
      },
    },
  };
}

export function recordWritingLetterError(state: PlayerState, letterId: string): PlayerState {
  return {
    ...state,
    writingErrorsByLetter: {
      ...state.writingErrorsByLetter,
      [letterId]: (state.writingErrorsByLetter[letterId] ?? 0) + 1,
    },
  };
}

export function setWritingReviewRound(state: PlayerState, round: number): PlayerState {
  return {
    ...state,
    writingReviewRound: Math.max(1, round),
  };
}

export function recordFailedReviewWord(state: PlayerState, wordId: string): PlayerState {
  if (state.failedReviewWords.includes(wordId)) return state;
  return {
    ...state,
    failedReviewWords: [...state.failedReviewWords, wordId],
  };
}

export function clearFailedReviewWord(state: PlayerState, wordId: string): PlayerState {
  if (!state.failedReviewWords.includes(wordId)) return state;
  return {
    ...state,
    failedReviewWords: state.failedReviewWords.filter((id) => id !== wordId),
  };
}
