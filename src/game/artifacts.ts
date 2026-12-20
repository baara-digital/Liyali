import { SHOP_ITEMS } from '../data/content';
import { GameIconName } from '../components/art/GameAssets';
import { computeRank, PlayerState, RANK_THRESHOLDS, RankName } from './engine';

export interface WonderChestArtifact {
  id: string;
  name: string;
  category: 'bazar' | 'pouvoir' | 'rang';
  iconName: GameIconName;
  unlocked: boolean;
  description: string;
  unlockHint: string;
}

const RANK_UNLOCK_HINTS: Record<RankName, string> = {
  Voyageur: 'Valide ta première étape ou ton premier chapitre',
  'Apprenti magicien': 'Atteins le rang Apprenti magicien (20 % de progression)',
  Marchand: 'Atteins le rang Marchand (45 % de progression)',
  Vizir: 'Atteins le rang Vizir (70 % de progression)',
  Sultan: 'Atteins le rang Sultan (100 % de progression)',
};

const RANK_ICON_NAMES: Record<RankName, GameIconName> = {
  Voyageur: 'rank_voyageur',
  'Apprenti magicien': 'rank_apprenti',
  Marchand: 'rank_marchand',
  Vizir: 'rank_vizir',
  Sultan: 'rank_sultan',
};

const SHOP_ICON_NAMES: Record<string, GameIconName> = {
  shop_lamp: 'lamp',
  shop_turban: 'turban',
  shop_carpet: 'carpet',
  shop_astrolabe: 'astrolabe',
};

export function getWonderChestArtifacts(state: PlayerState): WonderChestArtifact[] {
  const rankInfo = computeRank(state);

  const bazarArtifacts: WonderChestArtifact[] = SHOP_ITEMS.map((item) => ({
    id: item.id,
    name: item.name,
    category: 'bazar',
    iconName: SHOP_ICON_NAMES[item.id] ?? 'astrolabe',
    unlocked: state.ownedShopItems.includes(item.id),
    description: item.description,
    unlockHint: `Disponible dans la boutique du bazar (${item.price} pièces d'or)`,
  }));

  const powerArtifacts: WonderChestArtifact[] = [
    {
      id: 'power_eye',
      name: 'Œil du lecteur',
      category: 'pouvoir',
      iconName: 'eye',
      unlocked: state.powers.eye.unlocked,
      description:
        "Pouvoir magique : révèle la transcription latine d'une lettre ou d'un mot arabe.",
      unlockHint: 'Réussis le quiz du Prologue : Les 5 premières clés',
    },
    {
      id: 'power_tongue',
      name: 'Langue d’or',
      category: 'pouvoir',
      iconName: 'tongue',
      unlocked: state.powers.tongue.unlocked,
      description:
        'Pouvoir magique : dévoile la traduction française des dialogues et expressions.',
      unlockHint: "Termine le quiz du Chapitre 1 : Le Marché de l'Oasis",
    },
  ];

  const rankArtifacts: WonderChestArtifact[] = RANK_THRESHOLDS.map((r) => ({
    id: `rank_${r.rank.toLowerCase().replace(/\s+/g, '_')}`,
    name: `Médaillon ${r.rank}`,
    category: 'rang',
    iconName: RANK_ICON_NAMES[r.rank],
    unlocked: r.minScore === 0 ? rankInfo.currentScore > 0 : rankInfo.currentScore >= r.minScore,
    description: r.subtitle,
    unlockHint: RANK_UNLOCK_HINTS[r.rank],
  }));

  return [...bazarArtifacts, ...powerArtifacts, ...rankArtifacts];
}
