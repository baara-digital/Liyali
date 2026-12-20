import { getCachedAudio, setCachedAudio } from './audioCache.ts';
import {
  buildTtsCacheKey,
  isValidArabicSpeechText,
  normalizeArabicSpeechText,
} from './audioCacheLogic.ts';
import {
  getArabicFallbackRate,
  pickArabicSpeechVoice,
  shouldRememberServerTtsUnavailable,
} from './speechFallbackLogic.ts';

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
let serverTtsUnavailable = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;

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

function getSpeechSynthesisApi(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') {
    return null;
  }
  return window.speechSynthesis;
}

export function getArabicSpeechStatus(): SpeechStatus {
  const hasFetch = typeof window !== 'undefined' && typeof fetch !== 'undefined';
  const synth = getSpeechSynthesisApi();
  const hasSynth = Boolean(synth && typeof SpeechSynthesisUtterance !== 'undefined');
  const pickedVoice = synth ? pickArabicSpeechVoice(synth.getVoices()) : null;

  return {
    supported: hasFetch || hasSynth,
    hasArabicVoice: Boolean(hasFetch && !serverTtsUnavailable) || Boolean(pickedVoice) || hasSynth,
    voiceName:
      !serverTtsUnavailable && hasFetch
        ? 'Gemini Arabic Voice'
        : pickedVoice?.name || (hasSynth ? 'Synthèse vocale ar-SA' : null),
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

  const synth = getSpeechSynthesisApi();
  if (synth && (activeUtterance || synth.speaking || synth.pending)) {
    try {
      if (activeUtterance) {
        activeUtterance.onend = null;
        activeUtterance.onerror = null;
        activeUtterance = null;
      }
      synth.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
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

function speakViaBrowserSynthesis(
  text: string,
  slow: boolean,
  cacheKey: string,
  token: number,
  onStatus?: (status: SpeechStatus) => void
): boolean {
  const synth = getSpeechSynthesisApi();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    return false;
  }

  try {
    synth.cancel();
  } catch {
    // Ignore cancel errors
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA';
  utterance.rate = getArabicFallbackRate(slow);
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const pickedVoice = pickArabicSpeechVoice(synth.getVoices());
  if (pickedVoice) {
    utterance.voice = pickedVoice;
    utterance.lang = pickedVoice.lang || 'ar-SA';
  }

  activeUtterance = utterance;

  notifyPlayback({
    activeKey: cacheKey,
    activeText: text,
    activeSlow: slow,
    phase: 'playing',
    errorMessage: null,
    fromCache: false,
  });

  utterance.onend = () => {
    if (token !== activeRequestToken) return;
    activeUtterance = null;
    notifyPlayback({
      activeKey: null,
      activeText: null,
      activeSlow: false,
      phase: 'idle',
      errorMessage: null,
      fromCache: false,
    });
  };

  utterance.onerror = (event) => {
    if (token !== activeRequestToken) return;
    activeUtterance = null;
    if (event.error === 'canceled' || event.error === 'interrupted') {
      notifyPlayback({
        activeKey: null,
        activeText: null,
        activeSlow: false,
        phase: 'idle',
        errorMessage: null,
        fromCache: false,
      });
      return;
    }
    const msg = 'Prononciation vocale indisponible sur cet appareil.';
    notifyPlayback({
      activeKey: cacheKey,
      activeText: text,
      activeSlow: slow,
      phase: 'error',
      errorMessage: msg,
      fromCache: false,
    });
    onStatus?.({
      ...getArabicSpeechStatus(),
      failed: true,
      errorMessage: msg,
    });
  };

  try {
    synth.speak(utterance);
    onStatus?.({
      supported: true,
      hasArabicVoice: Boolean(pickedVoice) || true,
      voiceName: pickedVoice?.name || 'Synthèse vocale ar-SA',
      failed: false,
    });
    return true;
  } catch {
    activeUtterance = null;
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
  }, 12000);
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
      throw new Error('La génération audio a pris trop de temps.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
    signal.removeEventListener('abort', onExternalAbort);
  }

  if (!response.ok) {
    if (shouldRememberServerTtsUnavailable(response.status)) {
      serverTtsUnavailable = true;
    }
    let message = 'Prononciation audio indisponible pour le moment.';
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) message = payload.error;
    } catch {
      // Keep default French message
    }
    throw new Error(message);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    // Static SPA fallback served HTML instead of WAV audio (e.g., GitHub Pages)
    serverTtsUnavailable = true;
    throw new Error('Service audio serveur indisponible.');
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
        if (serverTtsUnavailable) {
          activeAbortController = null;
          const startedFallback = speakViaBrowserSynthesis(
            text,
            slow,
            cacheKey,
            token,
            options?.onStatus
          );
          if (startedFallback) return;
          throw new Error('Prononciation audio indisponible sur cet appareil.');
        }

        notifyPlayback({
          activeKey: cacheKey,
          activeText: text,
          activeSlow: slow,
          phase: 'loading',
          errorMessage: null,
          fromCache: false,
        });

        try {
          audioBlob = await fetchGeminiArabicAudio(text, slow, controller.signal);
          if (token !== activeRequestToken) return;

          // Save to IndexedDB asynchronously without blocking playback start.
          void setCachedAudio(cacheKey, audioBlob);
          fromCache = false;
        } catch (fetchErr) {
          if (token !== activeRequestToken) return;
          if ((fetchErr as { name?: string })?.name === 'AbortError') return;

          activeAbortController = null;
          const startedFallback = speakViaBrowserSynthesis(
            text,
            slow,
            cacheKey,
            token,
            options?.onStatus
          );
          if (startedFallback) return;
          throw fetchErr;
        }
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
          const startedFallback = speakViaBrowserSynthesis(
            text,
            slow,
            cacheKey,
            token,
            options?.onStatus
          );
          if (startedFallback) return;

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
