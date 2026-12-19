import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTtsCacheKey,
  formatTtsStylePrompt,
  getLruEntry,
  isValidArabicSpeechText,
  normalizeArabicSpeechText,
  setLruEntry,
} from './audioCacheLogic.ts';

test('normalizeArabicSpeechText collapses whitespace without stripping harakat', () => {
  assert.equal(normalizeArabicSpeechText('  بَ   بِ \n بُ  '), 'بَ بِ بُ');
  assert.equal(normalizeArabicSpeechText('السَّلَامُ   عَلَيْكُمْ!'), 'السَّلَامُ عَلَيْكُمْ!');
});

test('isValidArabicSpeechText accepts Arabic letters, harakat, and phrases and rejects invalid inputs', () => {
  assert.equal(isValidArabicSpeechText('ا'), true);
  assert.equal(isValidArabicSpeechText('بَ'), true);
  assert.equal(isValidArabicSpeechText('شُكْرًا جَزِيلًا'), true);
  assert.equal(isValidArabicSpeechText(''), false);
  assert.equal(isValidArabicSpeechText('   '), false);
  assert.equal(isValidArabicSpeechText('hello world'), false);
  assert.equal(isValidArabicSpeechText(null), false);
  assert.equal(isValidArabicSpeechText('ا'.repeat(241)), false);
});

test('buildTtsCacheKey separates distinct harakat and speeds cleanly', () => {
  const fatha = buildTtsCacheKey('بَ', false);
  const kasra = buildTtsCacheKey('بِ', false);
  const damma = buildTtsCacheKey('بُ', false);
  const slowFatha = buildTtsCacheKey('بَ', true);

  assert.notEqual(fatha, kasra);
  assert.notEqual(fatha, damma);
  assert.notEqual(kasra, damma);
  assert.notEqual(fatha, slowFatha);
  assert.equal(buildTtsCacheKey('  بَ  ', false), fatha);
});

test('formatTtsStylePrompt distinguishes isolated letters/harakat from longer phrases and slow mode', () => {
  const shortNorm = formatTtsStylePrompt('بَ', false);
  const shortSlow = formatTtsStylePrompt('بَ', true);
  const wordNorm = formatTtsStylePrompt('السَّلَامُ عَلَيْكُمْ', false);

  assert.match(shortNorm, /single Arabic letter/i);
  assert.match(shortSlow, /very slowly/i);
  assert.match(wordNorm, /storyteller voice/i);
});

test('LRU cache helpers evict least recently used entries cleanly', () => {
  const map = new Map<string, string>();
  setLruEntry(map, 'a', '1', 2);
  setLruEntry(map, 'b', '2', 2);
  assert.equal(getLruEntry(map, 'a'), '1'); // 'a' becomes most recently used
  setLruEntry(map, 'c', '3', 2); // should evict 'b'
  assert.equal(map.has('b'), false);
  assert.equal(map.get('a'), '1');
  assert.equal(map.get('c'), '3');
});
