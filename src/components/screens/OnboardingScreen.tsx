import React, { useState } from 'react';
import { Sparkles, ArrowRight, Users } from 'lucide-react';
import { AVATARS, getAvatarMeta, ROBE_COLORS } from '../../data/content';
import { HeroProfile } from '../../game/engine';
import { NightLandscape } from '../art/NightLandscape';
import { DesertAmbientBg } from '../art/DesertAmbientBg';
import { SheherazadePortrait } from '../art/CharacterPortraits';
import { HeroFullBody, HeroPortrait } from '../art/GameAssets';
import { AvatarPickerModal } from '../ui/AvatarPickerModal';
import { TypewriterText } from '../ui/TypewriterText';
import { MusicToggleButton } from '../ui/MusicToggleButton';

interface OnboardingScreenProps {
  onComplete: (hero: HeroProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState(AVATARS[0].id);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [error, setError] = useState('');

  const selectedAvatar = getAvatarMeta(avatarId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Écris ton prénom pour entrer dans le conte.');
      return;
    }
    onComplete({
      name: trimmed,
      avatarId,
      robeColorId: ROBE_COLORS[0].id,
    });
  };

  return (
    <main className="relative min-h-screen bg-[#060919] px-4 py-6 sm:py-10 flex items-center justify-center">
      <div className="fixed top-3.5 right-3.5 z-30">
        <MusicToggleButton testId="onboarding-music-toggle-btn" className="h-9 w-9 shadow-lg" />
      </div>
      <DesertAmbientBg />
      <div className="relative z-10 w-full max-w-4xl space-y-6">
        {/* Atmospheric Animated Header */}
        <NightLandscape compact>
          <div className="p-5 sm:p-8 pb-16 sm:pb-16 flex flex-col sm:flex-row items-center sm:items-end gap-5">
            <SheherazadePortrait className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" />
            <div className="flex-1 text-center sm:text-left space-y-2 max-w-xl">
              <div className="flex items-baseline justify-center sm:justify-start gap-3">
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FDE68A] tracking-wide">
                  Layali
                </h1>
                <span className="font-arabic text-2xl sm:text-3xl text-[#2DD4BF]" lang="ar">
                  ليالي
                </span>
              </div>
              <div className="rounded-2xl bg-[#090D24]/82 border border-[#F5C542]/30 p-3.5 sm:p-4 text-left">
                <p className="text-xs font-bold text-[#F5C542] mb-1">Shéhérazade</p>
                <TypewriterText
                  text="Bienvenue sous le ciel des Mille et une nuits. Chaque soir, une lettre et un mot arabe t'ouvriront les portes d'un nouveau conte. Quel voyageur es-tu ?"
                  className="text-sm sm:text-base leading-relaxed text-[#F8F4E8]"
                />
              </div>
            </div>
          </div>
        </NightLandscape>

        {/* Character Creation Card */}
        <form
          onSubmit={handleSubmit}
          className="arabesque-panel rounded-3xl p-5 sm:p-7 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Live Hero Preview (Portrait + Full Body) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-[#0B102B]/80 border border-[#F5C542]/25 p-5 text-center space-y-3">
              <div className="relative flex flex-col items-center">
                <HeroFullBody avatarId={avatarId} className="h-44 sm:h-52 w-auto" />
                <div className="mt-1 flex items-center gap-2 rounded-full bg-[#090D24]/90 border border-[#F5C542]/45 pr-3 pl-1 py-1">
                  <HeroPortrait avatarId={avatarId} className="w-8 h-8" />
                  <span className="text-xs font-bold text-[#FDE68A]">
                    {selectedAvatar.name}
                  </span>
                </div>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#FDE68A]">
                  {name.trim() || 'Ton héros'}
                </p>
                <p className="text-xs text-[#2DD4BF]">{selectedAvatar.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAvatarModal(true)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#F5C542]/45 bg-[#090D24]/90 text-xs sm:text-sm font-bold text-[#FDE68A] inline-flex items-center gap-2 hover:border-[#F5C542] cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#F5C542]" />
                <span>Changer de personnage</span>
              </button>
            </div>

            {/* Form Controls */}
            <div className="md:col-span-7 space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="hero-name"
                  className="block text-sm font-bold text-[#FDE68A] mb-1.5"
                >
                  Ton prénom
                </label>
                <input
                  id="hero-name"
                  type="text"
                  maxLength={24}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Ex. Yasmine, Sami, Leïla..."
                  className="w-full min-h-[46px] rounded-xl border border-[#F5C542]/35 bg-[#090D24] px-4 text-base text-[#F8F4E8] placeholder:text-[#8E89A6] focus:outline-none focus:border-[#F5C542]"
                />
                {error && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-[#FCA5A5]">
                    {error}
                  </p>
                )}
              </div>

              {/* Large Modal Trigger for 16 Illustrated Characters */}
              <div className="rounded-2xl border border-[#F5C542]/25 bg-[#090D24]/75 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#FDE68A]">
                      Ton personnage ({AVATARS.length} voyageurs)
                    </p>
                    <p className="text-xs text-[#B8B2C8]">
                      Ouvre l&apos;aperçu complet en pied et en portrait avant de confirmer.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAvatarModal(true)}
                  className="w-full min-h-[52px] rounded-2xl border-2 border-[#F5C542]/55 bg-[#12163D]/90 px-4 py-2.5 flex items-center justify-between gap-3 hover:border-[#F5C542] transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HeroPortrait avatarId={avatarId} className="w-11 h-11" />
                    <div className="text-left min-w-0">
                      <p className="text-sm font-extrabold text-[#FDE68A] truncate">
                        {selectedAvatar.name}
                      </p>
                      <p className="text-xs text-[#2DD4BF] truncate">
                        {selectedAvatar.title}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-[#F5C542]/20 border border-[#F5C542]/45 px-3 py-1.5 text-xs font-extrabold text-[#FDE68A]">
                    Choisir mon héros
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              data-start="true"
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl gold-cta font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Entrer dans Layali</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      <AvatarPickerModal
        isOpen={showAvatarModal}
        initialAvatarId={avatarId}
        initialName={name}
        requireName={false}
        onConfirm={(selection) => {
          setAvatarId(selection.avatarId);
          if (selection.name.trim()) {
            setName(selection.name.trim());
            if (error) setError('');
          }
          setShowAvatarModal(false);
        }}
        onClose={() => setShowAvatarModal(false)}
      />
    </main>
  );
};
