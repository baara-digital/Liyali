export const CAVE_OPEN_DURATION_MS = 1350;
export const CAVE_REDUCED_OPEN_DURATION_MS = 280;

export function shouldShowCaveEntranceOnBoot(search: string): boolean {
  if (!search) return true;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    return params.get('autostart') !== '1';
  } catch {
    return true;
  }
}

export function getAppBodyState(opts: {
  showCaveEntrance: boolean;
  hasOnboarded: boolean;
}): 'title' | 'playing' {
  if (opts.showCaveEntrance || !opts.hasOnboarded) {
    return 'title';
  }
  return 'playing';
}
