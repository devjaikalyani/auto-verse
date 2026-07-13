import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** All 38 car ids with their thumbnail URLs, parsed from src/data/cars.ts. */
export function parseFleet() {
  const src = readFileSync(path.join(ROOT, 'src/data/cars.ts'), 'utf8');
  const carsSection = src.slice(src.indexOf('export const cars'));
  const fleet = [];
  const entryRe = /^ {4}id: "([^"]+)",[\s\S]*?^ {4}thumbnail: "([^"]*)"/gm;
  let m;
  while ((m = entryRe.exec(carsSection)) !== null) {
    fleet.push({ id: m[1], thumbnail: m[2] });
  }
  return fleet;
}

export function readJson(rel) {
  return JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));
}

export function writeJson(rel, data) {
  writeFileSync(path.join(ROOT, rel), JSON.stringify(data, null, 2) + '\n');
}
