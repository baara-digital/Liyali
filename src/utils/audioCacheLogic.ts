export interface TtsCacheEntry<T> {
  key: string;
  value: T;
  createdAt: number;
}

export const TTS_CACHE_VERSION = 'tts_v1';
export const MAX_TTS_TEXT_LENGTH = 240;

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

/**
 * Normalizes whitespace without stripping Arabic diacritics (harakat/tashkil),
 * so distinct vowelizations such as بَ / بِ / بُ always map to distinct audio clips.
 */
export function normalizeArabicSpeechText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function isValidArabicSpeechText(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const cleaned = normalizeArabicSpeechText(raw);
  if (!cleaned || cleaned.length > MAX_TTS_TEXT_LENGTH) return false;
  return ARABIC_CHAR_REGEX.test(cleaned);
}

/**
 * Builds a stable cache key preserving exact Arabic vowels (fatha, kasra, damma, shadda, sukun).
 */
export function buildTtsCacheKey(text: string, slow = false): string {
  const normalized = normalizeArabicSpeechText(text);
  const speed = slow ? 'slow' : 'normal';
  return `${TTS_CACHE_VERSION}::${speed}::${normalized}`;
}

/**
 * Prepares the spoken prompt sent to Gemini TTS.
 * Isolated single Arabic letters and harakat receive a gentle pedagogical cue
 * so short vowels (ـَ / ـِ / ـُ) are pronounced crisply instead of swallowed.
 */
export function formatTtsStylePrompt(text: string, slow: boolean): string {
  const normalized = normalizeArabicSpeechText(text);
  const isShortItem = normalized.length <= 6;

  if (slow) {
    return isShortItem
      ? 'Pronounce this single Arabic letter or syllable very slowly, clearly, and distinctly in Modern Standard Arabic for a beginner language learner. Emphasize its exact vowel sound (haraka) accurately without adding any extra words.'
      : 'Read this Arabic phrase or word slowly and clearly in Modern Standard Arabic for a language learner. Articulate every consonant and vowel mark (haraka) cleanly with a warm, natural voice. Do not add extra words.';
  }

  return isShortItem
    ? 'Pronounce this single Arabic letter or syllable clearly and naturally in Modern Standard Arabic for a beginner learner. Articulate its exact vowel mark (haraka) crisply without adding extra words.'
    : 'Read this Arabic text naturally and clearly in Modern Standard Arabic with a warm, engaging storyteller voice and accurate vowel pronunciation (harakat). Do not add extra words.';
}

/**
 * Evicts oldest keys when an LRU Map exceeds maxSize.
 */
export function setLruEntry<K, V>(map: Map<K, V>, key: K, value: V, maxSize: number): void {
  if (map.has(key)) {
    map.delete(key);
  }
  map.set(key, value);
  while (map.size > maxSize) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

export function getLruEntry<K, V>(map: Map<K, V>, key: K): V | undefined {
  if (!map.has(key)) return undefined;
  const val = map.get(key) as V;
  map.delete(key);
  map.set(key, val);
  return val;
}
