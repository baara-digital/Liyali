export interface SoundSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number; // 0..100
}

export const SOUND_SETTINGS_KEY = 'layali_sound_settings_v1';
const CURRENT_DEFAULT_VOLUME_VERSION = 2;

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  volume: 10,
};

type SoundSettingsListener = (settings: SoundSettings) => void;
const settingsListeners = new Set<SoundSettingsListener>();

function notifySoundSettings(settings: SoundSettings): void {
  settingsListeners.forEach((listener) => listener(settings));
}

export function subscribeSoundSettings(listener: SoundSettingsListener): () => void {
  settingsListeners.add(listener);
  return () => {
    settingsListeners.delete(listener);
  };
}

export function loadSoundSettings(): SoundSettings {
  try {
    if (typeof window === 'undefined') return DEFAULT_SOUND_SETTINGS;
    const raw = window.localStorage.getItem(SOUND_SETTINGS_KEY);
    if (!raw) return DEFAULT_SOUND_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SoundSettings> & {
      defaultVolumeVersion?: number;
    };
    const rawVolume =
      typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 100
        ? Math.round(parsed.volume)
        : DEFAULT_SOUND_SETTINGS.volume;
    const isOldDefault =
      (parsed.defaultVolumeVersion ?? 1) < CURRENT_DEFAULT_VOLUME_VERSION && rawVolume === 25;
    return {
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_SOUND_SETTINGS.musicEnabled,
      sfxEnabled:
        typeof parsed.sfxEnabled === 'boolean'
          ? parsed.sfxEnabled
          : DEFAULT_SOUND_SETTINGS.sfxEnabled,
      volume: isOldDefault ? DEFAULT_SOUND_SETTINGS.volume : rawVolume,
    };
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
}

export function saveSoundSettings(settings: SoundSettings): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        SOUND_SETTINGS_KEY,
        JSON.stringify({ ...settings, defaultVolumeVersion: CURRENT_DEFAULT_VOLUME_VERSION })
      );
    }
  } catch {
    // Ignore storage quota errors
  }
  notifySoundSettings(settings);
}

export function updateSoundSettingsPatch(patch: Partial<SoundSettings>): SoundSettings {
  const next: SoundSettings = { ...loadSoundSettings(), ...patch };
  saveSoundSettings(next);
  return next;
}

let sharedCtx: AudioContext | null = null;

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
  // Slightly warmer scaling so chimes stay crisp at the soft 10% default music volume
  const volScale = Math.min(0.18, (settings.volume / 100) * 0.22 + 0.02);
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

export function syncAmbientMusic(_settings?: SoundSettings): void {
  // Contextual MP3 music is driven by src/utils/musicManager.ts subscribing to sound settings.
}
