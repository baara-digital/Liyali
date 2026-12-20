import { GameIconName } from '../components/art/GameAssets';
import { getShopItemCharges, JokerPowerId, MAX_POWER_USES, PlayerState, usePower } from './engine';

export interface JokerStatus {
  id: JokerPowerId;
  name: string;
  shortLabel: string;
  iconName: GameIconName;
  unlocked: boolean;
  uses: number;
  maxUses: number;
  description: string;
  unlockHint: string;
  sourceItemIds: string[];
}

export const SHOP_ITEM_POWER_LABELS: Record<string, { badge: string; effect: string }> = {
  shop_astrolabe: {
    badge: 'Aide Phonétique',
    effect: 'Révèle la lecture latine et les voyelles pendant les quiz et chapitres.',
  },
  shop_lamp: {
    badge: 'Effet 50/50',
    effect: 'Élimine deux mauvaises réponses dans un QCM ou dévoile la 1re lettre.',
  },
  shop_turban: {
    badge: 'Bouclier Cœur',
    effect: 'Protège contre la perte d’un cœur lors d’une mauvaise réponse.',
  },
  shop_carpet: {
    badge: 'Bouclier Cœur',
    effect: 'Protège contre la perte d’un cœur lors d’une mauvaise réponse.',
  },
};

function getAvailableShopCharges(state: PlayerState, itemIds: string[]): {
  ownedIds: string[];
  totalUses: number;
  maxUses: number;
} {
  const ownedIds = itemIds.filter((id) => state.ownedShopItems.includes(id));
  const totalUses = ownedIds.reduce((sum, id) => sum + getShopItemCharges(state, id), 0);
  return {
    ownedIds,
    totalUses,
    maxUses: ownedIds.length * MAX_POWER_USES,
  };
}

export function getJokerStatus(state: PlayerState, jokerId: JokerPowerId): JokerStatus {
  if (jokerId === 'reading') {
    const eyeUnlocked = Boolean(state.powers.eye.unlocked);
    const astro = getAvailableShopCharges(state, ['shop_astrolabe']);
    const unlocked = eyeUnlocked || astro.ownedIds.length > 0;
    const uses = (eyeUnlocked ? state.powers.eye.uses : 0) + astro.totalUses;
    const maxUses = (eyeUnlocked ? state.powers.eye.maxUses : 0) + astro.maxUses;
    return {
      id: 'reading',
      name: astro.ownedIds.length > 0 ? 'Astrolabe céleste' : 'Œil du lecteur',
      shortLabel: astro.ownedIds.length > 0 ? 'Astrolabe' : 'Phonétique',
      iconName: astro.ownedIds.length > 0 ? 'astrolabe' : 'eye',
      unlocked,
      uses,
      maxUses: Math.max(MAX_POWER_USES, maxUses),
      description: 'Révèle la lecture phonétique et les voyelles du mot ou de la question.',
      unlockHint:
        "Achète « Astrolabe céleste » (12 pièces) dans la Boutique du Bazar ou termine l'Étape 1 de l'alphabet.",
      sourceItemIds: ['shop_astrolabe'],
    };
  }

  if (jokerId === 'translation') {
    const tongueUnlocked = Boolean(state.powers.tongue.unlocked);
    return {
      id: 'translation',
      name: "Langue d'or",
      shortLabel: 'Traduire',
      iconName: 'tongue',
      unlocked: tongueUnlocked,
      uses: tongueUnlocked ? state.powers.tongue.uses : 0,
      maxUses: MAX_POWER_USES,
      description: 'Affiche la traduction française ou un indice clair de la question.',
      unlockHint: "Termine le quiz du Chapitre 1 (« Le marché de l'oasis ») pour débloquer Langue d'or.",
      sourceItemIds: [],
    };
  }

  if (jokerId === 'fifty_fifty') {
    const lamp = getAvailableShopCharges(state, ['shop_lamp']);
    return {
      id: 'fifty_fifty',
      name: 'Lampe merveilleuse',
      shortLabel: '50/50',
      iconName: 'lamp',
      unlocked: lamp.ownedIds.length > 0,
      uses: lamp.totalUses,
      maxUses: Math.max(MAX_POWER_USES, lamp.maxUses),
      description: 'Élimine deux mauvaises réponses dans un QCM ou dévoile la 1re lettre.',
      unlockHint: 'Achète « Lampe merveilleuse » (10 pièces) dans la Boutique du Bazar avec tes pièces d’or.',
      sourceItemIds: ['shop_lamp'],
    };
  }

  const shield = getAvailableShopCharges(state, ['shop_turban', 'shop_carpet']);
  const ownsTurban = state.ownedShopItems.includes('shop_turban');
  const ownsCarpet = state.ownedShopItems.includes('shop_carpet');
  return {
    id: 'shield',
    name:
      ownsTurban && ownsCarpet
        ? 'Turban & Tapis protecteurs'
        : ownsCarpet
        ? 'Tapis volant'
        : 'Turban brodé d’or',
    shortLabel: 'Bouclier',
    iconName: ownsCarpet && !ownsTurban ? 'carpet' : 'turban',
    unlocked: shield.ownedIds.length > 0,
    uses: shield.totalUses,
    maxUses: Math.max(MAX_POWER_USES, shield.maxUses),
    description: 'Te protège contre la perte d’un cœur lors de ta prochaine erreur.',
    unlockHint:
      "Achète « Turban brodé d'or » (8 pièces) ou « Tapis volant » (15 pièces) dans la Boutique du Bazar.",
    sourceItemIds: ['shop_turban', 'shop_carpet'],
  };
}

export function getAllJokerStatuses(state: PlayerState): JokerStatus[] {
  return [
    getJokerStatus(state, 'reading'),
    getJokerStatus(state, 'translation'),
    getJokerStatus(state, 'fifty_fifty'),
    getJokerStatus(state, 'shield'),
  ];
}

function consumeOneShopCharge(
  state: PlayerState,
  candidateIds: string[]
): { nextState: PlayerState; ok: boolean } {
  for (const itemId of candidateIds) {
    if (!state.ownedShopItems.includes(itemId)) continue;
    const current = getShopItemCharges(state, itemId);
    if (current > 0) {
      return {
        nextState: {
          ...state,
          shopPowerCharges: {
            ...(state.shopPowerCharges ?? {}),
            [itemId]: current - 1,
          },
        },
        ok: true,
      };
    }
  }
  return { nextState: state, ok: false };
}

export function consumeJoker(
  state: PlayerState,
  jokerId: JokerPowerId
): { nextState: PlayerState; ok: boolean } {
  if (jokerId === 'reading') {
    if (state.powers.eye.unlocked && state.powers.eye.uses > 0) {
      return usePower(state, 'eye');
    }
    return consumeOneShopCharge(state, ['shop_astrolabe']);
  }

  if (jokerId === 'translation') {
    return usePower(state, 'tongue');
  }

  if (jokerId === 'fifty_fifty') {
    return consumeOneShopCharge(state, ['shop_lamp']);
  }

  return consumeOneShopCharge(state, ['shop_turban', 'shop_carpet']);
}

/**
 * Selects up to `maxToEliminate` wrong option ids deterministically while
 * always leaving the correct option plus at least one distractor visible.
 */
export function getEliminatedOptionIds(
  options: { id: string }[],
  correctOptionId: string,
  maxToEliminate = 2
): string[] {
  const wrongIds = options.filter((o) => o.id !== correctOptionId).map((o) => o.id);
  const safeLimit = Math.max(0, Math.min(maxToEliminate, wrongIds.length - 1));
  return wrongIds.slice(0, safeLimit);
}

/**
 * Returns the first visible character of an Arabic or French answer label
 * as a compact fallback clue when fewer than 3 options exist.
 */
export function getFirstLetterHint(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';
  return Array.from(trimmed)[0] ?? '';
}
