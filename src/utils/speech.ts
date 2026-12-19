import { getCachedAudio, setCachedAudio } from './audioCache.ts';
import {
  buildTtsCacheKey,
  isValidArabicSpeechText,
  normalizeArabicSpeechText,
} from './audioCacheLogic.ts';

export interface SpeechStatus {
  supported: boolean;
  hasArabicVoice: boolean;
  voiceName: string | null;
  failed?: boolean;
  errorMessage?: string;
}

export type SpeechPlaybackPhase = 'idle' | 'loading' | 'playing' | 'error';

export interface SpeechPlaybackState {
  activeKey: string | null;
  activeText: string | null;
  activeSlow: boolean;
  phase: SpeechPlaybackPhase;
  errorMessage: string | null;
  fromCache: boolean;
}

type PlaybackListener = (state: SpeechPlaybackState) => void;

const listeners = new Set<PlaybackListener>();
let playbackState: SpeechPlaybackState = {
  activeKey: null,
  activeText: null,
  activeSlow: false,
  phase: 'idle',
  errorMessage: null,
  fromCache: false,
};

let activeAbortController: AbortController | null = null;
let activeRequestToken = 0;
let sharedAudioContext: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let sharedAudioElement: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;

function notifyPlayback(next: SpeechPlaybackState): void {
  playbackState = next;
  listeners.forEach((listener) => listener(next));
}

export function getSpeechPlaybackState(): SpeechPlaybackState {
  return playbackState;
}

export function subscribeSpeechPlayback(listener: PlaybackListener): () => void {
  listeners.add(listener);
  listener(playbackState);
  return () => {
    listeners.delete(listener);
  };
}

export function isItemAudioLoading(text: string, slow = false): boolean {
  if (playbackState.phase !== 'loading') return false;
  return playbackState.activeKey === buildTtsCacheKey(text, slow);
}

export function isItemAudioPlaying(text: string, slow = false): boolean {
  if (playbackState.phase !== 'playing') return false;
  return playbackState.activeKey === buildTtsCacheKey(text, slow);
}

export function getArabicSpeechStatus(): SpeechStatus {
  const supported = typeof window !== 'undefined' && typeof fetch !== 'undefined';
  return {
    supported,
    hasArabicVoice: supported,
    voiceName: supported ? 'Gemini Arabic Voice' : null,
  };
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioContext) {
    try {
      sharedAudioContext = new Ctx();
    } catch {
      return null;
    }
  }
  return sharedAudioContext;
}

function unlockAudioOnUserGesture(): void {
  const ctx = getOrCreateAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore resume errors on restricted contexts
    });
  }
}

function cleanupCurrentPlayback(): void {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // Source may already be stopped
    }
    activeBufferSource = null;
  }

  if (sharedAudioElement) {
    try {
      sharedAudioElement.onended = null;
      sharedAudioElement.onerror = null;
      sharedAudioElement.pause();
      sharedAudioElement.currentTime = 0;
    } catch {
      // Ignore pause errors
    }
  }

  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrl = null;
  }
}

export function stopArabicSpeech(): void {
  activeRequestToken += 1;
  cleanupCurrentPlayback();
  notifyPlayback({
    activeKey: null,
    activeText: null,
    activeSlow: false,
    phase: 'idle',
    errorMessage: null,
    fromCache: false,
  });
}

async function playBlobViaWebAudio(blob: Blob, token: number): Promise<boolean> {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  try {
    const rawBuffer = await blob.arrayBuffer();
    if (token !== activeRequestToken) return true;
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    if (token !== activeRequestToken) return true;

    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.connect(ctx.destination);
    activeBufferSource = source;

    source.onended = () => {
      if (token !== activeRequestToken) return;
      activeBufferSource = null;
      notifyPlayback({
        activeKey: null,
        activeText: null,
        activeSlow: false,
        phase: 'idle',
        errorMessage: null,
        fromCache: false,
      });
    };

    source.start(0);
    return true;
  } catch {
    return false;
  }
}

async function playBlobViaAudioElement(blob: Blob, token: number): Promise<boolean> {
  if (typeof Audio === 'undefined') return false;
  try {
    if (!sharedAudioElement) {
      sharedAudioElement = new Audio();
      sharedAudioElement.preload = 'auto';
      sharedAudioElement.setAttribute('playsinline', 'true');
    }
    const url = URL.createObjectURL(blob);
    activeObjectUrl = url;
    sharedAudioElement.src = url;
    sharedAudioElement.onended = () => {
      if (token !== activeRequestToken) return;
      if (activeObjectUrl === url) {
        URL.revokeObjectURL(url);
        activeObjectUrl = null;
      }
      notifyPlayback({
        activeKey: null,
        activeText: null,
        activeSlow: false,
        phase: 'idle',
        errorMessage: null,
        fromCache: false,
      });
    };
    sharedAudioElement.onerror = () => {
      if (token !== activeRequestToken) return;
      if (activeObjectUrl === url) {
        URL.revokeObjectURL(url);
        activeObjectUrl = null;
      }
      notifyPlayback({
        activeKey: null,
        activeText: null,
        activeSlow: false,
        phase: 'error',
        errorMessage: 'Lecture audio impossible sur cet appareil.',
        fromCache: false,
      });
    };

    await sharedAudioElement.play();
    return true;
  } catch {
    return false;
  }
}

async function fetchGeminiArabicAudio(
  text: string,
  slow: boolean,
  signal: AbortSignal
): Promise<Blob> {
  const timeoutController = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, 18000);
  const onExternalAbort = () => timeoutController.abort();
  signal.addEventListener('abort', onExternalAbort, { once: true });

  let response: Response;
  try {
    response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, slow }),
      signal: timeoutController.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new Error('La génération audio a pris trop de temps. Réessaie dans un instant.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
    signal.removeEventListener('abort', onExternalAbort);
  }

  if (!response.ok) {
    let message = 'Prononciation audio indisponible pour le moment.';
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) message = payload.error;
    } catch {
      // Keep default French message
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  if (!blob || blob.size === 0) {
    throw new Error('Fichier audio vide retourné par le serveur.');
  }
  return blob.type ? blob : new Blob([blob], { type: 'audio/wav' });
}

export function speakArabic(
  vowelizedText: string,
  options?: { slow?: boolean; onStatus?: (status: SpeechStatus) => void }
): SpeechStatus {
  const baseStatus = getArabicSpeechStatus();
  const slow = Boolean(options?.slow);
  const text = normalizeArabicSpeechText(vowelizedText);

  if (!baseStatus.supported || !isValidArabicSpeechText(text)) {
    const failedStatus: SpeechStatus = {
      ...baseStatus,
      failed: true,
      errorMessage: 'Texte arabe invalide.',
    };
    options?.onStatus?.(failedStatus);
    return failedStatus;
  }

  const cacheKey = buildTtsCacheKey(text, slow);

  // Tapping the same active playing item toggles playback off cleanly.
  if (playbackState.phase === 'playing' && playbackState.activeKey === cacheKey) {
    stopArabicSpeech();
    return { ...baseStatus, failed: false };
  }

  // Unlock Web Audio synchronously inside the user gesture for reliable mobile playback.
  unlockAudioOnUserGesture();

  cleanupCurrentPlayback();
  activeRequestToken += 1;
  const token = activeRequestToken;
  const controller = new AbortController();
  activeAbortController = controller;

  const initialStatus: SpeechStatus = { ...baseStatus, failed: false };
  options?.onStatus?.(initialStatus);

  void (async () => {
    try {
      const cachedBlob = await getCachedAudio(cacheKey);
      if (token !== activeRequestToken) return;

      let audioBlob = cachedBlob;
      let fromCache = Boolean(cachedBlob);

      if (!audioBlob) {
        notifyPlayback({
          activeKey: cacheKey,
          activeText: text,
          activeSlow: slow,
          phase: 'loading',
          errorMessage: null,
          fromCache: false,
        });

        audioBlob = await fetchGeminiArabicAudio(text, slow, controller.signal);
        if (token !== activeRequestToken) return;

        // Save to IndexedDB asynchronously without blocking playback start.
        void setCachedAudio(cacheKey, audioBlob);
        fromCache = false;
      }

      if (token !== activeRequestToken) return;
      activeAbortController = null;

      notifyPlayback({
        activeKey: cacheKey,
        activeText: text,
        activeSlow: slow,
        phase: 'playing',
        errorMessage: null,
        fromCache,
      });

      const playedWebAudio = await playBlobViaWebAudio(audioBlob, token);
      if (token !== activeRequestToken) return;
      if (!playedWebAudio) {
        const playedEl = await playBlobViaAudioElement(audioBlob, token);
        if (token !== activeRequestToken) return;
        if (!playedEl) {
          notifyPlayback({
            activeKey: cacheKey,
            activeText: text,
            activeSlow: slow,
            phase: 'error',
            errorMessage: 'Lecture audio bloquée par le navigateur.',
            fromCache,
          });
          options?.onStatus?.({
            ...baseStatus,
            failed: true,
            errorMessage: 'Lecture audio bloquée par le navigateur.',
          });
          return;
        }
      }

      options?.onStatus?.({ ...baseStatus, failed: false });
    } catch (err) {
      if (token !== activeRequestToken) return;
      if ((err as { name?: string })?.name === 'AbortError') return;

      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Prononciation audio indisponible.';
      notifyPlayback({
        activeKey: cacheKey,
        activeText: text,
        activeSlow: slow,
        phase: 'error',
        errorMessage: msg,
        fromCache: false,
      });
      options?.onStatus?.({
        ...baseStatus,
        failed: true,
        errorMessage: msg,
      });
    }
  })();

  return initialStatus;
}
