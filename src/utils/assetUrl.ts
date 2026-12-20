/**
 * Resolves a root-relative public asset path (e.g. "/assets/...") against Vite's
 * configured `base` path (e.g. "/Liyali/" for GitHub Pages).
 * Leaves external URLs (http/https/data/blob) untouched.
 *
 * NOTE: Keep `import.meta.env.BASE_URL` uncast so Vite statically replaces it at build time.
 */
function readViteBaseUrl(): string {
  try {
    const base = import.meta.env?.BASE_URL;
    return typeof base === 'string' && base.length > 0 ? base : '/';
  } catch {
    return '/';
  }
}

export function withBasePath(assetPath: string, explicitBase?: string): string {
  if (!assetPath) return assetPath;
  if (/^(?:https?:|data:|blob:|mailto:|tel:)/i.test(assetPath)) {
    return assetPath;
  }

  const base = explicitBase ?? readViteBaseUrl();
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = assetPath.replace(/^\.?\//, '').replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
