// frontend/src/utils/assets.js

/**
 * Resolves a public asset path against Vite's configured BASE_URL
 * (e.g. '/' in local dev, '/TheSweetCup/' on GitHub Pages).
 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const cleanPath = String(path).replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
