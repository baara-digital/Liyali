import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getArabicFallbackRate,
  pickArabicSpeechVoice,
  shouldRememberServerTtsUnavailable,
} from './speechFallbackLogic.ts';

test('pickArabicSpeechVoice prefers ar-SA, then other ar-* voices, then null', () => {
  const mixed = [
    { lang: 'fr-FR', name: 'Amélie', localService: true },
    { lang: 'ar-EG', name: 'Maged', localService: true },
    { lang: 'ar-SA', name: 'Tarik Remote', localService: false },
    { lang: 'ar-SA', name: 'Naayf Local', localService: true },
  ];
  assert.equal(pickArabicSpeechVoice(mixed)?.name, 'Naayf Local');

  const noSaudi = [
    { lang: 'en-US', name: 'Alex' },
    { lang: 'ar_AE', name: 'UAE Voice', localService: false },
  ];
  assert.equal(pickArabicSpeechVoice(noSaudi)?.name, 'UAE Voice');

  const noArabic = [
    { lang: 'fr-FR', name: 'Thomas' },
    { lang: 'en-GB', name: 'Daniel' },
  ];
  assert.equal(pickArabicSpeechVoice(noArabic), null);
  assert.equal(pickArabicSpeechVoice([]), null);
});

test('getArabicFallbackRate slows down cleanly for beginner listening', () => {
  assert.equal(getArabicFallbackRate(true), 0.65);
  assert.equal(getArabicFallbackRate(false), 0.92);
});

test('shouldRememberServerTtsUnavailable flags static hosting / missing-key responses', () => {
  assert.equal(shouldRememberServerTtsUnavailable(404), true);
  assert.equal(shouldRememberServerTtsUnavailable(405), true);
  assert.equal(shouldRememberServerTtsUnavailable(501), true);
  assert.equal(shouldRememberServerTtsUnavailable(503), true);
  assert.equal(shouldRememberServerTtsUnavailable(429), false);
  assert.equal(shouldRememberServerTtsUnavailable(500), false);
});
