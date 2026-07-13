/**
 * Visual smoke test: screenshots app routes with headless Chrome into .snaps/.
 *
 *   npm run build && npm run preview
 *   node scripts/snap.mjs                          # default route set
 *   node scripts/snap.mjs /car/nissan-gtr /compare # specific routes
 *   node scripts/snap.mjs --click "Engine / Powertrain" /car/ferrari-sf90
 *   node scripts/snap.mjs --scroll "#fleet" /
 */
import { mkdirSync } from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';
import { ROOT } from './lib.mjs';

const BASE = process.env.BASE ?? 'http://localhost:4173';
const OUT = path.join(ROOT, '.snaps');
mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
let clickText = null;
const clickIdx = args.indexOf('--click');
if (clickIdx !== -1) {
  clickText = args[clickIdx + 1];
  args.splice(clickIdx, 2);
}
let scrollSel = null;
const scrollIdx = args.indexOf('--scroll');
if (scrollIdx !== -1) {
  scrollSel = args[scrollIdx + 1];
  args.splice(scrollIdx, 2);
}
const routes = args.length ? args : ['/', '/car/ferrari-sf90', '/compare?a=ferrari-sf90&b=bugatti-chiron', '/collection'];

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.on('pageerror', err => console.log('[pageerror]', String(err).slice(0, 300)));

for (const route of routes) {
  await page.goto(BASE + route, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(route.includes('/car/') || route.includes('compare') || route === '/' ? 12000 : 3000);
  if (clickText) {
    await page.click(`text=${clickText}`);
    await page.waitForTimeout(5000);
  }
  if (scrollSel) {
    await page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ behavior: 'instant', block: 'start' }), scrollSel);
    await page.waitForTimeout(2500);
  }
  const name = (route.replace(/[/?&=#]+/g, '_').replace(/^_|_$/g, '') || 'home')
    + (clickText ? '_click' : '') + (scrollSel ? '_scrolled' : '');
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  console.log('snap', name);
}

await browser.close();
console.log(`done -> ${OUT}`);
