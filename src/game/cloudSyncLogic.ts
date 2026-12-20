import { computeRank, getProgressScore, MAX_ENERGY, MAX_POWER_USES, PlayerState, RankName } from './engine.ts';

export const CLOUD_SCHEMA_VERSION = 1;

export interface CloudProgressPayload {
  schemaVersion: number;
  updatedAt: number;
  hasOnboarded: boolean;
  hero: {
    name: string;
    avatarId: string;
    robeColorId: string;
  };
  coins: number;
  stars: number;
  rank: RankName;
  progressScore: number;
  energy: number;
  maxEnergy: number;
  // 1. Alphabet progress (28 letters & harakat)
  completedPathStages: string[];
  masteryCounts: Record<string, number>;
  tracedLetters: string[];
  completedQuizzes: string[];
  writingErrorsByLetter: Record<string, number>;
  writingReviewRound: number;
  failedReviewWords: string[];
  insufficientHeartsStages: string[];
  // 2. Story chapters ("Le Conte de la Lampe Merveilleuse")
  completedChapters: string[];
  // 3. Magic artifacts & items collected
  ownedShopItems: string[];
  equippedShopItems: string[];
  powers: {
    eye: { unlocked: boolean; uses: number; maxUses: number };
    tongue: { unlocked: boolean; uses: number; maxUses: number };
  };
  shopPowerCharges?: Record<string, number>;
  collectedArtifactIds: string[];
  dailyReviewCoins: { date: string; earned: number };
  showReadingHints: boolean;
}

export interface ProgressSummaryCounts {
  alphabetStagesDone: number;
  chaptersDone: number;
  artifactsCollected: number;
  stars: number;
  progressScore: number;
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter((v) => typeof v === 'string' && v.length > 0))).sort();
}

function mergeMaxNumericMap(
  localMap: Record<string, number> = {},
  remoteMap: Record<string, number> = {}
): Record<string, number> {
  const result: Record<string, number> = {};
  const keys = new Set([...Object.keys(localMap), ...Object.keys(remoteMap)]);
  for (const key of keys) {
    const a = Number(localMap[key]) || 0;
    const b = Number(remoteMap[key]) || 0;
    result[key] = Math.max(0, a, b);
  }
  return result;
}

export function getCollectedArtifactIds(state: PlayerState): string[] {
  const ids: string[] = [...state.ownedShopItems];
  if (state.powers.eye.unlocked) ids.push('power_eye');
  if (state.powers.tongue.unlocked) ids.push('power_tongue');
  if (state.completedChapters.includes('aladin_3')) ids.push('artifact_lamp_ch3');
  if (state.completedChapters.includes('aladin_5')) ids.push('artifact_royal_seal_ch5');
  if (state.completedChapters.includes('aladin_7')) ids.push('artifact_supreme_trophy_ch7');
  return uniqueSorted(ids);
}

/**
 * Computes a monotonic star score across alphabet stages, story chapters,
 * and collected magical artifacts.
 */
export function computeTotalStars(state: PlayerState): number {
  const stageStars = uniqueSorted(state.completedPathStages).length;
  const chapterStars = uniqueSorted(state.completedChapters).length * 2;
  const artifactStars = getCollectedArtifactIds(state).length;
  return stageStars + chapterStars + artifactStars;
}

export function getProgressSummaryCounts(state: PlayerState): ProgressSummaryCounts {
  return {
    alphabetStagesDone: uniqueSorted(state.completedPathStages).length,
    chaptersDone: uniqueSorted(state.completedChapters).length,
    artifactsCollected: getCollectedArtifactIds(state).length,
    stars: computeTotalStars(state),
    progressScore: getProgressScore(state),
  };
}

export function buildCloudProgressPayload(
  state: PlayerState,
  now: number = Date.now()
): CloudProgressPayload {
  const safeName =
    typeof state.hero.name === 'string' && state.hero.name.trim().length > 0
      ? state.hero.name.trim().slice(0, 24)
      : 'Voyageur';

  return {
    schemaVersion: CLOUD_SCHEMA_VERSION,
    updatedAt: now,
    hasOnboarded: Boolean(state.hasOnboarded),
    hero: {
      name: safeName,
      avatarId: state.hero.avatarId || 'layla',
      robeColorId: state.hero.robeColorId || 'indigo',
    },
    coins: Math.max(0, Math.floor(Number(state.coins) || 0)),
    stars: computeTotalStars(state),
    rank: computeRank(state).rank,
    progressScore: getProgressScore(state),
    energy: Math.max(0, Math.min(state.maxEnergy || MAX_ENERGY, Math.floor(state.energy))),
    maxEnergy: state.maxEnergy || MAX_ENERGY,
    completedPathStages: uniqueSorted(state.completedPathStages),
    masteryCounts: mergeMaxNumericMap(state.masteryCounts, {}),
    tracedLetters: uniqueSorted(state.tracedLetters),
    completedQuizzes: uniqueSorted(state.completedQuizzes),
    writingErrorsByLetter: mergeMaxNumericMap(state.writingErrorsByLetter, {}),
    writingReviewRound: Math.max(1, Math.floor(Number(state.writingReviewRound) || 1)),
    failedReviewWords: uniqueSorted(state.failedReviewWords),
    insufficientHeartsStages: uniqueSorted(state.insufficientHeartsStages ?? []),
    completedChapters: uniqueSorted(state.completedChapters),
    ownedShopItems: uniqueSorted(state.ownedShopItems),
    equippedShopItems: uniqueSorted(state.equippedShopItems),
    powers: {
      eye: {
        unlocked: Boolean(state.powers.eye.unlocked),
        uses: Math.max(0, Math.min(MAX_POWER_USES, Number(state.powers.eye.uses) || 0)),
        maxUses: MAX_POWER_USES,
      },
      tongue: {
        unlocked: Boolean(state.powers.tongue.unlocked),
        uses: Math.max(0, Math.min(MAX_POWER_USES, Number(state.powers.tongue.uses) || 0)),
        maxUses: MAX_POWER_USES,
      },
    },
    shopPowerCharges: mergeMaxNumericMap(state.shopPowerCharges ?? {}, {}),
    collectedArtifactIds: getCollectedArtifactIds(state),
    dailyReviewCoins: {
      date: typeof state.dailyReviewCoins?.date === 'string' ? state.dailyReviewCoins.date : '',
      earned: Math.max(0, Number(state.dailyReviewCoins?.earned) || 0),
    },
    showReadingHints: Boolean(state.showReadingHints),
  };
}

/**
 * Deterministic fingerprint used to skip redundant Firestore writes when
 * progress hasn't meaningfully changed (ignores updatedAt timestamp).
 */
export function getProgressSyncFingerprint(state: PlayerState): string {
  const payload = buildCloudProgressPayload(state, 0);
  return JSON.stringify(payload);
}

/**
 * Lossless union merge between localStorage state and remote Firestore state.
 * Guarantees that connecting from a second device or signing in after playing
 * locally never erases unlocked alphabet stages, story chapters, coins, or artifacts.
 */
export function mergePlayerStates(
  local: PlayerState,
  remote: Partial<CloudProgressPayload> | null | undefined
): PlayerState {
  if (!remote) return local;

  const mergedStages = uniqueSorted([
    ...local.completedPathStages,
    ...(Array.isArray(remote.completedPathStages) ? remote.completedPathStages : []),
  ]);
  const completedStageSet = new Set(mergedStages);

  const mergedChapters = uniqueSorted([
    ...local.completedChapters,
    ...(Array.isArray(remote.completedChapters) ? remote.completedChapters : []),
  ]);

  const mergedQuizzes = uniqueSorted([
    ...local.completedQuizzes,
    ...(Array.isArray(remote.completedQuizzes) ? remote.completedQuizzes : []),
  ]);

  const mergedTraced = uniqueSorted([
    ...local.tracedLetters,
    ...(Array.isArray(remote.tracedLetters) ? remote.tracedLetters : []),
  ]);

  const mergedOwned = uniqueSorted([
    ...local.ownedShopItems,
    ...(Array.isArray(remote.ownedShopItems) ? remote.ownedShopItems : []),
  ]);
  const ownedSet = new Set(mergedOwned);

  const mergedEquipped = uniqueSorted([
    ...local.equippedShopItems,
    ...(Array.isArray(remote.equippedShopItems) ? remote.equippedShopItems : []),
  ]).filter((id) => ownedSet.has(id));

  const mergedInsufficient = uniqueSorted([
    ...(local.insufficientHeartsStages ?? []),
    ...(Array.isArray(remote.insufficientHeartsStages) ? remote.insufficientHeartsStages : []),
  ]).filter((id) => !completedStageSet.has(id));

  const mergedMastery = mergeMaxNumericMap(local.masteryCounts, remote.masteryCounts);
  const mergedWritingErrors = mergeMaxNumericMap(
    local.writingErrorsByLetter,
    remote.writingErrorsByLetter
  );

  const mergedFailedWords = uniqueSorted([
    ...local.failedReviewWords,
    ...(Array.isArray(remote.failedReviewWords) ? remote.failedReviewWords : []),
  ]);

  // Daily review coins: prefer the more recent date, or max earned on same date.
  const localDate = local.dailyReviewCoins?.date ?? '';
  const remoteDate = remote.dailyReviewCoins?.date ?? '';
  const mergedDailyReview =
    localDate > remoteDate
      ? local.dailyReviewCoins
      : remoteDate > localDate
      ? {
          date: remoteDate,
          earned: Math.max(0, Number(remote.dailyReviewCoins?.earned) || 0),
        }
      : {
          date: localDate,
          earned: Math.max(
            Number(local.dailyReviewCoins?.earned) || 0,
            Number(remote.dailyReviewCoins?.earned) || 0
          ),
        };

  // Hero profile: prefer a customized hero over default "Voyageur", otherwise local.
  const localIsCustom = local.hasOnboarded && local.hero.name !== 'Voyageur';
  const remoteHeroValid =
    remote.hero && typeof remote.hero.name === 'string' && remote.hero.name.trim().length > 0;
  const remoteIsCustom = Boolean(remote.hasOnboarded && remoteHeroValid && remote.hero!.name !== 'Voyageur');

  const mergedHero =
    !localIsCustom && remoteIsCustom
      ? {
          name: remote.hero!.name.trim().slice(0, 24),
          avatarId: remote.hero!.avatarId || local.hero.avatarId,
          robeColorId: remote.hero!.robeColorId || local.hero.robeColorId,
        }
      : local.hero;

  const eyeUnlocked = Boolean(local.powers.eye.unlocked || remote.powers?.eye?.unlocked);
  const tongueUnlocked = Boolean(local.powers.tongue.unlocked || remote.powers?.tongue?.unlocked);
  const maxEnergy = Math.max(local.maxEnergy || MAX_ENERGY, Number(remote.maxEnergy) || MAX_ENERGY);

  return {
    ...local,
    hasOnboarded: Boolean(local.hasOnboarded || remote.hasOnboarded),
    hero: mergedHero,
    coins: Math.max(Number(local.coins) || 0, Number(remote.coins) || 0),
    energy: Math.max(
      0,
      Math.min(maxEnergy, Math.max(Number(local.energy) || 0, Number(remote.energy) || 0))
    ),
    maxEnergy,
    masteryCounts: mergedMastery,
    tracedLetters: mergedTraced,
    completedQuizzes: mergedQuizzes,
    completedChapters: mergedChapters,
    completedPathStages: mergedStages,
    powers: {
      eye: {
        unlocked: eyeUnlocked,
        uses: eyeUnlocked
          ? Math.max(
              0,
              Math.min(
                MAX_POWER_USES,
                Math.max(Number(local.powers.eye.uses) || 0, Number(remote.powers?.eye?.uses) || 0)
              )
            )
          : 0,
        maxUses: MAX_POWER_USES,
      },
      tongue: {
        unlocked: tongueUnlocked,
        uses: tongueUnlocked
          ? Math.max(
              0,
              Math.min(
                MAX_POWER_USES,
                Math.max(
                  Number(local.powers.tongue.uses) || 0,
                  Number(remote.powers?.tongue?.uses) || 0
                )
              )
            )
          : 0,
        maxUses: MAX_POWER_USES,
      },
    },
    shopPowerCharges: mergeMaxNumericMap(
      local.shopPowerCharges ?? {},
      remote.shopPowerCharges ?? {}
    ),
    ownedShopItems: mergedOwned,
    equippedShopItems: mergedEquipped,
    showReadingHints:
      typeof local.showReadingHints === 'boolean'
        ? local.showReadingHints
        : Boolean(remote.showReadingHints ?? true),
    writingErrorsByLetter: mergedWritingErrors,
    writingReviewRound: Math.max(
      1,
      Number(local.writingReviewRound) || 1,
      Number(remote.writingReviewRound) || 1
    ),
    dailyReviewCoins: mergedDailyReview,
    failedReviewWords: mergedFailedWords,
    insufficientHeartsStages: mergedInsufficient,
  };
}
