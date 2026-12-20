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
    src: ILLUSTRATIONS.comicP3,
    alt: 'Le vendeur de dattes souriant te tend une datte dorée',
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
  c2_p1: {
    src: ILLUSTRATIONS.ch2Case1,
    alt: "L'étranger au turban bleu se tient souriant près du puits de l'oasis entouré de palmiers",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
    priority: true,
  },
  c2_p2: {
    src: ILLUSTRATIONS.ch2Case2,
    alt: "Gros plan sur l'étranger au turban bleu qui se penche en souriant sous les lanternes de l'oasis",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
    priority: true,
  },
  c2_p3: {
    src: ILLUSTRATIONS.ch2Case2,
    alt: "L'étranger au turban bleu écoute attentivement ta réponse",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c2_p4: {
    src: ILLUSTRATIONS.ch2Case4,
    alt: "L'étranger pose chaleureusement la main sur son cœur près du bassin de l'oasis",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c2_p5: {
    src: ILLUSTRATIONS.ch2Case5,
    alt: "L'étranger au turban bleu évoque ta famille avec émotion, la main sur le cœur devant les dunes",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c2_p6: {
    src: ILLUSTRATIONS.ch2Case6,
    alt: "L'étranger tient son bâton de voyageur devant le crépuscule doré des dunes",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c2_p7: {
    src: ILLUSTRATIONS.ch2Case6,
    alt: "L'étranger attend avec bienveillance des nouvelles de ta mère",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c2_p8: {
    src: ILLUSTRATIONS.ch2Case8,
    alt: "L'étranger tend la main et désigne les dunes dorées du désert à l'horizon",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c2_p9: {
    src: ILLUSTRATIONS.ch2Case9,
    alt: "L'étranger marche sur le sentier des dunes vers un campement illuminé sous le croissant de lune",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c3_p1: {
    src: ILLUSTRATIONS.ch3Case1,
    alt: "Au cœur des dunes, l'étranger se tient devant l'entrée secrète et lumineuse d'une grotte mystérieuse",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_22%]',
    priority: true,
  },
  c3_p2: {
    src: ILLUSTRATIONS.ch3Case2,
    alt: "L'étranger désigne le couloir sombre de la grotte éclairé par une torche",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
    priority: true,
  },
  c3_p3: {
    src: ILLUSTRATIONS.ch3Case2,
    alt: "L'étranger montre l'intérieur sombre de la grotte et attend ta question",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c3_p4: {
    src: ILLUSTRATIONS.ch3Case4,
    alt: "Dans un passage de pierre éclairé par une lanterne, l'étranger indique la droite et la gauche",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c3_p5: {
    src: ILLUSTRATIONS.ch3Case5,
    alt: "La salle aux trésors remplie de pièces d'or et d'arbres aux fruits de pierres précieuses, avec la vieille lampe sur un socle",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c3_p6: {
    src: ILLUSTRATIONS.ch3Case6,
    alt: "L'étranger impatient se penche à l'entrée de la grotte en tendant la main pour réclamer la lampe",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_22%]',
  },
  c3_p7: {
    src: ILLUSTRATIONS.ch3Case6,
    alt: "L'étranger attend que tu lui donnes la lampe avant de te laisser sortir",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_22%]',
  },
  c3_p8: {
    src: ILLUSTRATIONS.ch3Case8,
    alt: "L'étranger furieux lève ses mains entourées de magie bleue pour sceller la lourde porte de pierre de la grotte",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c3_p9: {
    src: ILLUSTRATIONS.ch3Case9,
    alt: "Dans la grotte plongée dans l'obscurité, la vieille lampe en laiton brille sous un mince rayon de lumière",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c4_p1: {
    src: ILLUSTRATIONS.ch4Case1,
    alt: "Tes mains frottent la vieille lampe et un tourbillon de fumée turquoise et dorée jaillit dans la grotte sombre",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
    priority: true,
  },
  c4_p2: {
    src: ILLUSTRATIONS.ch4Case2,
    alt: "Un grand génie bleu souriant surgit de la lampe magique au milieu des trésors et des arbres aux fruits précieux",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
    priority: true,
  },
  c4_p3: {
    src: ILLUSTRATIONS.ch4Case3,
    alt: "Le génie lève trois doigts au-dessus de la lampe dans une pluie d'étincelles dorées pour t'annoncer trois vœux",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_16%]',
    priority: true,
  },
  c4_p4: {
    src: ILLUSTRATIONS.ch4Case3,
    alt: "Le génie lève trois doigts et attend ton premier vœu",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_16%]',
  },
  c4_p5: {
    src: ILLUSTRATIONS.ch4Case5,
    alt: "Sur un plateau d'argent dans la grotte : du pain chaud, un pichet d'eau fraîche et des dattes dorées",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c4_p6: {
    src: ILLUSTRATIONS.ch4Case6,
    alt: "Le génie bleu croise les bras en souriant avec bienveillance au milieu de la salle aux trésors",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_16%]',
  },
  c4_p7: {
    src: ILLUSTRATIONS.ch4Case7,
    alt: "Le génie se penche en souriant et attend ton prochain vœu",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_16%]',
  },
  c4_p8: {
    src: ILLUSTRATIONS.ch4Case8,
    alt: "D'un claquement de doigts, le génie ouvre un portail magique turquoise et or donnant sur le désert étoilé",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
  },
  c4_p9: {
    src: ILLUSTRATIONS.ch4Case9,
    alt: "Sous le croissant de lune et les étoiles du désert, un coffre ouvert déborde d'or avec la lampe magique posée dessus",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c5_p1: {
    src: ILLUSTRATIONS.ch5Case1,
    alt: "La princesse en robe émeraude et or se penche gracieusement sur son balcon de marbre blanc fleuri de jasmin",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
    priority: true,
  },
  c5_p2: {
    src: ILLUSTRATIONS.ch5Case2,
    alt: "Sous une arche de marbre éclairée par une lanterne dorée et le croissant de lune, la princesse t'accueille avec un sourire",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_20%]',
    priority: true,
  },
  c5_p3: {
    src: ILLUSTRATIONS.ch5Case3,
    alt: "La princesse sourit depuis son balcon ensoleillé dans sa robe émeraude et or",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c5_p4: {
    src: ILLUSTRATIONS.ch5Case4,
    alt: "Trois coffres sculptés débordent d'or, de rubis, d'émeraudes et de perles devant le trône royal du Sultan",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c5_p5: {
    src: ILLUSTRATIONS.ch5Case5,
    alt: "Assis sur son trône d'or, le Sultan en manteau cramoisi brodé t'interroge avec un regard perçant",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c5_p6: {
    src: ILLUSTRATIONS.ch5Case5,
    alt: "Le Sultan attend ta réponse depuis son trône d'or",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c5_p7: {
    src: ILLUSTRATIONS.ch5Case7,
    alt: "Un somptueux palais de marbre blanc et d'or s'élève magiquement sous les étoiles et le croissant de lune face aux dunes",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c5_p8: {
    src: ILLUSTRATIONS.ch5Case8,
    alt: "Émerveillé, le Sultan ouvre grand les bras en souriant devant le palais resplendissant au lever du soleil",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c5_p9: {
    src: ILLUSTRATIONS.ch5Case9,
    alt: "La princesse sourit au cœur de la grande fête royale éclairée de lanternes, autour d'une fontaine dorée et d'un festin",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c6_p1: {
    src: ILLUSTRATIONS.ch6Case1,
    alt: "Un faux marchand en cape rapiécée porte des paniers remplis de lampes dorées neuves devant le palais blanc",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
    priority: true,
  },
  c6_p2: {
    src: ILLUSTRATIONS.ch6Case2,
    alt: "Le faux marchand sourit en proposant ses lampes neuves devant les grandes portes dorées du palais",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_16%]',
    priority: true,
  },
  c6_p3: {
    src: ILLUSTRATIONS.ch6Case3,
    alt: "Le faux marchand tend une lampe dorée étincelante à la princesse intriguée",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
    priority: true,
  },
  c6_p4: {
    src: ILLUSTRATIONS.ch6Case4,
    alt: "Le magicien déguisé, les yeux luisants d'un éclat doré menaçant, désigne la vieille lampe en laiton",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c6_p5: {
    src: ILLUSTRATIONS.ch6Case5,
    alt: "Avec le sourire, la princesse remet la vieille lampe ternie au marchand contre une lampe neuve dorée",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c6_p6: {
    src: ILLUSTRATIONS.ch6Case6,
    alt: "Un tourbillon magique violet et turquoise soulève le palais entier dans les airs au milieu des éclairs",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c6_p7: {
    src: ILLUSTRATIONS.ch6Case7,
    alt: "Au clair de lune, seul le cercle de pierres et des étincelles bleues restent là où se dressait le palais",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c6_p8: {
    src: ILLUSTRATIONS.ch6Case7,
    alt: "Les ruines désertes du palais brillent faiblement sous les étoiles du désert",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c6_p9: {
    src: ILLUSTRATIONS.ch6Case9,
    alt: "À cheval sous le croissant de lune, tu suis la piste magique bleutée à travers les dunes vers le palais lointain",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c7_p1: {
    src: ILLUSTRATIONS.ch7Case1,
    alt: "Au crépuscule, ton palais de marbre se dresse solitaire sur un plateau entouré de montagnes du désert",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
    priority: true,
  },
  c7_p2: {
    src: ILLUSTRATIONS.ch7Case2,
    alt: "Dans un couloir de pierre éclairé par une torche, la princesse te chuchote où se trouve la lampe",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
    priority: true,
  },
  c7_p3: {
    src: ILLUSTRATIONS.ch7Case2,
    alt: "La princesse attend ton plan dans le couloir secret du palais",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c7_p4: {
    src: ILLUSTRATIONS.ch7Case4,
    alt: "Auprès d'une coupe d'or contenant une potion de sommeil, une main s'avance discrètement pour reprendre la vieille lampe",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c7_p5: {
    src: ILLUSTRATIONS.ch7Case5,
    alt: "Dans la grande salle du palais, le génie bleu s'incline respectueusement devant toi dans une nuée d'étincelles dorées",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c7_p6: {
    src: ILLUSTRATIONS.ch7Case5,
    alt: "Le génie s'incline et attend ton ultime ordre",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c7_p7: {
    src: ILLUSTRATIONS.ch7Case7,
    alt: "Au lever du soleil, le palais retrouve sa place dans l'oasis tandis que la foule célèbre votre retour dans une lumière dorée",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-center',
  },
  c7_p8: {
    src: ILLUSTRATIONS.ch7Case8,
    alt: "Radieuse sur son balcon de marbre blanc face à l'oasis, la princesse te remercie chaleureusement",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
  },
  c7_p9: {
    src: ILLUSTRATIONS.ch7Case9,
    alt: "Shéhérazade sourit en tenant le livre magique lumineux des Mille et Une Nuits sous les étoiles",
    aspectClass: 'aspect-[16/9]',
    imgPos: 'object-[50%_18%]',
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
      resolvedSrc = ILLUSTRATIONS.comicP3;
      resolvedAlt = 'Le marchand te tend la datte et attend ta réponse';
      resolvedPos = 'object-[50%_24%]';
    }
  }

  return (
    <div className="relative w-full overflow-hidden bg-[#0A0817] border-b border-[#F5C542]/45">
      <div className="relative w-full h-[210px] sm:h-[260px] overflow-hidden">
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
