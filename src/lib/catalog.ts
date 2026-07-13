/**
 * Catalog: the single data-access layer for the app.
 *
 * Every page talks to the fleet through these functions rather than importing
 * `cars` directly, so the whole module can later be swapped for a real HTTP
 * API (Sketchfab / own backend) without touching a single component.
 */
import { cars, Car, Part } from '../data/cars';
import modelManifest from '../data/models.json';
import generatedThumbs from '../data/thumbs.json';

export type { Car, Part };
export type CarType = Car['type'];
export type SortKey = 'name' | 'power' | 'speed' | 'year';

// ─── Real model overrides (curated GLBs, see scripts/optimize-model.mjs) ──────

export interface ModelOverride {
  url: string;
  attribution?: string;
  /** Extra yaw in radians if the source model faces the wrong way. */
  rotationY?: number;
  /** Set true to still repaint the body with CAR_PAINT (default: keep real materials). */
  keepPaint?: boolean;
}

const MODEL_OVERRIDES = modelManifest as unknown as Record<string, ModelOverride | string>;

export function modelOverride(carId: string): ModelOverride | undefined {
  const entry = MODEL_OVERRIDES[carId];
  if (!entry || typeof entry === 'string') return undefined; // skips the _comment key
  return entry;
}

// ─── Thumbnails: generated garage renders / self-hosted photos win over URLs ──

const THUMBS = generatedThumbs as Record<string, string>;

export function carThumb(car: Car): string {
  return THUMBS[car.id] ?? car.thumbnail;
}

// ─── Per-car paint colours (applied to the 3D body shell) ─────────────────────

export const CAR_PAINT: Record<string, string> = {
  'ferrari-sf90':             '#CC0000',
  'ferrari-488-pista':        '#B80000',
  'porsche-911-gt3':          '#D0C8C0',
  'lambo-revuelto':           '#E0B800',
  'lamborghini-huracan-sto':  '#FF5500',
  'bmw-m3':                   '#003399',
  'bmw-m4':                   '#1C2D6E',
  'tesla-model-s':            '#CC2200',
  'toyota-supra':             '#FF4400',
  'ford-f150-lightning':      '#003380',
  'honda-civic-type-r':       '#CC0000',
  'range-rover-sport':        '#1A3A1A',
  'hyundai-ioniq5-n':         '#003399',
  'volvo-ex90':               '#B0B8C0',
  'mazda-mx5':                '#CC0000',
  'dodge-challenger-hellcat': '#FF4400',
  'dodge-charger-hellcat':    '#CC0000',
  'ford-mustang-gt500':       '#003399',
  'chevrolet-corvette-z06':   '#EEC900',
  'nissan-gtr':               '#A0A8B0',
  'mitsubishi-evo-x':         '#EEEEEE',
  'subaru-wrx-sti':           '#003399',
  'nissan-400z':              '#C85500',
  'acura-nsx-type-s':         '#5A5A5A',
  'aston-martin-vantage':     '#005020',
  'mercedes-amg-gt63':        '#1A1A1A',
  'jaguar-ftype-svr':         '#CC0000',
  'alfa-giulia-qv':           '#CC0000',
  'mclaren-570s':             '#FF5500',
  'mclaren-p1':               '#CC9900',
  'mclaren-720s':             '#FF5500',
  'mclaren-senna':            '#252525',
  'pagani-huayra-bc':         '#C8A040',
  'bugatti-chiron':           '#000060',
  'koenigsegg-agera-rs':      '#B8B8C0',
  'koenigsegg-regera':        '#F0F0F0',
  'rimac-nevera':             '#000099',
  'mercedes-c63-e':           '#2A2A2A',
};

// ─── Colour utilities ─────────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  let r: number, g: number, b: number;
  if (s === 0) { r = g = b = l; }
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  const to = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

/**
 * Per-car UI accent: the paint colour lifted into a display-safe range so it
 * stays legible against carbon black. Near-greyscale paints (silver, black)
 * fall back to the brand volt.
 */
export function carAccent(carId: string): string {
  const paint = CAR_PAINT[carId];
  if (!paint) return '#D8FF3D';
  const [r, g, b] = hexToRgb(paint);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (s < 0.18) return '#D8FF3D';
  return hslToHex(h, Math.max(s, 0.72), Math.min(Math.max(l, 0.58), 0.68));
}

/** rgba() string from a hex accent, for translucent fills and glows. */
export function accentAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ─── Car type colour system ───────────────────────────────────────────────────

export const TYPE_COLORS: Record<CarType, string> = {
  Hypercar:  '#FF5F56',
  EV:        '#4FC3F7',
  Sedan:     '#CE93D8',
  SUV:       '#81C784',
  Coupe:     '#FFB74D',
  Hatchback: '#FFD54F',
  Truck:     '#BCAAA4',
};

// ─── Lookups ──────────────────────────────────────────────────────────────────

export function allCars(): Car[] {
  return cars;
}

export function getCar(id: string | undefined): Car | undefined {
  if (!id) return undefined;
  return cars.find(c => c.id === id);
}

export function nextCar(id: string): Car {
  const i = cars.findIndex(c => c.id === id);
  return cars[(i + 1) % cars.length];
}

export function prevCar(id: string): Car {
  const i = cars.findIndex(c => c.id === id);
  return cars[(i - 1 + cars.length) % cars.length];
}

export function allBrands(): string[] {
  return [...new Set(cars.map(c => c.brand))].sort();
}

export const ALL_TYPES: CarType[] = ['Hypercar', 'EV', 'Coupe', 'Sedan', 'SUV', 'Hatchback', 'Truck'];

// ─── Query: filter + sort ─────────────────────────────────────────────────────

export interface FleetQuery {
  search?: string;
  type?: CarType | 'All';
  sort?: SortKey;
}

export function queryFleet({ search = '', type = 'All', sort = 'name' }: FleetQuery): Car[] {
  let out = cars;

  if (type !== 'All') out = out.filter(c => c.type === type);

  const q = search.trim().toLowerCase();
  if (q) {
    out = out
      .map(c => ({ car: c, score: matchScore(c, q) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(x => x.car);
    return out; // relevance beats sort when searching
  }

  const sorted = [...out];
  switch (sort) {
    case 'power': sorted.sort((a, b) => b.specs.horsepower - a.specs.horsepower); break;
    case 'speed': sorted.sort((a, b) => a.specs.zeroToHundredKmh - b.specs.zeroToHundredKmh); break;
    case 'year':  sorted.sort((a, b) => b.year - a.year); break;
    default:      sorted.sort((a, b) => `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`));
  }
  return sorted;
}

function matchScore(car: Car, q: string): number {
  const name = car.name.toLowerCase();
  const brand = car.brand.toLowerCase();
  const full = `${brand} ${name}`;
  if (full === q) return 100;
  if (name.startsWith(q) || brand.startsWith(q)) return 80;
  if (full.includes(q)) return 60;
  if (car.type.toLowerCase().includes(q) || car.country.toLowerCase().includes(q)) return 30;
  if (String(car.year).includes(q)) return 20;
  // every word must appear somewhere
  const words = q.split(/\s+/);
  const hay = `${full} ${car.type} ${car.country} ${car.year} ${car.engine}`.toLowerCase();
  if (words.every(w => hay.includes(w))) return 15;
  return 0;
}

export function searchCars(q: string, limit = 8): Car[] {
  return queryFleet({ search: q }).slice(0, limit);
}

// ─── Fleet aggregates (hero telemetry) ────────────────────────────────────────

export interface FleetStats {
  machines: number;
  brands: number;
  peakHorsepower: number;
  quickestSprint: number;
}

export function fleetStats(): FleetStats {
  return {
    machines: cars.length,
    brands: allBrands().length,
    peakHorsepower: Math.max(...cars.map(c => c.specs.horsepower)),
    quickestSprint: Math.min(...cars.map(c => c.specs.zeroToHundredKmh)),
  };
}

// ─── Ratings ──────────────────────────────────────────────────────────────────

/** PR-style single power rating, 0-999, from the four performance scores. */
export function avIndex(car: Car): number {
  const { speed, acceleration, handling, power } = car.performance;
  return Math.round(((speed + acceleration + handling + power) / 4) * 9.99);
}

/** 1-5 star class rating derived from the AV index. */
export function starRating(car: Car): number {
  const avg = avIndex(car) / 9.99;
  return Math.max(1, Math.min(5, Math.round((avg - 50) / 10)));
}

// ─── Part tree helper ─────────────────────────────────────────────────────────

export function findPart(parts: Part[], id: string): Part | undefined {
  for (const p of parts) {
    if (p.id === id) return p;
    if (p.children) {
      const found = findPart(p.children, id);
      if (found) return found;
    }
  }
}
