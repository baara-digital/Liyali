import {
  MUSIC_DUCK_FADE_MS,
  MUSIC_FADE_DURATION_MS,
  MUSIC_TRACK_URLS,
  MusicTrackId,
  computeTargetMusicVolume,
  interpolateFadeVolume,
} from './musicLogic.ts';
import {
  SoundSettings,
  loadSoundSettings,
  subscribeSoundSettings,
  updateSoundSettingsPatch,
} from './soundSettings.ts';
import { SpeechPlaybackState, subscribeSpeechPlayback } from './speech.ts';

interface FadeJob {
  from: number;
  to: number;
  startedAt: number;
  durationMs: number;
  pauseAtEnd: boolean;
}

export interface MusicSnapshot {
  trackId: MusicTrackId;
  enabled: boolean;
  ducked: boolean;
  targetVolume: number;
  volumePercent: number;
}

type MusicListener = (snapshot: MusicSnapshot) => void;

class ContextualMusicManager {
  private elements: Partial<Record<MusicTrackId, HTMLAudioElement>> = {};
  private fadeJobs = new Map<MusicTrackId, FadeJob>();
  private tickTimer: number | null = null;
  private initialized = false;
  private currentTrack: MusicTrackId = 'accueil';
  private settings: SoundSettings = loadSoundSettings();
  private ducked = false;
  private backgroundPaused = false;
  private gestureUnlocked = false;
  private unlockListenersBound = false;
  private visibilityListenersBound = false;
  private listeners = new Set<MusicListener>();
  private unsubSettings: (() => void) | null = null;
  private unsubSpeech: (() => void) | null = null;

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      this.pauseForBackground();
    } else {
      this.resumeFromBackground();
    }
  };

  private readonly handlePageHide = (): void => {
    this.pauseForBackground();
  };

  private readonly handleWindowBlur = (): void => {
    this.pauseForBackground();
  };

  private readonly handlePageShow = (): void => {
    this.resumeFromBackground();
  };

  private readonly handleWindowFocus = (): void => {
    this.resumeFromBackground();
  };

  public init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    this.settings = loadSoundSettings();

    this.unsubSettings = subscribeSoundSettings((next) => {
      const prevEnabled = this.settings.musicEnabled;
      this.settings = next;
      if (!prevEnabled && next.musicEnabled) {
        this.gestureUnlocked = true;
      }
      this.applyStateTransition(MUSIC_DUCK_FADE_MS);
    });

    this.unsubSpeech = subscribeSpeechPlayback((speechState: SpeechPlaybackState) => {
      const shouldDuck = speechState.phase === 'loading' || speechState.phase === 'playing';
      if (shouldDuck === this.ducked) return;
      this.ducked = shouldDuck;
      this.applyStateTransition(MUSIC_DUCK_FADE_MS);
    });

    this.bindGestureUnlockListeners();
    this.bindVisibilityListeners();
    this.syncBodyDataset();
    this.notify();
  }

  public dispose(): void {
    this.stopTicker();
    this.unbindVisibilityListeners();
    this.unsubSettings?.();
    this.unsubSpeech?.();
    this.unsubSettings = null;
    this.unsubSpeech = null;
    this.initialized = false;
  }

  public subscribe(listener: MusicListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): MusicSnapshot {
    return {
      trackId: this.currentTrack,
      enabled: this.settings.musicEnabled,
      ducked: this.ducked,
      targetVolume: computeTargetMusicVolume({
        enabled: this.settings.musicEnabled,
        volumePercent: this.settings.volume,
        ducked: this.ducked,
      }),
      volumePercent: this.settings.volume,
    };
  }

  public setTrack(nextTrack: MusicTrackId): void {
    this.init();
    if (typeof window === 'undefined') return;

    const changed = nextTrack !== this.currentTrack;
    this.currentTrack = nextTrack;

    if (changed) {
      this.applyStateTransition(MUSIC_FADE_DURATION_MS);
    } else if (this.settings.musicEnabled) {
      this.ensureActiveTrackPlaying(MUSIC_FADE_DURATION_MS);
    }

    this.syncBodyDataset();
    this.notify();
  }

  public toggleMusic(): boolean {
    this.init();
    const nextEnabled = !this.settings.musicEnabled;
    if (nextEnabled) {
      this.gestureUnlocked = true;
    }
    updateSoundSettingsPatch({ musicEnabled: nextEnabled });
    return nextEnabled;
  }

  public setDucked(ducked: boolean): void {
    this.init();
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.applyStateTransition(MUSIC_DUCK_FADE_MS);
    this.syncBodyDataset();
    this.notify();
  }

  private getOrCreateAudio(trackId: MusicTrackId): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    const existing = this.elements[trackId];
    if (existing) return existing;

    const audio = new Audio(MUSIC_TRACK_URLS[trackId]);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.setAttribute('playsinline', 'true');
    audio.dataset.layaliTrack = trackId;
    this.elements[trackId] = audio;
    return audio;
  }

  private getTargetVolume(): number {
    return computeTargetMusicVolume({
      enabled: this.settings.musicEnabled,
      volumePercent: this.settings.volume,
      ducked: this.ducked,
    });
  }

  private applyStateTransition(durationMs: number): void {
    if (typeof window === 'undefined') return;
    const targetVolume = this.getTargetVolume();
    const now = performance.now();

    // Fade out any track that is not the active one (or all tracks if muted/volume=0)
    (Object.keys(this.elements) as MusicTrackId[]).forEach((trackId) => {
      const el = this.elements[trackId];
      if (!el) return;
      const shouldPlayThis = trackId === this.currentTrack && targetVolume > 0;
      if (!shouldPlayThis) {
        if (!el.paused || el.volume > 0.001) {
          this.fadeJobs.set(trackId, {
            from: el.volume,
            to: 0,
            startedAt: now,
            durationMs,
            pauseAtEnd: true,
          });
        } else {
          this.fadeJobs.delete(trackId);
          el.volume = 0;
          el.pause();
        }
      }
    });

    if (targetVolume > 0 && !this.backgroundPaused) {
      this.ensureActiveTrackPlaying(durationMs);
    }

    this.ensureTickerRunning();
    this.syncBodyDataset();
    this.notify();
  }

  private pauseForBackground(): void {
    this.backgroundPaused = true;
    this.fadeJobs.clear();
    this.stopTicker();
    (Object.keys(this.elements) as MusicTrackId[]).forEach((trackId) => {
      const el = this.elements[trackId];
      if (!el) return;
      if (!el.paused) {
        el.pause();
      }
    });
    this.syncBodyDataset();
    this.notify();
  }

  private resumeFromBackground(): void {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!this.backgroundPaused) return;
    this.backgroundPaused = false;
    if (this.settings.musicEnabled && this.getTargetVolume() > 0 && this.gestureUnlocked) {
      this.ensureActiveTrackPlaying(MUSIC_DUCK_FADE_MS);
    }
    this.syncBodyDataset();
    this.notify();
  }

  private ensureActiveTrackPlaying(durationMs: number): void {
    if (this.backgroundPaused) return;
    const audio = this.getOrCreateAudio(this.currentTrack);
    if (!audio) return;

    const targetVolume = this.getTargetVolume();
    if (targetVolume <= 0) return;

    const now = performance.now();
    if (audio.paused) {
      audio.volume = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.gestureUnlocked = true;
          })
          .catch(() => {
            // Autoplay blocked until next user gesture — unlock listeners will retry cleanly.
            this.gestureUnlocked = false;
          });
      }
    }

    this.fadeJobs.set(this.currentTrack, {
      from: audio.volume,
      to: targetVolume,
      startedAt: now,
      durationMs,
      pauseAtEnd: false,
    });
    this.ensureTickerRunning();
  }

  private bindGestureUnlockListeners(): void {
    if (this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = true;

    const onFirstGesture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[data-testid*="music-toggle-btn"]')) {
        return;
      }
      if (this.gestureUnlocked) return;
      this.gestureUnlocked = true;
      if (this.settings.musicEnabled && !this.backgroundPaused && this.getTargetVolume() > 0) {
        this.ensureActiveTrackPlaying(MUSIC_FADE_DURATION_MS);
      }
    };

    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
  }

  private bindVisibilityListeners(): void {
    if (this.visibilityListenersBound || typeof window === 'undefined') return;
    this.visibilityListenersBound = true;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
    window.addEventListener('pagehide', this.handlePageHide);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('pageshow', this.handlePageShow);
    window.addEventListener('focus', this.handleWindowFocus);
  }

  private unbindVisibilityListeners(): void {
    if (!this.visibilityListenersBound || typeof window === 'undefined') return;
    this.visibilityListenersBound = false;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    window.removeEventListener('pagehide', this.handlePageHide);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('pageshow', this.handlePageShow);
    window.removeEventListener('focus', this.handleWindowFocus);
  }

  private ensureTickerRunning(): void {
    if (this.tickTimer !== null || this.fadeJobs.size === 0 || typeof window === 'undefined') {
      return;
    }
    this.tickTimer = window.setInterval(() => {
      this.stepFades();
    }, 25);
  }

  private stopTicker(): void {
    if (this.tickTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  private stepFades(): void {
    const now = performance.now();
    for (const [trackId, job] of Array.from(this.fadeJobs.entries())) {
      const audio = this.elements[trackId];
      if (!audio) {
        this.fadeJobs.delete(trackId);
        continue;
      }

      const elapsed = now - job.startedAt;
      const nextVolume = interpolateFadeVolume(job.from, job.to, elapsed, job.durationMs);
      audio.volume = nextVolume;

      if (elapsed >= job.durationMs) {
        audio.volume = Math.max(0, Math.min(1, job.to));
        if (job.pauseAtEnd && job.to <= 0.001) {
          audio.pause();
        }
        this.fadeJobs.delete(trackId);
      }
    }

    if (this.fadeJobs.size === 0) {
      this.stopTicker();
    }
  }

  private syncBodyDataset(): void {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.dataset.musicTrack = this.currentTrack;
    document.body.dataset.musicEnabled = String(this.settings.musicEnabled);
    document.body.dataset.musicDucked = String(this.ducked);
    document.body.dataset.musicBackgroundPaused = String(this.backgroundPaused);
  }

  private notify(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((listener) => listener(snap));
  }
}

export const musicManager = new ContextualMusicManager();
