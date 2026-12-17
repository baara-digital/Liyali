import React from 'react';
import { Check, Lock } from 'lucide-react';
import { PathStageStatus } from '../../game/learningPath';

interface SculptedPathMedallionProps {
  idKey: string;
  status: PathStageStatus;
  levelNumber: number;
}

/**
 * Ornate, sculpted round golden medallion inspired by the illuminated gold &
 * laurel medallions in icones.webp. Renders distinct physical depth, beveled
 * rims, laurel leaves, and jewel-toned centers for completed, active, and locked stages.
 */
export const SculptedPathMedallion: React.FC<SculptedPathMedallionProps> = ({
  idKey,
  status,
  levelNumber,
}) => {
  const uid = idKey.replace(/[^a-zA-Z0-9_-]/g, '');
  const isCompleted = status === 'completed';
  const isActive = status === 'active';

  const outerRimId = `rim-${uid}`;
  const innerRimId = `irim-${uid}`;
  const faceId = `face-${uid}`;
  const glossId = `gloss-${uid}`;
  const laurelId = `laurel-${uid}`;

  // Tick angles for delicate engraved bezel notches around the rim
  const notchAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <span className="relative inline-flex items-center justify-center w-full h-full select-none pointer-events-none">
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(3,5,18,0.72)]"
      >
        <defs>
          {/* Outer Sculpted Metallic Rim */}
          <linearGradient id={outerRimId} x1="15%" y1="5%" x2="85%" y2="95%">
            {status === 'locked' ? (
              <>
                <stop offset="0%" stopColor="#8C744E" />
                <stop offset="42%" stopColor="#58462C" />
                <stop offset="78%" stopColor="#352919" />
                <stop offset="100%" stopColor="#1E170E" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FFF5BE" />
                <stop offset="28%" stopColor="#F5C542" />
                <stop offset="68%" stopColor="#C87E14" />
                <stop offset="100%" stopColor="#7C4308" />
              </>
            )}
          </linearGradient>

          {/* Recessed Inner Bevel Ring */}
          <linearGradient id={innerRimId} x1="85%" y1="95%" x2="15%" y2="5%">
            {status === 'locked' ? (
              <>
                <stop offset="0%" stopColor="#6D5A3E" />
                <stop offset="100%" stopColor="#201912" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="48%" stopColor="#9A590D" />
                <stop offset="100%" stopColor="#522B05" />
              </>
            )}
          </linearGradient>

          {/* Inner Enamel / Solid Gold Medallion Face */}
          <radialGradient id={faceId} cx="38%" cy="32%" r="68%">
            {isCompleted ? (
              <>
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="48%" stopColor="#059669" />
                <stop offset="86%" stopColor="#065F46" />
                <stop offset="100%" stopColor="#043A2C" />
              </>
            ) : isActive ? (
              <>
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="28%" stopColor="#FDE047" />
                <stop offset="68%" stopColor="#E59E1B" />
                <stop offset="100%" stopColor="#9A530B" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#2A3256" />
                <stop offset="55%" stopColor="#161C36" />
                <stop offset="100%" stopColor="#0B0E20" />
              </>
            )}
          </radialGradient>

          {/* Curved Specular Highlight */}
          <linearGradient id={glossId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={status === 'locked' ? '0.18' : '0.48'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Laurel Wreath Leaves Gradient */}
          <linearGradient id={laurelId} x1="0%" y1="0%" x2="100%" y2="100%">
            {status === 'locked' ? (
              <>
                <stop offset="0%" stopColor="#7C6848" />
                <stop offset="100%" stopColor="#3B2E1E" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="55%" stopColor="#D9921C" />
                <stop offset="100%" stopColor="#7E4509" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Dark umber contour outline */}
        <circle
          cx="50"
          cy="50"
          r="44.5"
          fill={status === 'locked' ? '#14100C' : '#3B1E06'}
        />

        {/* Thick beveled gold/bronze outer bezel */}
        <circle cx="50" cy="50" r="43" fill={`url(#${outerRimId})`} />

        {/* Engraved bezel notches around rim */}
        <g opacity={status === 'locked' ? 0.35 : 0.65}>
          {notchAngles.map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="9"
              x2="50"
              y2="13.5"
              stroke={status === 'locked' ? '#1E170E' : '#6B3606'}
              strokeWidth="1.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>

        {/* Recessed bevel step */}
        <circle cx="50" cy="50" r="35.5" fill={`url(#${innerRimId})`} />

        {/* Medallion core face (Emerald, Bright Gold, or Dark Obsidian) */}
        <circle cx="50" cy="50" r="33" fill={`url(#${faceId})`} />

        {/* Delicate 8-point geometric star engraving on active/completed face */}
        {status !== 'locked' && (
          <g
            opacity={isCompleted ? 0.16 : 0.22}
            stroke={isCompleted ? '#A7F3D0' : '#78350F'}
            strokeWidth="1"
            fill="none"
          >
            <rect x="33" y="33" width="34" height="34" rx="2" />
            <rect
              x="33"
              y="33"
              width="34"
              height="34"
              rx="2"
              transform="rotate(45 50 50)"
            />
            <circle cx="50" cy="50" r="26" strokeDasharray="3 3" />
          </g>
        )}

        {/* Top-arc specular sheen */}
        <path
          d="M 22 44 A 29 29 0 0 1 78 44 A 34 22 0 0 0 22 44 Z"
          fill={`url(#${glossId})`}
        />

        {/* Top jewel/crown clasp dot */}
        <circle
          cx="50"
          cy="8.5"
          r="3.2"
          fill={isCompleted ? '#34D399' : isActive ? '#FFFBEB' : '#58462C'}
          stroke={status === 'locked' ? '#201912' : '#78350F'}
          strokeWidth="1.2"
        />

        {/* Sculpted Golden Laurel Leaves hugging lower-left & lower-right rim */}
        <g
          fill={`url(#${laurelId})`}
          stroke={status === 'locked' ? '#1E170E' : '#5B2E06'}
          strokeWidth="0.9"
        >
          {/* Left branch */}
          <ellipse cx="14" cy="60" rx="3.2" ry="6.2" transform="rotate(-24 14 60)" />
          <ellipse cx="19" cy="71" rx="3.2" ry="6.4" transform="rotate(-42 19 71)" />
          <ellipse cx="28" cy="80" rx="3.2" ry="6.4" transform="rotate(-62 28 80)" />
          <ellipse cx="39" cy="86" rx="3.0" ry="6.0" transform="rotate(-78 39 86)" />
          {/* Right branch */}
          <ellipse cx="86" cy="60" rx="3.2" ry="6.2" transform="rotate(24 86 60)" />
          <ellipse cx="81" cy="71" rx="3.2" ry="6.4" transform="rotate(42 81 71)" />
          <ellipse cx="72" cy="80" rx="3.2" ry="6.4" transform="rotate(62 72 80)" />
          <ellipse cx="61" cy="86" rx="3.0" ry="6.0" transform="rotate(78 61 86)" />
          {/* Bottom knot */}
          <circle cx="50" cy="88.5" r="3.4" />
        </g>
      </svg>

      {/* Foreground Center Emblem */}
      {isCompleted ? (
        <Check
          className="relative z-10 w-8 h-8 sm:w-9 sm:h-9 text-[#FFFDF5] stroke-[3.4] drop-shadow-[0_2px_3px_rgba(3,40,28,0.85)]"
          aria-hidden="true"
        />
      ) : isActive ? (
        <span
          className="relative z-10 font-sans text-2xl sm:text-[30px] font-black leading-none tabular-nums text-[#361B04] drop-shadow-[0_1px_0_rgba(255,250,220,0.8)]"
        >
          {levelNumber}
        </span>
      ) : (
        <Lock
          className="relative z-10 w-6 h-6 text-[#B6A78A] drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]"
          aria-hidden="true"
        />
      )}
    </span>
  );
};
