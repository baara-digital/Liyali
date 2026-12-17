import React from 'react';
import { HeroProfile } from '../../game/engine';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ProgressiveImage } from '../ui/ProgressiveImage';

interface ComicPanelArtworkProps {
  panelId: string;
  hero: HeroProfile;
  equippedItems: string[];
  sellerChoice?: 'A' | 'B' | 'C' | null;
  strangerChoice?: 'A' | 'B' | 'C' | null;
}

const PANEL_META: Record<
  string,
  {
    src: string;
    alt: string;
    aspectClass: string;
    imgPos?: string;
    priority?: boolean;
  }
> = {
  p1: {
    src: ILLUSTRATIONS.comicP1,
    alt: "L'oasis au lever du soleil, entourée de dunes dorées, de palmiers et d'une caravane au loin",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
    priority: true,
  },
  p2: {
    src: ILLUSTRATIONS.comicP2,
    alt: "Le voyageur traverse le marché de l'oasis entre les tentes et les étals animés",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
    priority: true,
  },
  p3: {
    src: ILLUSTRATIONS.comicP3,
    alt: 'Gros plan sur le vendeur de dattes souriant devant un grand palmier et des paniers remplis',
    aspectClass: 'aspect-[4/3]',
    imgPos: 'object-[50%_28%]',
  },
  p4: {
    src: ILLUSTRATIONS.comicP3,
    alt: 'Le vendeur de dattes souriant attend ta réponse devant son étal',
    aspectClass: 'aspect-[16/7]',
    imgPos: 'object-[50%_24%]',
  },
  p5: {
    src: ILLUSTRATIONS.comicP3,
    alt: 'Gros plan sur la main du vendeur qui te tend une datte dorée',
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[44%_72%]',
  },
  p6: {
    src: ILLUSTRATIONS.comicP6,
    alt: 'Un étranger en turban et son chameau se tiennent au sommet d’une dune dorée surplombant l’oasis',
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  p7: {
    src: ILLUSTRATIONS.comicP6,
    alt: "L'étranger au turban bleu et son chameau attendent ta réponse",
    aspectClass: 'aspect-[16/7]',
    imgPos: 'object-[50%_24%]',
  },
  p8: {
    src: ILLUSTRATIONS.comicP8,
    alt: "L'étranger paie le vendeur avec des pièces d'or étincelantes au marché de l'oasis",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  p9: {
    src: ILLUSTRATIONS.comicP9,
    alt: "La nuit tombe sur l'oasis tandis que l'étranger s'éloigne vers les dunes avec une lueur mystérieuse dans la main",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
};

export const ComicPanelArtwork: React.FC<ComicPanelArtworkProps> = ({
  panelId,
  sellerChoice,
  strangerChoice,
}) => {
  const base = PANEL_META[panelId] ?? PANEL_META.p9;

  let resolvedSrc = base.src;
  let resolvedAlt = base.alt;
  let resolvedPos = base.imgPos ?? 'object-center';
  let zoomHandCrop = false;

  if (panelId === 'p5') {
    resolvedSrc = ILLUSTRATIONS.comicP3;
    if (sellerChoice === 'A') {
      zoomHandCrop = true;
    } else {
      resolvedAlt = 'Le vendeur de dattes souriant répète son bonjour du matin';
      resolvedPos = 'object-[50%_28%]';
    }
  } else if (panelId === 'p8') {
    if (strangerChoice === 'A') {
      resolvedSrc = ILLUSTRATIONS.comicP8;
    } else {
      resolvedSrc = ILLUSTRATIONS.comicP6;
      resolvedAlt = "L'étranger en turban bleu attend une réponse de paix complète";
      resolvedPos = 'object-[50%_24%]';
    }
  }

  return (
    <div className="relative w-full overflow-hidden bg-[#0A0817] border-b border-[#F5C542]/45">
      <div className={`relative w-full overflow-hidden ${base.aspectClass}`}>
        <div
          className={`w-full h-full transition-transform duration-500 ${
            zoomHandCrop ? 'scale-[2.25] origin-[44%_72%]' : ''
          }`}
        >
          <ProgressiveImage
            src={resolvedSrc}
            alt={resolvedAlt}
            priority={Boolean(base.priority)}
            className="w-full h-full"
            imgClassName={`w-full h-full object-cover ${resolvedPos}`}
          />
        </div>
        {/* Subtle inner gold vignette edge */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(6,9,25,0.45)] ring-1 ring-inset ring-[#F5C542]/30"
        />
      </div>
    </div>
  );
};
