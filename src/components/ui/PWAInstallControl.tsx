import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { withBasePath } from '../../utils/assetUrl';

interface PWAInstallControlProps {
  variant?: 'card' | 'settings';
}

export const PWAInstallControl: React.FC<PWAInstallControlProps> = ({ variant = 'settings' }) => {
  const { mode, isInstalled, isInstallable, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  // En mode compact sur la carte Héros, on affiche uniquement si l'installation
  // est directement proposée (Android/Chrome) ou sur iOS Safari (jamais si déjà installée).
  if (variant === 'card') {
    if (isInstalled || mode === 'manual') return null;

    return (
      <>
        <button
          type="button"
          data-testid="pwa-install-card-btn"
          onClick={handleInstallClick}
          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D4AF37]/35 bg-[#1B1508]/80 hover:border-[#D4AF37]/75 hover:bg-[#261D0A]/90 transition flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Download className="w-4 h-4 text-[#F5C542] shrink-0" />
            <span className="text-xs font-bold text-[#FDE68A] truncate">
              Installer l&apos;application
            </span>
          </span>
          <span className="text-[11px] font-bold text-[#D4AF37] shrink-0">
            {isIOS ? 'iPhone / iPad' : 'App'}
          </span>
        </button>

        {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  // En mode « Réglages & Son », toujours visible pour expliquer l'installation
  // (ou confirmer qu'elle est déjà installée en mode plein écran).
  return (
    <>
      <div
        data-testid="pwa-install-settings-row"
        className="rounded-2xl bg-[#090D24]/85 border border-[#D4AF37]/30 p-4 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F180A] border border-[#D4AF37]/40 text-[#F5C542]">
            {isInstalled ? <Check className="w-5 h-5 text-[#34D399]" /> : <Smartphone className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#F8F4E8]">Installer l&apos;application</p>
            <p className="text-xs text-[#B8B2C8]">
              {isInstalled
                ? 'Layali est déjà installée sur cet appareil.'
                : isInstallable
                ? 'Ajoute Layali sur ton écran d’accueil pour un accès rapide.'
                : isIOS
                ? 'Ajoute Layali sur l’écran d’accueil depuis Safari.'
                : 'Utilise Layali en plein écran sur mobile ou ordinateur.'}
            </p>
          </div>
        </div>

        {isInstalled ? (
          <span className="text-xs font-extrabold text-[#34D399] shrink-0">Installée</span>
        ) : (
          <button
            type="button"
            data-testid="pwa-install-settings-btn"
            onClick={handleInstallClick}
            className="min-h-[40px] px-3.5 rounded-xl gold-cta text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Installer</span>
          </button>
        )}
      </div>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

interface InstallGuideModalProps {
  isIOS: boolean;
  onClose: () => void;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ isIOS, onClose }) => {
  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      data-testid="pwa-install-guide-modal"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#040612]/88 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl arabesque-panel border-2 border-[#D4AF37]/55 p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={withBasePath('/pwa-192x192.png')}
              alt="Icône Layali"
              className="w-11 h-11 rounded-xl border border-[#D4AF37]/50 shrink-0"
            />
            <div className="min-w-0">
              <h3
                id="pwa-install-guide-title"
                className="font-display text-sm sm:text-base font-bold text-[#FDE68A] leading-tight"
              >
                Installer Layali
              </h3>
              <p className="text-[11px] text-[#B8B2C8]">
                {isIOS ? 'Instructions Safari (iPhone / iPad)' : 'Instructions rapides'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les instructions d'installation"
            className="h-8 w-8 rounded-xl border border-white/15 bg-white/5 text-[#D6CEBA] hover:text-white inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#E8DFCB]">
            <li className="flex items-start gap-2.5 rounded-xl bg-[#090D24]/85 border border-white/10 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#FDE68A] font-extrabold text-xs">
                1
              </span>
              <span className="leading-snug">
                Appuie sur le bouton{' '}
                <strong className="text-[#FDE68A] inline-flex items-center gap-1">
                  Partager <Share className="w-3.5 h-3.5 inline" />
                </strong>{' '}
                dans la barre de Safari.
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl bg-[#090D24]/85 border border-white/10 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#FDE68A] font-extrabold text-xs">
                2
              </span>
              <span className="leading-snug">
                Fais défiler puis choisis{' '}
                <strong className="text-[#FDE68A] inline-flex items-center gap-1">
                  Sur l&apos;écran d&apos;accueil <PlusSquare className="w-3.5 h-3.5 inline" />
                </strong>
                .
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl bg-[#090D24]/85 border border-white/10 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#FDE68A] font-extrabold text-xs">
                3
              </span>
              <span className="leading-snug">
                Valide avec <strong className="text-[#FDE68A]">Ajouter</strong> pour lancer Layali
                en plein écran.
              </span>
            </li>
          </ol>
        ) : (
          <div className="space-y-2.5 text-xs sm:text-sm text-[#E8DFCB]">
            <p className="rounded-xl bg-[#090D24]/85 border border-white/10 p-3 leading-snug">
              <strong className="text-[#FDE68A]">Sur Chrome / Edge (ordinateur) :</strong> clique
              sur l&apos;icône d&apos;installation dans la barre d&apos;adresse (à droite de l&apos;URL)
              ou ouvre le menu → <strong className="text-[#FDE68A]">Installer Layali</strong>.
            </p>
            <p className="rounded-xl bg-[#090D24]/85 border border-white/10 p-3 leading-snug">
              <strong className="text-[#FDE68A]">Sur iPhone / iPad (Safari) :</strong> touche{' '}
              <strong className="text-[#FDE68A]">Partager</strong> puis{' '}
              <strong className="text-[#FDE68A]">Sur l&apos;écran d&apos;accueil</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[42px] rounded-xl border border-[#D4AF37]/45 bg-[#12163D] text-xs font-bold text-[#FDE68A] hover:border-[#D4AF37] cursor-pointer"
        >
          J&apos;ai compris
        </button>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
