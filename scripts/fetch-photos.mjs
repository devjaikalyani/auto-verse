/**
 * Self-hosts the fleet's remote thumbnails so hotlink rot cannot break the
 * grid again. Downloads each car's still-alive photo URL into
 * public/photos/<id>.jpg (at higher resolution) and records the local path
 * in src/data/thumbs.json. Dead URLs are skipped; those cars keep the
 * branded fallback tile until a garage render or curated photo replaces it.
 *
 *   node scripts/fetch-photos.mjs
 */
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import { ROOT, parseFleet, readJson, writeJson } from './lib.mjs';

const OUT_DIR = path.join(ROOT, 'public/photos');
mkdirSync(OUT_DIR, { recursive: true });

const fleet = parseFleet();
const thumbs = readJson('src/data/thumbs.json');

let saved = 0, dead = 0, skipped = 0;

for (const { id, thumbnail } of fleet) {
  // Garage renders take precedence over photos
  if (thumbs[id]?.startsWith('/thumbs/')) { skipped++; continue; }
  if (!thumbnail) { dead++; continue; }

  const url = thumbnail.replace(/w=\d+/, 'w=800');
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const file = path.join(OUT_DIR, `${id}.jpg`);
    writeFileSync(file, buf);
    thumbs[id] = `/photos/${id}.jpg`;
    saved++;
    console.log(`saved   ${id} (${(buf.length / 1024).toFixed(0)} KB)`);
  } catch (e) {
    dead++;
    console.log(`dead    ${id}: ${e.message}`);
  }
}

writeJson('src/data/thumbs.json', thumbs);
console.log(`\n${saved} saved, ${dead} dead or empty, ${skipped} kept as renders`);
console.log(`thumbs manifest: src/data/thumbs.json${existsSync(OUT_DIR) ? `, photos in public/photos/` : ''}`);
