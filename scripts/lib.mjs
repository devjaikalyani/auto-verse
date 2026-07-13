import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** All 38 cars (id, name, brand, year, thumbnail URL), parsed from src/data/cars.ts. */
export function parseFleet() {
  const src = readFileSync(path.join(ROOT, 'src/data/cars.ts'), 'utf8');
  const carsSection = src.slice(src.indexOf('export const cars'));
  const fleet = [];
  const entryRe =
    /^ {4}id: "([^"]+)",\s*\n {4}name: "([^"]+)",\s*\n {4}brand: "([^"]+)",\s*\n {4}year: (\d+),[\s\S]*?^ {4}thumbnail: "([^"]*)"/gm;
  let m;
  while ((m = entryRe.exec(carsSection)) !== null) {
    fleet.push({ id: m[1], name: m[2], brand: m[3], year: Number(m[4]), thumbnail: m[5] });
  }
  return fleet;
}

export function readJson(rel) {
  return JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));
}

export function writeJson(rel, data) {
  writeFileSync(path.join(ROOT, rel), JSON.stringify(data, null, 2) + '\n');
}
