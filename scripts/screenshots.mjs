// Screenshots of every section at 390 / 768 / 1440 px.
// Usage: npm run build && npx astro preview --port 4321 & node scripts/screenshots.mjs [outDir] [--only=hero,shelf]
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const BASE = process.env.BASE_URL || 'http://localhost:4321';
const out = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || 'screenshots';
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const widths = (process.argv.find((a) => a.startsWith('--w=')) || '--w=390,768,1440').slice(4).split(',').map(Number);
const sections = ['hero', 'maison', 'collection', 'collection-2', 'gamme', 'waaw', 'savoir-faire', 'accords', 'contact', 'footer', 'product', 'product-en'];

const launch = async () => {
  for (const channel of ['chrome', 'msedge', undefined]) {
    try { return await chromium.launch({ channel }); } catch {}
  }
  throw new Error('No browser available');
};

const browser = await launch();
await fs.mkdir(out, { recursive: true });
const errors = [];
for (const w of widths) {
  const h = w === 390 ? 844 : w === 768 ? 1024 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${w}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${w} console: ${m.text()}`));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600); // preloader + entrance
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) errors.push(`${w}: horizontal overflow ${overflow}px`);
  const go = async (sel, extra = 0) => {
    await page.evaluate(([s, e]) => {
      const el = document.querySelector(s);
      const y = el.getBoundingClientRect().top + scrollY + e;
      window.scrollTo({ top: y, behavior: 'instant' });
    }, [sel, extra]);
    await page.waitForTimeout(1400);
  };
  for (const s of sections) {
    if (only.length && !only.includes(s)) continue;
    if (s === 'hero') { await go('#top'); }
    else if (s === 'collection') { await go('[data-story]', 10); }
    else if (s === 'collection-2') { await go('[data-story]', h * 0.7 * 10.4); }
    else if (s === 'footer') { await go('footer'); }
    else if (s === 'product') { await page.goto(BASE + '/produits/elixir-thym-pignon/', { waitUntil: 'networkidle' }); await page.waitForTimeout(900); }
    else if (s === 'product-en') { await page.goto(BASE + '/en/products/vinaigrette-grenade-balsamique/', { waitUntil: 'networkidle' }); await page.waitForTimeout(900); }
    else { await go('#' + s); }
    await page.screenshot({ path: `${out}/${s}-${w}.png` });
  }
  await ctx.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');
