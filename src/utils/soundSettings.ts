export interface SoundSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number; // 0..100
}

export const SOUND_SETTINGS_KEY = 'layali_sound_settings_v1';

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  musicEnabled: false,
  sfxEnabled: true,
  volume: 70,
};

export function loadSoundSettings(): SoundSettings {
  try {
    if (typeof window === 'undefined') return DEFAULT_SOUND_SETTINGS;
    const raw = window.localStorage.getItem(SOUND_SETTINGS_KEY);
    if (!raw) return DEFAULT_SOUND_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SoundSettings>;
    return {
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : false,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      volume:
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 100
          ? Math.round(parsed.volume)
          : DEFAULT_SOUND_SETTINGS.volume,
    };
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
}

export function saveSoundSettings(settings: SoundSettings): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

let sharedCtx: AudioContext | null = null;
let musicInterval: number | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedCtx) {
      sharedCtx = new Ctor();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(freq: number, durationSec: number, gainPeak: number, delaySec = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

export function playSoundEffect(
  kind: 'tap' | 'reward' | 'equip',
  settings: SoundSettings = loadSoundSettings()
): void {
  if (!settings.sfxEnabled || settings.volume <= 0) return;
  const volScale = (settings.volume / 100) * 0.12;
  if (kind === 'tap') {
    playTone(587.33, 0.14, volScale * 0.7);
  } else if (kind === 'equip') {
    playTone(523.25, 0.16, volScale * 0.85, 0);
    playTone(783.99, 0.24, volScale, 0.08);
  } else {
    playTone(440, 0.16, volScale * 0.8, 0);
    playTone(554.37, 0.18, volScale * 0.9, 0.09);
    playTone(698.46, 0.28, volScale, 0.18);
  }
}

// Gentle Arabian Hijaz-inspired ambient chimes when music is enabled
const HIJAZ_NOTES = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 554.37];

export function syncAmbientMusic(settings: SoundSettings): void {
  if (musicInterval !== null && typeof window !== 'undefined') {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
  if (!settings.musicEnabled || settings.volume <= 0 || typeof window === 'undefined') {
    return;
  }
  const vol = (settings.volume / 100) * 0.045;
  let step = 0;
  playTone(HIJAZ_NOTES[0], 0.9, vol);
  musicInterval = window.setInterval(() => {
    step = (step + 2) % HIJAZ_NOTES.length;
    playTone(HIJAZ_NOTES[step], 1.1, vol);
  }, 1600);
}
