import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ILLUSTRATIONS } from '../../data/illustrations';
import {
  CAVE_OPEN_DURATION_MS,
  CAVE_REDUCED_OPEN_DURATION_MS,
} from '../../game/caveGate';
import { MusicToggleButton } from '../ui/MusicToggleButton';

interface CaveWelcomeScreenProps {
  onOpeningStart?: () => void;
  onEntered: () => void;
}

const NIGHT_STARS = [
  { left: '8%', top: '7%', size: 2.5, dur: '3.2s', delay: '0s' },
  { left: '16%', top: '14%', size: 3, dur: '4.1s', delay: '0.6s' },
  { left: '25%', top: '6%', size: 2, dur: '3.7s', delay: '1.1s' },
  { left: '38%', top: '11%', size: 2.5, dur: '4.4s', delay: '0.3s' },
  { left: '52%', top: '5%', size: 3, dur: '3.5s', delay: '1.4s' },
  { left: '64%', top: '12%', size: 2, dur: '4.0s', delay: '0.8s' },
  { left: '76%', top: '7%', size: 3, dur: '3.3s', delay: '0.2s' },
  { left: '88%', top: '13%', size: 2.5, dur: '4.5s', delay: '1.2s' },
  { left: '93%', top: '6%', size: 2, dur: '3.8s', delay: '0.5s' },
];

const STONE_DOORS_DUST = [
  { left: '14%', top: '26%', size: 4, dur: '6.4s', delay: '0s' },
  { left: '30%', top: '68%', size: 3, dur: '7.2s', delay: '0.9s' },
  { left: '50%', top: '18%', size: 4.5, dur: '5.8s', delay: '0.4s' },
  { left: '72%', top: '62%', size: 3.5, dur: '6.9s', delay: '1.3s' },
  { left: '85%', top: '28%', size: 4, dur: '7.5s', delay: '0.7s' },
];

const CarvedDoorPanel: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 360 800"
      preserveAspectRatio={isLeft ? 'xMaxYMid slice' : 'xMinYMid slice'}
      aria-hidden="true"
      className="w-full h-full block select-none"
    >
      <defs>
        <linearGradient id={`stoneBase-${side}`} x1="0" y1="0" x2={isLeft ? '1' : '0'} y2="1">
          <stop offset="0%" stopColor="#261D29" />
          <stop offset="35%" stopColor="#1B1420" />
          <stop offset="75%" stopColor="#140F19" />
          <stop offset="100%" stopColor="#0D0912" />
        </linearGradient>
        <linearGradient id={`goldTrim-${side}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#E0A82E" />
          <stop offset="100%" stopColor="#9A6B16" />
        </linearGradient>
        <radialGradient id={`sealGlow-${side}`} cx={isLeft ? '100%' : '0%'} cy="50%" r="55%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#D9A72E" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#D9A72E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Carved basalt & desert sandstone slab */}
      <rect width="360" height="800" fill={`url(#stoneBase-${side})`} />

      {/* Subtle carved ashlar stone courses */}
      <g stroke="#3A2B32" strokeWidth="1.5" opacity="0.55">
        <line x1="0" y1="160" x2="360" y2="160" />
        <line x1="0" y1="320" x2="360" y2="320" />
        <line x1="0" y1="480" x2="360" y2="480" />
        <line x1="0" y1="640" x2="360" y2="640" />
        <line x1={isLeft ? 130 : 230} y1="0" x2={isLeft ? 130 : 230} y2="160" />
        <line x1={isLeft ? 220 : 140} y1="160" x2={isLeft ? 220 : 140} y2="320" />
        <line x1={isLeft ? 145 : 215} y1="480" x2={isLeft ? 145 : 215} y2="640" />
      </g>

      {/* Warm golden aura radiating toward the center seam */}
      <rect width="360" height="800" fill={`url(#sealGlow-${side})`} />

      {/* Recessed sculpted door frame with gilded bevel */}
      <rect
        x={isLeft ? 24 : 14}
        y="24"
        width="322"
        height="752"
        rx="8"
        fill="rgba(12, 8, 18, 0.42)"
        stroke={`url(#goldTrim-${side})`}
        strokeWidth="3.5"
      />
      <rect
        x={isLeft ? 40 : 30}
        y="42"
        width="290"
        height="716"
        rx="4"
        fill="none"
        stroke="#D9A72E"
        strokeWidth="1.2"
        opacity="0.55"
      />

      {/* Upper & lower carved arabesque arches */}
      <g
        transform={isLeft ? 'translate(185, 130)' : 'translate(175, 130)'}
        stroke={`url(#goldTrim-${side})`}
        fill="none"
      >
        <path
          d="M-95 75 L-95 -10 Q-95 -70 0 -86 Q95 -70 95 -10 L95 75 Z"
          strokeWidth="2.4"
          fill="rgba(245, 197, 66, 0.04)"
        />
        <path d="M-70 58 L-70 -6 Q-70 -50 0 -62 Q70 -50 70 -6 L70 58 Z" strokeWidth="1.2" opacity="0.65" />
        <circle cx="0" cy="-12" r="20" strokeWidth="1.5" opacity="0.7" />
        <polygon points="0,-32 14,0 0,32 -14,0" strokeWidth="1.2" opacity="0.6" />
      </g>

      <g
        transform={isLeft ? 'translate(185, 650)' : 'translate(175, 650)'}
        stroke={`url(#goldTrim-${side})`}
        fill="none"
      >
        <rect x="-95" y="-75" width="190" height="150" rx="6" strokeWidth="2.2" fill="rgba(245, 197, 66, 0.035)" />
        <rect x="-75" y="-56" width="150" height="112" rx="4" strokeWidth="1.1" opacity="0.6" />
        <polygon points="0,-42 42,0 0,42 -42,0" strokeWidth="1.6" opacity="0.75" />
      </g>

      {/* Split Central 8-Pointed Seal aligned at seam (x=360 for left, x=0 for right) */}
      <g
        transform={isLeft ? 'translate(360, 400)' : 'translate(0, 400)'}
        stroke={`url(#goldTrim-${side})`}
        fill="none"
      >
        <circle r="134" strokeWidth="4" fill="rgba(245, 197, 66, 0.08)" />
        <circle r="110" strokeWidth="1.6" opacity="0.75" />
        <rect x="-82" y="-82" width="164" height="164" strokeWidth="2.4" opacity="0.88" />
        <rect
          x="-82"
          y="-82"
          width="164"
          height="164"
          transform="rotate(45)"
          strokeWidth="2.4"
          opacity="0.88"
        />
        <circle r="44" strokeWidth="2.8" fill="rgba(245, 197, 66, 0.16)" />
      </g>

      {/* Forged Brass & Gold Ring Knocker */}
      <g transform={isLeft ? 'translate(148, 400)' : 'translate(212, 400)'}>
        <circle r="22" fill="#2A1C11" stroke={`url(#goldTrim-${side})`} strokeWidth="3.2" />
        <circle r="8" fill={`url(#goldTrim-${side})`} />
        <circle cy="30" r="26" fill="none" stroke={`url(#goldTrim-${side})`} strokeWidth="5.8" />
      </g>

      {/* Central gilded meeting jamb */}
      <rect
        x={isLeft ? 352 : 0}
        y="0"
        width="8"
        height="800"
        fill={`url(#goldTrim-${side})`}
        opacity="0.9"
      />
    </svg>
  );
};

export const CaveWelcomeScreen: React.FC<CaveWelcomeScreenProps> = ({
  onOpeningStart,
  onEntered,
}) => {
  const [phase, setPhase] = useState<'closed' | 'opening'>('closed');
  const [sheherazadeImgError, setSheherazadeImgError] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleOpenCave = useCallback(() => {
    if (phase === 'opening') return;
    onOpeningStart?.();
    setPhase('opening');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced
      ? CAVE_REDUCED_OPEN_DURATION_MS
      : CAVE_OPEN_DURATION_MS;

    timerRef.current = window.setTimeout(() => {
      onEntered();
    }, duration);
  }, [phase, onOpeningStart, onEntered]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (phase !== 'closed') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        handleOpenCave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleOpenCave]);

  const isOpening = phase === 'opening';

  return (
    <section
      data-testid="cave-welcome-screen"
      data-cave-state={phase}
      aria-label="Entrée de la Caverne d'Ali Baba"
      className={`fixed inset-0 z-[95] overflow-hidden select-none ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top-right Music Speaker Toggle */}
      <div
        className={`fixed top-3.5 right-3.5 z-20 transition-opacity duration-300 ${
          isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <MusicToggleButton testId="cave-music-toggle-btn" className="h-9 w-9 shadow-lg" />
      </div>

      {/* Radiant Golden Light Halo behind the parting doors */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          isOpening ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute inset-0 animate-cave-halo bg-[radial-gradient(ellipse_at_center,rgba(255,247,214,0.92)_0%,rgba(245,197,66,0.58)_28%,rgba(251,146,60,0.22)_54%,transparent_78%)]" />
      </div>

      {/* Left Monumental Carved Stone & Gold Door */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1/2 will-change-transform transition-transform duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? '-translate-x-[104%]' : 'translate-x-0'
        }`}
      >
        <CarvedDoorPanel side="left" />
        {/* Soft desert night vignette on outer left rock cliff */}
        <div className="absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#050814]/80 to-transparent pointer-events-none" />
      </div>

      {/* Right Monumental Carved Stone & Gold Door */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 right-0 w-1/2 will-change-transform transition-transform duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? 'translate-x-[104%]' : 'translate-x-0'
        }`}
      >
        <CarvedDoorPanel side="right" />
        {/* Soft desert night vignette on outer right rock cliff */}
        <div className="absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#050814]/80 to-transparent pointer-events-none" />
      </div>

      {/* Starry Desert Archway Header & Swaying Brass Lanterns (fades as doors open) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Sculpted Starry Desert Sky & Cavern Arch Lintel */}
        <div className="absolute inset-x-0 top-0 h-32 sm:h-40 overflow-hidden">
          <img
            src={ILLUSTRATIONS.homeDesert}
            alt=""
            className="w-full h-full object-cover object-[50%_20%] opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050814]/25 via-[#050814]/45 to-[#0D0912]" />
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-16 sm:h-20"
          >
            <path
              d="M0 160 L0 110 Q360 15 720 15 Q1080 15 1440 110 L1440 160 Z"
              fill="#140F19"
              opacity="0.92"
            />
            <path
              d="M0 110 Q360 15 720 15 Q1080 15 1440 110"
              fill="none"
              stroke="#F5C542"
              strokeWidth="3"
              opacity="0.72"
            />
          </svg>
        </div>

        {/* Twinkling desert stars */}
        {NIGHT_STARS.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FEF3C7] animate-twinkle"
            style={
              {
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                boxShadow: '0 0 8px rgba(253, 230, 138, 0.9)',
                '--twinkle-duration': s.dur,
                '--twinkle-delay': s.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Golden Center Seam Glow when closed */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-gradient-to-b from-transparent via-[#FDE68A]/50 to-transparent opacity-80" />

        {/* Hanging Brass Lanterns Left & Right */}
        <svg
          viewBox="0 0 64 130"
          className="hidden sm:block absolute left-8 top-0 w-12 h-24 animate-sway"
          style={{ '--sway-duration': '4.8s' } as React.CSSProperties}
        >
          <line x1="32" y1="0" x2="32" y2="42" stroke="#D9A72E" strokeWidth="2.5" />
          <path d="M22 42 L42 42 L48 56 L16 56 Z" fill="#B8821D" stroke="#FDE68A" strokeWidth="1.5" />
          <path d="M16 56 L48 56 L44 96 L20 96 Z" fill="rgba(251,146,60,0.45)" stroke="#F5C542" strokeWidth="2" />
          <ellipse cx="32" cy="76" rx="9" ry="14" fill="#FDE68A" opacity="0.85" />
          <path d="M20 96 L44 96 L32 114 Z" fill="#9A6B16" stroke="#FDE68A" strokeWidth="1.5" />
        </svg>

        <svg
          viewBox="0 0 64 130"
          className="hidden sm:block absolute right-8 top-0 w-12 h-24 animate-sway"
          style={{ '--sway-duration': '5.4s', '--sway-delay': '0.9s' } as React.CSSProperties}
        >
          <line x1="32" y1="0" x2="32" y2="42" stroke="#D9A72E" strokeWidth="2.5" />
          <path d="M22 42 L42 42 L48 56 L16 56 Z" fill="#B8821D" stroke="#FDE68A" strokeWidth="1.5" />
          <path d="M16 56 L48 56 L44 96 L20 96 Z" fill="rgba(251,146,60,0.45)" stroke="#F5C542" strokeWidth="2" />
          <ellipse cx="32" cy="76" rx="9" ry="14" fill="#FDE68A" opacity="0.85" />
          <path d="M20 96 L44 96 L32 114 Z" fill="#9A6B16" stroke="#FDE68A" strokeWidth="1.5" />
        </svg>

        {/* Golden floating dust motes */}
        {STONE_DOORS_DUST.map((d, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FDE68A] animate-firefly"
            style={
              {
                left: d.left,
                top: d.top,
                width: `${d.size}px`,
                height: `${d.size}px`,
                boxShadow: '0 0 10px rgba(245, 197, 66, 0.85)',
                '--ff-duration': d.dur,
                '--ff-delay': d.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Central Welcome Lockup: Shéhérazade + Welcome Message + "Sésame, ouvre-toi !" */}
      <div
        className={`relative z-10 h-full w-full flex items-center justify-center px-4 py-4 sm:p-6 transition-all duration-400 ${
          isOpening ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <div className="w-full max-w-md sm:max-w-lg rounded-3xl border border-[#F5C542]/55 bg-[#070B1E]/90 px-5 py-5 sm:px-7 sm:py-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.82)] space-y-3.5 sm:space-y-4">
          {/* App Title Lockup */}
          <div className="space-y-1">
            <div className="flex items-baseline justify-center gap-3">
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FDE68A] tracking-wide">
                Layali
              </h1>
              <span className="font-arabic text-2xl sm:text-4xl text-[#2DD4BF]" lang="ar">
                ليالي
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#E5D7B8]">
              Les Mille et Une Nuits de l&apos;Arabe
            </p>
          </div>

          {/* Shéhérazade Portrait in Ornate Gilded Frame */}
          <div className="flex flex-col items-center">
            <div className="relative flex items-center justify-center p-2">
              {/* Ornamental golden filigree SVG halo around Shéhérazade */}
              <svg
                viewBox="0 0 160 160"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <defs>
                  <linearGradient id="ornateFrameGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="50%" stopColor="#F5C542" />
                    <stop offset="100%" stopColor="#B8821D" />
                  </linearGradient>
                </defs>
                <circle
                  cx="80"
                  cy="80"
                  r="74"
                  fill="none"
                  stroke="url(#ornateFrameGold)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="url(#ornateFrameGold)"
                  strokeWidth="1.2"
                  strokeDasharray="6 4"
                />
                {/* 4 cardinal diamond filigree ornaments */}
                <polygon points="80,2 85,10 80,18 75,10" fill="#FDE68A" />
                <polygon points="80,142 85,150 80,158 75,150" fill="#FDE68A" />
                <polygon points="2,80 10,75 18,80 10,85" fill="#FDE68A" />
                <polygon points="142,80 150,75 158,80 150,85" fill="#FDE68A" />
              </svg>

              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#F5C542] bg-[#1B133B] shadow-[0_0_28px_rgba(245,197,66,0.35)]">
                {!sheherazadeImgError ? (
                  <img
                    src={ILLUSTRATIONS.sheherazadePortrait}
                    alt="Portrait de Shéhérazade"
                    referrerPolicy="no-referrer"
                    onError={() => setSheherazadeImgError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2A1D54] to-[#140E2E] text-lg font-display text-[#FDE68A]">
                    Shéhérazade
                  </div>
                )}
              </div>
            </div>
            <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#F5C542]">
              Shéhérazade
            </p>
          </div>

          {/* Warm & Mysterious Welcome Message */}
          <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-[#F5EFE0]">
            Entre sous la voûte étoilée des Mille et Une Nuits. Derrière ces portes de pierre et
            d&apos;or sommeillent les contes anciens et les secrets de la langue arabe.
          </p>

          {/* Primary Luminous Gold CTA: Sésame, ouvre-toi ! */}
          <div className="pt-1 space-y-2.5">
            <button
              type="button"
              data-start="true"
              onClick={handleOpenCave}
              className="group relative w-full sm:w-auto min-w-[270px] min-h-[60px] px-7 py-3 rounded-2xl gold-cta border border-[#FEF3C7]/60 shadow-[0_0_32px_rgba(245,197,66,0.48)] hover:shadow-[0_0_44px_rgba(245,197,66,0.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF3C7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B1E] transition-all cursor-pointer inline-flex flex-col items-center justify-center"
            >
              <span className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold text-[#1F1206]">
                <Sparkles className="w-4 h-4 text-[#7C4A03]" />
                <span>Sésame, ouvre-toi !</span>
              </span>
              <span
                lang="ar"
                className="font-arabic text-lg sm:text-xl font-bold text-[#422006] leading-tight mt-0.5"
              >
                افْتَحْ يَا سِمْسِم
              </span>
            </button>

            <p className="text-[11px] text-[#B8B2C8]">
              Touche le sceau d&apos;or ou appuie sur Entrée pour ouvrir la caverne
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
