import React, { useEffect, useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { buildTtsCacheKey } from '../../utils/audioCacheLogic.ts';
import {
  getSpeechPlaybackState,
  SpeechPlaybackState,
  subscribeSpeechPlayback,
} from '../../utils/speech';

export function useSpeechPlayback(): SpeechPlaybackState {
  const [state, setState] = useState<SpeechPlaybackState>(() => getSpeechPlaybackState());

  useEffect(() => {
    return subscribeSpeechPlayback(setState);
  }, []);

  return state;
}

interface SpeakerIconProps {
  speechText: string;
  slow?: boolean;
  className?: string;
  idleIcon?: React.ReactNode;
}

/**
 * Displays a spinner while Gemini generates the initial pronunciation clip,
 * an animated 3-bar soundwave while playing, and the speaker icon otherwise.
 */
export const SpeakerIcon: React.FC<SpeakerIconProps> = ({
  speechText,
  slow = false,
  className = 'w-4 h-4 shrink-0',
  idleIcon,
}) => {
  const playback = useSpeechPlayback();
  const key = buildTtsCacheKey(speechText, slow);
  const isActive = playback.activeKey === key;
  const isLoading = isActive && playback.phase === 'loading';
  const isPlaying = isActive && playback.phase === 'playing';

  if (isLoading) {
    return (
      <Loader2
        className={`${className} animate-spin`}
        data-audio-state="loading"
        aria-hidden="true"
      />
    );
  }

  if (isPlaying) {
    return (
      <span
        data-audio-state="playing"
        aria-hidden="true"
        className={`inline-flex items-end justify-center gap-[2px] ${className}`}
      >
        <span className="h-full w-[22%] rounded-full bg-current animate-soundwave-bar-1" />
        <span className="h-full w-[22%] rounded-full bg-current animate-soundwave-bar-2" />
        <span className="h-full w-[22%] rounded-full bg-current animate-soundwave-bar-3" />
      </span>
    );
  }

  if (idleIcon) {
    return <>{idleIcon}</>;
  }

  return <Volume2 className={className} data-audio-state="idle" aria-hidden="true" />;
};
