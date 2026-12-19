import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { musicManager } from '../../utils/musicManager';
import { loadSoundSettings, subscribeSoundSettings } from '../../utils/soundSettings';

interface MusicToggleButtonProps {
  className?: string;
  testId?: string;
}

export const MusicToggleButton: React.FC<MusicToggleButtonProps> = ({
  className = '',
  testId = 'header-music-toggle-btn',
}) => {
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => loadSoundSettings().musicEnabled);

  useEffect(() => {
    musicManager.init();
    setMusicEnabled(loadSoundSettings().musicEnabled);
    return subscribeSoundSettings((next) => {
      setMusicEnabled(next.musicEnabled);
    });
  }, []);

  const handleToggle = () => {
    const enabled = musicManager.toggleMusic();
    setMusicEnabled(enabled);
  };

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={handleToggle}
      aria-pressed={musicEnabled}
      aria-label={musicEnabled ? 'Couper la musique' : 'Activer la musique'}
      title={musicEnabled ? 'Couper la musique' : 'Activer la musique'}
      className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition cursor-pointer ${
        musicEnabled
          ? 'border-[#F5C542]/55 bg-[#2A1F0A]/90 text-[#FDE68A] hover:border-[#F5C542] hover:bg-[#3A2B0E]'
          : 'border-white/20 bg-[#0D1229]/85 text-[#9CA3AF] hover:border-[#F5C542]/45 hover:text-[#FDE68A]'
      } ${className}`}
    >
      {musicEnabled ? (
        <Volume2 className="w-4 h-4" />
      ) : (
        <VolumeX className="w-4 h-4" />
      )}
    </button>
  );
};
