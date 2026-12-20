import React, { useEffect, useState } from 'react';
import { getAvatarMeta } from '../../data/content';
import { RankName } from '../../game/engine';
import { withBasePath } from '../../utils/assetUrl';

export type GameIconName =
  | 'coin'
  | 'flame'
  | 'lamp'
  | 'turban'
  | 'carpet'
  | 'astrolabe'
  | 'eye'
  | 'tongue'
  | 'rank_voyageur'
  | 'rank_apprenti'
  | 'rank_marchand'
  | 'rank_vizir'
  | 'rank_sultan';

const ICON_PATHS: Record<GameIconName, string> = {
  coin: withBasePath('/assets/sprites/icons/coin.webp'),
  flame: withBasePath('/assets/sprites/icons/flame.webp'),
  lamp: withBasePath('/assets/sprites/icons/lamp.webp'),
  turban: withBasePath('/assets/sprites/icons/turban.webp'),
  carpet: withBasePath('/assets/sprites/icons/carpet.webp'),
  astrolabe: withBasePath('/assets/sprites/icons/astrolabe.webp'),
  eye: withBasePath('/assets/sprites/icons/eye.webp'),
  tongue: withBasePath('/assets/sprites/icons/tongue.webp'),
  rank_voyageur: withBasePath('/assets/sprites/icons/rank_voyageur.webp'),
  rank_apprenti: withBasePath('/assets/sprites/icons/rank_apprenti.webp'),
  rank_marchand: withBasePath('/assets/sprites/icons/rank_marchand.webp'),
  rank_vizir: withBasePath('/assets/sprites/icons/rank_vizir.webp'),
  rank_sultan: withBasePath('/assets/sprites/icons/rank_sultan.webp'),
};

const RANK_ICON_MAP: Record<RankName, GameIconName> = {
  Voyageur: 'rank_voyageur',
  'Apprenti magicien': 'rank_apprenti',
  Marchand: 'rank_marchand',
  Vizir: 'rank_vizir',
  Sultan: 'rank_sultan',
};

export function getRankIconName(rank: RankName): GameIconName {
  return RANK_ICON_MAP[rank] ?? 'rank_voyageur';
}

export function getShopItemIconName(itemId: string): GameIconName {
  switch (itemId) {
    case 'shop_lamp':
      return 'lamp';
    case 'shop_turban':
      return 'turban';
    case 'shop_carpet':
      return 'carpet';
    case 'shop_astrolabe':
    default:
      return 'astrolabe';
  }
}

const processedSpriteCache = new Map<string, string>();

function isLightBeigeBackground(r: number, g: number, b: number, a: number): boolean {
  if (a < 32) return true;
  // Light cream/beige backdrop and pale ground oval shadow
  const isBright = r >= 188 && g >= 158 && b >= 105;
  const isWarmBeige = r >= g - 12 && g >= b - 10 && r - b <= 105;
  return isBright && isWarmBeige;
}

/**
 * Flood-fills exterior transparent + light-beige pixels via an offscreen <canvas>
 * so characters and the flying carpet blend seamlessly over the starry night sky
 * without eroding enclosed cream robes inside dark ink outlines.
 */
function stripBeigeBackgroundOnCanvas(src: string): Promise<string> {
  const cached = processedSpriteCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(src);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        // Seed BFS from border pixels and already-transparent boundary pixels
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            const o = idx * 4;
            const a = data[o + 3];
            const isBorder = x === 0 || x === w - 1 || y === 0 || y === h - 1;
            if (a < 32 || (isBorder && isLightBeigeBackground(data[o], data[o + 1], data[o + 2], a))) {
              enqueue(idx);
            }
          }
        }

        while (head < tail) {
          const idx = queue[head++];
          const o = idx * 4;
          data[o + 3] = 0;

          const x = idx % w;
          const y = (idx - x) / w;

          const neighbors = [
            x > 0 ? idx - 1 : -1,
            x < w - 1 ? idx + 1 : -1,
            y > 0 ? idx - w : -1,
            y < h - 1 ? idx + w : -1,
          ];

          for (const nIdx of neighbors) {
            if (nIdx < 0 || visited[nIdx]) continue;
            const no = nIdx * 4;
            if (isLightBeigeBackground(data[no], data[no + 1], data[no + 2], data[no + 3])) {
              enqueue(nIdx);
            }
          }
        }

        // Soft 1px fringe cleanup on pixels bordering cleared background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const o = idx * 4;
            const r = data[o];
            const g = data[o + 1];
            const b = data[o + 2];
            const a = data[o + 3];
            if (
              a > 0 &&
              r >= 175 &&
              g >= 145 &&
              b >= 95 &&
              r - b <= 105 &&
              (visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w])
            ) {
              data[o + 3] = Math.round(a * 0.25);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        processedSpriteCache.set(src, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function useTransparentBeigeSrc(src: string, enabled = true): string {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    enabled ? processedSpriteCache.get(src) ?? src : src
  );

  useEffect(() => {
    if (!enabled) {
      setResolvedSrc(src);
      return;
    }
    let cancelled = false;
    stripBeigeBackgroundOnCanvas(src).then((out) => {
      if (!cancelled) setResolvedSrc(out);
    });
    return () => {
      cancelled = true;
    };
  }, [src, enabled]);

  return resolvedSrc;
}

export const GameIcon: React.FC<{
  name: GameIconName;
  alt?: string;
  className?: string;
  stripBeige?: boolean;
}> = ({ name, alt = '', className = 'w-5 h-5', stripBeige = false }) => {
  const rawSrc = ICON_PATHS[name];
  const src = useTransparentBeigeSrc(rawSrc, stripBeige);
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      decoding="async"
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
};

export const RankMedallion: React.FC<{
  rank: RankName;
  className?: string;
  alt?: string;
}> = ({ rank, className = 'w-6 h-6', alt = '' }) => (
  <GameIcon name={getRankIconName(rank)} alt={alt} className={className} />
);

export const HeroPortrait: React.FC<{
  avatarId: string;
  className?: string;
  rounded?: boolean;
}> = ({ avatarId, className = 'w-12 h-12', rounded = true }) => {
  const meta = getAvatarMeta(avatarId);
  return (
    <div
      className={`overflow-hidden bg-[#1B133B] border border-[#F5C542]/65 shadow-md shrink-0 ${
        rounded ? 'rounded-full' : 'rounded-2xl'
      } ${className}`}
    >
      <img
        src={withBasePath(`/assets/sprites/portraits/avatar_${meta.spriteIndex}.webp`)}
        alt={`Portrait de ${meta.name}`}
        decoding="async"
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
};

export const HeroFullBody: React.FC<{
  avatarId: string;
  className?: string;
  alt?: string;
  stripBeige?: boolean;
}> = ({
  avatarId,
  className = 'h-48 w-auto',
  alt,
  stripBeige = true,
}) => {
  const meta = getAvatarMeta(avatarId);
  const rawSrc = withBasePath(`/assets/sprites/bodies/body_${meta.spriteIndex}.webp`);
  const src = useTransparentBeigeSrc(rawSrc, stripBeige);

  return (
    <img
      src={src}
      alt={alt ?? `${meta.name} en pied`}
      decoding="async"
      className={`object-contain select-none drop-shadow-[0_10px_18px_rgba(3,5,18,0.65)] ${className}`}
    />
  );
};
