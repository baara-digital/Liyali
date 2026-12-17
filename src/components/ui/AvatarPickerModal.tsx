import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Sparkles, X } from 'lucide-react';
import { AVATARS, getAvatarMeta } from '../../data/content';
import { GameIcon, HeroFullBody, HeroPortrait } from '../art/GameAssets';

interface AvatarPickerModalProps {
  isOpen: boolean;
  initialAvatarId: string;
  initialName: string;
  requireName?: boolean;
  onConfirm: (selection: { avatarId: string; name: string }) => void;
  onClose: () => void;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  initialAvatarId,
  initialName,
  requireName = false,
  onConfirm,
  onClose,
}) => {
  const [draftAvatarId, setDraftAvatarId] = useState(initialAvatarId);
  const [draftName, setDraftName] = useState(initialName);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDraftAvatarId(initialAvatarId);
    setDraftName(initialName);
    setError('');
  }, [isOpen, initialAvatarId, initialName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedMeta = getAvatarMeta(draftAvatarId);

  const handleConfirm = () => {
    const trimmed = draftName.trim();
    if (requireName && !trimmed) {
      setError('Écris le nom de ton héros avant de confirmer.');
      return;
    }
    onConfirm({
      avatarId: draftAvatarId,
      name: trimmed || initialName,
    });
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#040612]/90 backdrop-blur-sm p-2 sm:p-5"
    >
      <div className="relative flex flex-col w-full max-w-3xl h-[93dvh] sm:h-auto sm:max-h-[90vh] rounded-3xl arabesque-panel border-2 border-[#F5C542]/60 overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#F5C542]/25 bg-[#090D24]/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#F5C542] shrink-0" />
            <h2
              id="avatar-modal-title"
              className="font-display text-base sm:text-lg font-normal text-[#FDE68A] truncate"
            >
              Choisis ton héros
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la sélection"
            className="h-9 w-9 rounded-xl border border-white/15 bg-white/5 text-[#D6CEBA] hover:text-white hover:border-[#F5C542]/50 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TOP ZONE: Large Preview (Full Body on Flying Carpet + Portrait + Name Input) */}
        <div className="shrink-0 border-b border-[#F5C542]/25 bg-gradient-to-b from-[#080C22] via-[#11173F] to-[#0B102E] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Large Full-body on Flying Carpet + Portrait showcase */}
            <div className="flex items-center justify-center gap-3.5 sm:gap-4 shrink-0">
              <div
                data-testid="modal-carpet-preview"
                className="relative flex flex-col items-center justify-end rounded-2xl border border-[#F5C542]/30 bg-gradient-to-b from-[#060919]/85 to-[#10163B]/80 px-4 pt-2.5 pb-2 overflow-hidden"
              >
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                  <span className="absolute left-[18%] top-[16%] h-1 w-1 rounded-full bg-[#FDE68A]/75" />
                  <span className="absolute left-[82%] top-[20%] h-1 w-1 rounded-full bg-[#2DD4BF]/70" />
                  <span className="absolute left-[74%] top-[54%] h-1 w-1 rounded-full bg-[#FDE68A]/65" />
                </div>
                <div className="relative z-10 flex flex-col items-center animate-carpet-float">
                  <HeroFullBody
                    avatarId={draftAvatarId}
                    stripBeige
                    className="h-32 sm:h-40 w-auto relative z-10 -mb-5"
                  />
                  <GameIcon
                    name="carpet"
                    alt="Tapis volant du héros"
                    stripBeige
                    className="w-32 sm:w-36 h-auto drop-shadow-[0_10px_18px_rgba(245,197,66,0.4)]"
                  />
                </div>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <HeroPortrait
                  avatarId={draftAvatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 border-2"
                />
                <div className="text-center">
                  <p className="text-sm font-extrabold text-[#FDE68A]">{selectedMeta.name}</p>
                  <p className="text-[11px] font-semibold text-[#2DD4BF]">{selectedMeta.title}</p>
                </div>
              </div>
            </div>

            {/* Hero Name Input */}
            <div className="w-full flex-1 space-y-2">
              <label
                htmlFor="modal-hero-name"
                className="block text-xs sm:text-sm font-bold text-[#FDE68A]"
              >
                Nom du héros
              </label>
              <input
                id="modal-hero-name"
                type="text"
                maxLength={24}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ex. Yasmine, Sami, Leïla..."
                className="w-full min-h-[44px] rounded-xl border border-[#F5C542]/40 bg-[#090D24] px-3.5 text-sm sm:text-base text-[#F8F4E8] placeholder:text-[#8E89A6] focus:outline-none focus:border-[#F5C542]"
              />
              {error ? (
                <p role="alert" className="text-xs font-semibold text-[#FCA5A5]">
                  {error}
                </p>
              ) : (
                <p className="text-[11px] text-[#B8B2C8]">
                  Touche un portrait ci-dessous pour voir son aperçu complet en grand.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM ZONE: Spacious 4x4 Grid (16 portraits) */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-6 sm:py-4">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {AVATARS.map((av) => {
              const selected = draftAvatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setDraftAvatarId(av.id)}
                  aria-label={`Sélectionner ${av.name}`}
                  aria-pressed={selected}
                  className={`relative flex flex-col items-center rounded-2xl p-1.5 sm:p-2.5 border-2 transition cursor-pointer ${
                    selected
                      ? 'border-[#F5C542] bg-[#F5C542]/18 shadow-[0_0_16px_rgba(245,197,66,0.28)]'
                      : 'border-white/15 bg-[#090D24]/75 hover:border-[#F5C542]/50'
                  }`}
                >
                  <HeroPortrait
                    avatarId={av.id}
                    className="w-14 h-14 sm:w-20 sm:h-20"
                  />
                  <span className="mt-1.5 text-[11px] sm:text-xs font-bold text-[#F8F4E8] truncate max-w-full">
                    {av.name}
                  </span>
                  <span className="text-[10px] text-[#B8B2C8] truncate max-w-full hidden sm:block">
                    {av.title}
                  </span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#F5C542] text-[#1F1206]"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="shrink-0 border-t border-[#F5C542]/25 bg-[#090D24]/95 px-4 py-3 sm:px-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-white/15 bg-white/5 text-xs sm:text-sm font-bold text-[#D6CEBA] hover:text-white cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[48px] flex-1 sm:flex-initial px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Confirmer ce héros</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
