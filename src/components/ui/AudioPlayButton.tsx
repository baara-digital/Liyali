import React from 'react';
import { Gauge } from 'lucide-react';
import { speakArabic, SpeechStatus } from '../../utils/speech';
import { SpeakerIcon } from './SpeakerIcon';

interface AudioPlayButtonProps {
  speechText: string;
  label?: string;
  compact?: boolean;
  onSpeechStatus?: (status: SpeechStatus) => void;
}

export const AudioPlayButton: React.FC<AudioPlayButtonProps> = ({
  speechText,
  label = 'Écouter',
  compact = false,
  onSpeechStatus,
}) => {
  const handleSpeak = (slow: boolean) => {
    const status = speakArabic(speechText, { slow, onStatus: onSpeechStatus });
    onSpeechStatus?.(status);
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => handleSpeak(false)}
        aria-label={`${label} à vitesse normale`}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F5C542]/45 bg-[#1B1D4E]/90 text-[#FDE68A] hover:bg-[#272969] active:scale-95 transition whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[44px] px-3.5 text-sm font-semibold'
        }`}
      >
        <SpeakerIcon speechText={speechText} slow={false} className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Normal' : label}</span>
      </button>
      <button
        type="button"
        onClick={() => handleSpeak(true)}
        aria-label={`${label} à vitesse lente`}
        title="Vitesse lente"
        className={`inline-flex items-center justify-center gap-1 rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D]/90 text-[#99F6E4] hover:bg-[#134057] active:scale-95 transition whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[40px] px-2.5 text-xs' : 'min-h-[44px] px-3 text-xs font-semibold'
        }`}
      >
        <SpeakerIcon
          speechText={speechText}
          slow={true}
          className="w-3.5 h-3.5 shrink-0"
          idleIcon={<Gauge className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
        />
        <span>Lent</span>
      </button>
    </div>
  );
};
