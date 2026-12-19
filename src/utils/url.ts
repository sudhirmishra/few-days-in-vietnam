/**
 * Prepends Astro's configured `base` path (e.g. `/` or `/velari-vietnam/`)
 * to root-relative routes and public asset URLs so every link and image
 * resolves identically on root domains and GitHub Pages project subpaths.
 */
export function withBase(path: string): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  if (!path || path === '/') {
    return normalizedBase;
  }

  if (path.startsWith('#')) {
    return `${normalizedBase}${path}`;
  }

  if (path.startsWith('/#')) {
    return `${normalizedBase}${path.slice(1)}`;
  }

  if (/^(https?:|mailto:|tel:)/.test(path)) {
    return path;
  }

  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}
