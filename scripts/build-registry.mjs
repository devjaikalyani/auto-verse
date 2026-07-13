/**
 * Builds the global vehicle registry from the free NHTSA vPIC API:
 * EVERY make on record (12k+), with its full model list. Makes with no
 * models on record are dropped from the final index.
 *
 *   npm run registry
 *
 * Output (static, served by Vite):
 *   public/registry/makes.json       [{ name, slug, models }]
 *   public/registry/chunk-<a-z|0>.json  { "<make-slug>": ["model", ...] }
 *
 * Raw per-make responses are cached in .registry-cache/ (gitignored), so
 * a network hiccup or rerun only fetches what is missing.
 */
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'fs';
import path from 'path';
import { ROOT } from './lib.mjs';

const API = 'https://vpic.nhtsa.dot.gov/api/vehicles';
const OUT = path.join(ROOT, 'public/registry');
const CACHE = path.join(ROOT, '.registry-cache');
mkdirSync(OUT, { recursive: true });
mkdirSync(CACHE, { recursive: true });

export function slugify(name) {
  return name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'unknown';
}

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(r => setTimeout(r, 1200 * (i + 1)));
    }
  }
}

// 1. Every make on record
console.log('fetching all makes...');
const makesRaw = (await getJson(`${API}/GetAllMakes?format=json`)).Results ?? [];
const seen = new Set();
const makes = [];
for (const r of makesRaw) {
  const name = (r.Make_Name ?? r.MakeName ?? '').trim();
  const id = r.Make_ID ?? r.MakeId;
  if (!name || !id) continue;
  const slug = slugify(name);
  if (seen.has(slug)) continue;
  seen.add(slug);
  makes.push({ id, name, slug });
}
console.log(`${makes.length} makes on record`);

// 2. Model list per make (cached, parallel)
let fetched = 0, cached = 0, failed = 0;
const queue = [...makes];
const results = new Map(); // slug -> { name, models }

const workers = Array.from({ length: 10 }, async () => {
  while (queue.length) {
    const make = queue.shift();
    const cacheFile = path.join(CACHE, `${make.slug}.json`);
    let models;
    if (existsSync(cacheFile)) {
      models = JSON.parse(readFileSync(cacheFile, 'utf8'));
      cached++;
    } else {
      try {
        const data = await getJson(`${API}/GetModelsForMakeId/${make.id}?format=json`);
        models = [...new Set((data.Results ?? []).map(r => r.Model_Name?.trim()).filter(Boolean))].sort();
        writeFileSync(cacheFile, JSON.stringify(models));
        fetched++;
        if (fetched % 500 === 0) console.log(`  ${fetched} fetched, ${queue.length} to go...`);
      } catch (e) {
        failed++;
        if (failed <= 10) console.log(`  failed ${make.name}: ${e.message}`);
        continue;
      }
      await new Promise(r => setTimeout(r, 60));
    }
    if (models.length > 0) results.set(make.slug, { name: make.name, models });
  }
});
await Promise.all(workers);

// 3. Merge Wikidata's global automobile catalogue (covers marques never sold
//    in the US: Lada, Skoda, SEAT, Citroen's real range, and so on)
console.log('merging Wikidata global models...');
const wdCache = path.join(CACHE, '_wikidata.json');
let wdRows;
if (existsSync(wdCache)) {
  wdRows = JSON.parse(readFileSync(wdCache, 'utf8'));
} else {
  wdRows = [];
  for (let offset = 0; ; offset += 5000) {
    const q = `SELECT ?makerLabel ?mLabel WHERE { ?m wdt:P31/wdt:P279* wd:Q3231690 ; wdt:P176 ?maker . SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } } LIMIT 5000 OFFSET ${offset}`;
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AutoVerse/1.0 (car encyclopedia project)' },
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) throw new Error(`wikidata HTTP ${res.status}`);
    const rows = (await res.json()).results.bindings;
    wdRows.push(...rows.map(b => [b.makerLabel?.value ?? '', b.mLabel?.value ?? '']));
    console.log(`  wikidata: ${wdRows.length} rows`);
    if (rows.length < 5000) break;
    await new Promise(r => setTimeout(r, 1000));
  }
  writeFileSync(wdCache, JSON.stringify(wdRows));
}

let wdAdded = 0, wdMakesAdded = 0;
for (const [makerRaw, modelRaw] of wdRows) {
  const maker = makerRaw.trim();
  let model = modelRaw.trim();
  // Skip entries without English labels (bare Q-ids)
  if (!maker || !model || /^Q\d+$/.test(maker) || /^Q\d+$/.test(model)) continue;
  // "Ferrari 315S" under Ferrari -> "315S"
  if (model.toLowerCase().startsWith(maker.toLowerCase() + ' ')) {
    model = model.slice(maker.length + 1).trim();
  }
  if (!model) continue;
  const slug = slugify(maker);
  const entry = results.get(slug);
  if (entry) {
    if (!entry.models.includes(model)) { entry.models.push(model); wdAdded++; }
  } else {
    results.set(slug, { name: maker, models: [model] });
    wdMakesAdded++;
    wdAdded++;
  }
}
for (const entry of results.values()) entry.models.sort();
console.log(`wikidata merged: +${wdAdded} models, +${wdMakesAdded} new makes`);

// 4. Emit index + per-letter chunks
const index = [...results.entries()]
  .map(([slug, { name, models }]) => ({ name, slug, models: models.length }))
  .sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(path.join(OUT, 'makes.json'), JSON.stringify(index));

const chunks = {};
for (const [slug, { models }] of results) {
  const letter = /^[a-z]/.test(slug) ? slug[0] : '0';
  (chunks[letter] ??= {})[slug] = models;
}
for (const [letter, data] of Object.entries(chunks)) {
  writeFileSync(path.join(OUT, `chunk-${letter}.json`), JSON.stringify(data));
}

const totalModels = index.reduce((s, m) => s + m.models, 0);
console.log(`\nregistry built: ${index.length} makes with models, ${totalModels.toLocaleString()} models total`);
console.log(`${fetched} fetched, ${cached} cached, ${failed} failed (rerun to retry failures)`);
