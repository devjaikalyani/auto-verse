/** Strip diacritics so Škoda / Citroën slug and search cleanly. */
export function normalize(name: string): string {
  return name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** URL slug for registry makes/models. Kept in sync with scripts/build-registry.mjs. */
export function slugify(name: string): string {
  return normalize(name).trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'unknown';
}

/** Deterministic display-safe accent colour for a registry car. */
export function registryAccent(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue}, 72%, 62%)`;
}

/** Same hash, but a deep paint colour for the 3D body. */
export function registryPaint(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue}, 68%, 34%)`;
}
