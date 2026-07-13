/**
 * One-command asset pipeline for curated car models.
 *
 * Takes a raw GLB (e.g. a CC-licensed Sketchfab download), compresses it for
 * the web, drops it into public/models/, and prints the manifest entry to
 * paste into src/data/models.json.
 *
 *   node scripts/optimize-model.mjs <input.glb> <car-id> ["Attribution text"]
 *
 * Compression: draco geometry + webp textures capped at 2048px, via
 * @gltf-transform/cli (fetched with npx on first run). Typical result:
 * a 60-120 MB Sketchfab download becomes a 4-15 MB streaming asset.
 */
import { execSync } from 'child_process';
import { mkdirSync, statSync, existsSync } from 'fs';
import path from 'path';
import { ROOT, parseFleet } from './lib.mjs';

const [input, carId, attribution] = process.argv.slice(2);

if (!input || !carId) {
  console.log('usage: node scripts/optimize-model.mjs <input.glb> <car-id> ["Attribution (CC-BY 4.0)"]');
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`input not found: ${input}`);
  process.exit(1);
}
const fleet = parseFleet().map(f => f.id);
if (!fleet.includes(carId)) {
  console.error(`unknown car id "${carId}". Valid ids:\n  ${fleet.join('\n  ')}`);
  process.exit(1);
}

const outDir = path.join(ROOT, 'public/models');
mkdirSync(outDir, { recursive: true });
const output = path.join(outDir, `${carId}.glb`);

console.log(`optimizing ${input} -> ${output}`);
execSync(
  `npx --yes @gltf-transform/cli optimize "${input}" "${output}" ` +
  `--compress draco --texture-compress webp --texture-size 2048`,
  { stdio: 'inherit' },
);

const inMb = (statSync(input).size / 1048576).toFixed(1);
const outMb = (statSync(output).size / 1048576).toFixed(1);
console.log(`\n${inMb} MB -> ${outMb} MB`);
console.log('\nAdd to src/data/models.json:\n');
console.log(JSON.stringify({
  [carId]: {
    url: `/models/${carId}.glb`,
    ...(attribution ? { attribution } : {}),
  },
}, null, 2));
console.log('\nThen: npm run build && npm run preview && npm run thumbs');
