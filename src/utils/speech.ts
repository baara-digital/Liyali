export interface SpeechStatus {
  supported: boolean;
  hasArabicVoice: boolean;
  voiceName: string | null;
  failed?: boolean;
}

function findArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const exactSa = voices.find((v) => v.lang.toLowerCase() === 'ar-sa');
  if (exactSa) return exactSa;
  const anyAr = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
  return anyAr ?? null;
}

export function getArabicSpeechStatus(): SpeechStatus {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasArabicVoice: false, voiceName: null };
  }
  const voices = window.speechSynthesis.getVoices();
  const arabicVoice = findArabicVoice(voices);
  return {
    supported: true,
    hasArabicVoice: Boolean(arabicVoice),
    voiceName: arabicVoice?.name ?? null,
  };
}

let activeCheckTimer: number | null = null;

export function speakArabic(
  vowelizedText: string,
  options?: { slow?: boolean; onStatus?: (status: SpeechStatus) => void }
): SpeechStatus {
  if (activeCheckTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeCheckTimer);
    activeCheckTimer = null;
  }

  const baseStatus = getArabicSpeechStatus();

  if (!baseStatus.supported) {
    const failedStatus: SpeechStatus = { ...baseStatus, failed: true };
    options?.onStatus?.(failedStatus);
    return failedStatus;
  }

  const initialStatus: SpeechStatus = { ...baseStatus, failed: false };
  options?.onStatus?.(initialStatus);

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(vowelizedText);
    utterance.lang = 'ar-SA';
    utterance.rate = options?.slow ? 0.62 : 0.92;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = findArabicVoice(voices);
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    let settled = false;
    let started = false;
    const clearPendingCheck = () => {
      if (activeCheckTimer !== null) {
        window.clearTimeout(activeCheckTimer);
        activeCheckTimer = null;
      }
    };

    utterance.onstart = () => {
      started = true;
      settled = true;
      clearPendingCheck();
      options?.onStatus?.({ ...getArabicSpeechStatus(), failed: false });
    };

    utterance.onend = () => {
      settled = true;
      clearPendingCheck();
    };

    utterance.onerror = (event) => {
      if (event.error === 'canceled' || event.error === 'interrupted') {
        return;
      }
      settled = true;
      clearPendingCheck();
      options?.onStatus?.({ ...getArabicSpeechStatus(), failed: true });
    };

    window.speechSynthesis.speak(utterance);

    // If the engine never starts speaking and no Arabic voice is available, treat as a real failure
    activeCheckTimer = window.setTimeout(() => {
      activeCheckTimer = null;
      if (settled || started) return;
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        const latest = getArabicSpeechStatus();
        if (!latest.hasArabicVoice) {
          options?.onStatus?.({ ...latest, failed: true });
        }
      }
    }, 900);
  } catch {
    const failedStatus: SpeechStatus = { ...baseStatus, failed: true };
    options?.onStatus?.(failedStatus);
    return failedStatus;
  }

  return initialStatus;
}
