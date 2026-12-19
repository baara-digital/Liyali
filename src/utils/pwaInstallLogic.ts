export type PWAInstallMode = 'installed' | 'prompt' | 'ios' | 'manual';

export function detectIOSDevice(userAgent: string, maxTouchPoints: number = 0): boolean {
  const ua = (userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  // iPadOS 13+ se présente souvent comme MacIntel avec plusieurs points tactiles
  if (/macintosh/.test(ua) && maxTouchPoints > 1) return true;
  return false;
}

export function detectStandaloneMode(
  displayModeStandalone: boolean,
  navigatorStandalone?: boolean
): boolean {
  return Boolean(displayModeStandalone || navigatorStandalone === true);
}

export function getInstallPlatformMode(params: {
  isInstalled: boolean;
  hasDeferredPrompt: boolean;
  isIOS: boolean;
}): PWAInstallMode {
  if (params.isInstalled) return 'installed';
  if (params.hasDeferredPrompt) return 'prompt';
  if (params.isIOS) return 'ios';
  return 'manual';
}
