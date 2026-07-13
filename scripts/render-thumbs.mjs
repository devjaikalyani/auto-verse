/**
 * Renders fleet thumbnails from the garage itself: every card gets the same
 * angle, lighting, and per-car accent glow. Writes public/thumbs/<id>.jpg and
 * records the path in src/data/thumbs.json (renders win over photos).
 *
 * Requires the preview server:  npm run build && npm run preview
 *
 *   node scripts/render-thumbs.mjs                 # cars with real models (models.json)
 *   node scripts/render-thumbs.mjs --all           # entire fleet
 *   node scripts/render-thumbs.mjs --ids a,b,c     # specific cars
 *   BASE=http://localhost:5173 node scripts/...    # custom server
 */
import { mkdirSync } from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';
import { ROOT, parseFleet, readJson, writeJson } from './lib.mjs';

const BASE = process.env.BASE ?? 'http://localhost:4173';
const OUT_DIR = path.join(ROOT, 'public/thumbs');
mkdirSync(OUT_DIR, { recursive: true });

const args = process.argv.slice(2);
const fleet = parseFleet().map(f => f.id);
let ids;
if (args.includes('--all')) {
  ids = fleet;
} else if (args.includes('--ids')) {
  ids = args[args.indexOf('--ids') + 1].split(',').filter(id => fleet.includes(id));
} else {
  ids = Object.keys(readJson('src/data/models.json')).filter(id => fleet.includes(id));
}

if (ids.length === 0) {
  console.log('Nothing to render. Add real models to src/data/models.json, or pass --all / --ids.');
  process.exit(0);
}

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle'],
});
// 1280x864 viewport; clipping below the 64px nav leaves an exact 16:10 frame
const page = await browser.newPage({ viewport: { width: 1280, height: 864 }, deviceScaleFactor: 2 });

const thumbs = readJson('src/data/thumbs.json');

for (const id of ids) {
  try {
    await page.goto(`${BASE}/car/${id}?studio=1`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(12000); // GLB load + intro settle
    const file = path.join(OUT_DIR, `${id}.jpg`);
    await page.screenshot({
      path: file,
      type: 'jpeg',
      quality: 82,
      clip: { x: 0, y: 64, width: 1280, height: 800 },
    });
    thumbs[id] = `/thumbs/${id}.jpg`;
    console.log(`rendered ${id}`);
  } catch (e) {
    console.log(`failed   ${id}: ${e.message.split('\n')[0]}`);
  }
}

await browser.close();
writeJson('src/data/thumbs.json', thumbs);
console.log(`\n${ids.length} requested. Manifest updated: src/data/thumbs.json`);
console.log('Rebuild (npm run build) to bundle the new manifest.');
