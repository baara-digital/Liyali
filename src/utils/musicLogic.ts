import { withBasePath } from './assetUrl.ts';

export type MusicTrackId = 'accueil' | 'apprentissage' | 'histoire';

export const DEFAULT_MUSIC_VOLUME = 0.1;
export const DEFAULT_MUSIC_VOLUME_PERCENT = 10;
export const DUCKED_MUSIC_VOLUME = 0.02;
export const MUSIC_FADE_DURATION_MS = 1000;
export const MUSIC_DUCK_FADE_MS = 220;

/**
 * Exact workspace asset paths for the 3 uploaded Arabian background tracks.
 * Note: "acceuil_58072405.mp3" matches the uploaded filename verbatim.
 */
export const MUSIC_TRACK_URLS: Record<MusicTrackId, string> = {
  accueil: withBasePath('/assets/aistudio/acceuil_58072405.mp3'),
  apprentissage: withBasePath('/assets/aistudio/apprentissage_66ba4bd9.mp3'),
  histoire: withBasePath('/assets/aistudio/histoire_db854581.mp3'),
};

export const MUSIC_TRACK_LABELS: Record<MusicTrackId, string> = {
  accueil: 'Accueil & Palais',
  apprentissage: 'Parcours du Désert',
  histoire: 'Conte de la Lampe',
};

export interface MusicScreenState {
  showCaveEntrance: boolean;
  hasOnboarded: boolean;
  activeTab: 'accueil' | 'apprendre' | 'aventure' | 'heros';
}

/**
 * Resolves which background music track belongs to the currently active screen.
 * - accueil: cave welcome, onboarding, home menu, hero profile, treasure/inventory, shop, settings
 * - apprentissage: desert learning path (5 alphabet stages, harakat, vocabulary, writing, pronunciation)
 * - histoire: the 7 chapters of "Le Conte de la Lampe Merveilleuse" and story challenges
 */
export function resolveMusicTrack(screen: MusicScreenState): MusicTrackId {
  if (screen.showCaveEntrance || !screen.hasOnboarded) {
    return 'accueil';
  }
  if (screen.activeTab === 'apprendre') {
    return 'apprentissage';
  }
  if (screen.activeTab === 'aventure') {
    return 'histoire';
  }
  return 'accueil';
}

export interface TargetVolumeParams {
  enabled: boolean;
  volumePercent: number; // 0..100
  ducked: boolean;
}

/**
 * Computes the effective audio element volume (0..1).
 * - Disabled or 0% -> 0
 * - Ducked (Arabic speech active) -> 2% (0.02), or less if user set volume below 2%
 * - Normal -> clamped user volume (default 10% -> 0.1)
 */
export function computeTargetMusicVolume(params: TargetVolumeParams): number {
  if (!params.enabled) return 0;
  const clampedPercent = Number.isFinite(params.volumePercent)
    ? Math.max(0, Math.min(100, params.volumePercent))
    : DEFAULT_MUSIC_VOLUME_PERCENT;
  const baseVolume = clampedPercent / 100;
  if (baseVolume <= 0) return 0;
  if (params.ducked) {
    return Math.min(baseVolume, DUCKED_MUSIC_VOLUME);
  }
  return baseVolume;
}

/**
 * Linear volume interpolation clamped to [0, 1].
 */
export function interpolateFadeVolume(
  fromVolume: number,
  toVolume: number,
  elapsedMs: number,
  durationMs: number
): number {
  if (durationMs <= 0) return Math.max(0, Math.min(1, toVolume));
  const progress = Math.max(0, Math.min(1, elapsedMs / durationMs));
  const value = fromVolume + (toVolume - fromVolume) * progress;
  return Math.max(0, Math.min(1, value));
}
