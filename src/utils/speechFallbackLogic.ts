export interface VoiceCandidate {
  lang: string;
  name?: string;
  localService?: boolean;
}

/**
 * Selects the best available Arabic voice for Web Speech API fallback.
 * Preference order:
 * 1. Exact `ar-SA` (Saudi Arabic / Modern Standard Arabic)
 * 2. Any `ar-*` regional Arabic voice (prefers local voices if tied)
 * 3. Any voice whose language starts with `ar`
 */
export function pickArabicSpeechVoice<T extends VoiceCandidate>(voices: readonly T[]): T | null {
  if (!voices || voices.length === 0) return null;

  const normalized = voices.map((voice) => ({
    voice,
    lang: (voice.lang || '').trim().toLowerCase().replace(/_/g, '-'),
  }));

  const exactSaudiLocal = normalized.find((v) => v.lang === 'ar-sa' && v.voice.localService);
  if (exactSaudiLocal) return exactSaudiLocal.voice;

  const exactSaudi = normalized.find((v) => v.lang === 'ar-sa');
  if (exactSaudi) return exactSaudi.voice;

  const anyArabicLocal = normalized.find((v) => v.lang.startsWith('ar-') && v.voice.localService);
  if (anyArabicLocal) return anyArabicLocal.voice;

  const anyArabicRegion = normalized.find((v) => v.lang.startsWith('ar-'));
  if (anyArabicRegion) return anyArabicRegion.voice;

  const anyArabic = normalized.find((v) => v.lang === 'ar' || v.lang.startsWith('ar'));
  return anyArabic ? anyArabic.voice : null;
}

/**
 * Returns the recommended speechSynthesis playback rate for Arabic learning.
 */
export function getArabicFallbackRate(slow: boolean): number {
  return slow ? 0.65 : 0.92;
}

/**
 * Returns true if an HTTP status from `/api/tts` indicates the backend TTS
 * endpoint is absent or unconfigured (e.g., static hosting on GitHub Pages)
 * so the client should fall back immediately to `speechSynthesis` in `ar-SA`
 * for the rest of the session.
 */
export function shouldRememberServerTtsUnavailable(status: number): boolean {
  return status === 404 || status === 405 || status === 501 || status === 503;
}
