export type DayPeriod = 'day' | 'evening' | 'night';

export interface TimeGreeting {
  period: DayPeriod;
  salutation: 'Bonjour' | 'Bonsoir' | 'Bonne nuit';
  intro: string;
}

/**
 * Resolves Shéhérazade's time-appropriate greeting from the device's local hour (0..23):
 * - 05:00–16:59: "Bienvenue sous le soleil d'Orient" / "Bonjour"
 * - 17:00–20:59: "Bonsoir"
 * - 21:00–04:59: "Bonne nuit"
 */
export function getTimeGreeting(hour: number): TimeGreeting {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 17) {
    return {
      period: 'day',
      salutation: 'Bonjour',
      intro: "Bienvenue sous le soleil d'Orient",
    };
  }
  if (normalized >= 17 && normalized < 21) {
    return {
      period: 'evening',
      salutation: 'Bonsoir',
      intro: 'Bonsoir',
    };
  }
  return {
    period: 'night',
    salutation: 'Bonne nuit',
    intro: 'Bonne nuit',
  };
}

export function formatSheherazadeOpening(hour: number, heroName: string): string {
  const greeting = getTimeGreeting(hour);
  const header =
    greeting.period === 'day'
      ? `${greeting.intro} ! ${greeting.salutation}, ${heroName}.`
      : `${greeting.salutation}, ${heroName}.`;
  return `${header} Avant d'entrer dans les contes, il te faut les clés qui ouvrent les portes.`;
}
