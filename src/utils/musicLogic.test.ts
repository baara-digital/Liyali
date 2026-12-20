import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_MUSIC_VOLUME,
  DUCKED_MUSIC_VOLUME,
  MUSIC_FADE_DURATION_MS,
  MUSIC_TRACK_URLS,
  computeTargetMusicVolume,
  interpolateFadeVolume,
  resolveMusicTrack,
} from './musicLogic.ts';

test('MUSIC_TRACK_URLS points to all 3 uploaded workspace MP3 assets', () => {
  assert.equal(MUSIC_TRACK_URLS.accueil, '/assets/aistudio/acceuil_58072405.mp3');
  assert.equal(MUSIC_TRACK_URLS.apprentissage, '/assets/aistudio/apprentissage_66ba4bd9.mp3');
  assert.equal(MUSIC_TRACK_URLS.histoire, '/assets/aistudio/histoire_db854581.mp3');
  assert.equal(MUSIC_FADE_DURATION_MS, 1000);
});

test('resolveMusicTrack maps every app screen to its contextual track', () => {
  // Welcome / Cave / Onboarding always use accueil even if tab differs
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: true, hasOnboarded: false, activeTab: 'aventure' }),
    'accueil'
  );
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: true, hasOnboarded: true, activeTab: 'apprendre' }),
    'accueil'
  );
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: false, hasOnboarded: false, activeTab: 'apprendre' }),
    'accueil'
  );

  // Main shell tabs
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: false, hasOnboarded: true, activeTab: 'accueil' }),
    'accueil'
  );
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: false, hasOnboarded: true, activeTab: 'heros' }),
    'accueil'
  );
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: false, hasOnboarded: true, activeTab: 'apprendre' }),
    'apprentissage'
  );
  assert.equal(
    resolveMusicTrack({ showCaveEntrance: false, hasOnboarded: true, activeTab: 'aventure' }),
    'histoire'
  );
});

test('computeTargetMusicVolume applies 10% default, 2% ducking, and muting', () => {
  assert.equal(DEFAULT_MUSIC_VOLUME, 0.1);
  assert.equal(DUCKED_MUSIC_VOLUME, 0.02);

  assert.equal(
    computeTargetMusicVolume({ enabled: true, volumePercent: 10, ducked: false }),
    0.1
  );
  assert.equal(
    computeTargetMusicVolume({ enabled: true, volumePercent: 10, ducked: true }),
    0.02
  );
  assert.equal(
    computeTargetMusicVolume({ enabled: true, volumePercent: 80, ducked: true }),
    0.02
  );
  assert.equal(
    computeTargetMusicVolume({ enabled: true, volumePercent: 1, ducked: true }),
    0.01
  );
  assert.equal(
    computeTargetMusicVolume({ enabled: false, volumePercent: 10, ducked: false }),
    0
  );
  assert.equal(
    computeTargetMusicVolume({ enabled: true, volumePercent: 0, ducked: false }),
    0
  );
});

test('interpolateFadeVolume ramps smoothly and clamps bounds', () => {
  assert.equal(interpolateFadeVolume(0, 0.1, 0, 1000), 0);
  assert.equal(interpolateFadeVolume(0, 0.1, 500, 1000), 0.05);
  assert.equal(interpolateFadeVolume(0, 0.1, 1000, 1000), 0.1);
  assert.equal(interpolateFadeVolume(0, 0.1, 1600, 1000), 0.1);
  assert.equal(interpolateFadeVolume(0.1, 0, 500, 1000), 0.05);
  assert.equal(interpolateFadeVolume(0.1, 0, 1200, 1000), 0);
});
