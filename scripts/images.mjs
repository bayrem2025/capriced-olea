// Image pipeline: crop letterbox bars, emit responsive AVIF/WebP/JPEG, cutout variants,
// dominant colours, label crops for 3D textures and the OG image.
// Usage: node scripts/images.mjs   (run `python scripts/cutout.py` first for cutouts)
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const RAW = 'assets/raw';
const CUT = 'assets/cutouts';
const OUT = 'public/img';
const WIDTHS = [480, 960, 1600];
// Files that are not part of the Caprice d'Oléa range (other brand) are skipped.
const SKIP = /^graf-/;
// Products that only exist in the line-up photo: [slug, left, top, width, height] in the
// letterbox-cropped vinaigrettes-gamme image (720 px wide). Small sources: shown small only.
const FROM_GAMME = [
  ['vinaigrette-hibiscus', 66, 66, 108, 345],
  ['vinaigrette-citron-miel', 170, 66, 108, 345],
  ['vinaigrette-moutarde-miel', 584, 66, 110, 345],
];

async function letterbox(file) {
  const meta = await sharp(file).metadata();
  const w = 96;
  const h = Math.round((w * meta.height) / meta.width);
  const { data } = await sharp(file).removeAlpha().resize(w, h, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  // A row is "bar" when its brightest pixel average stays near pure black and it has no variance.
  const isBar = (y) => {
    let sum = 0, max = 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const v = Math.max(data[i], data[i + 1], data[i + 2]);
      sum += v; if (v > max) max = v;
    }
    return sum / w < 10 && max < 28;
  };
  let top = 0; while (top < h && isBar(top)) top++;
  let bot = h - 1; while (bot > top && isBar(bot)) bot--;
  const s = meta.height / h;
  // Pull in 1 sample row on each side so no dark seam survives.
  const t = top ? Math.ceil((top + 1) * s) : 0;
  const b = bot < h - 1 ? Math.floor((bot) * s) : meta.height;
  return { left: 0, top: t, width: meta.width, height: b - t, srcW: meta.width, srcH: meta.height };
}

async function dominant(buf) {
  // Average of the central area, ignoring near-white and near-black pixels.
  const { data, info } = await sharp(buf).resize(40, 40, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = 10; y < 30; y++) for (let x = 12; x < 28; x++) {
    const i = (y * info.width + x) * 3;
    const R = data[i], G = data[i + 1], B = data[i + 2];
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    if (mx < 30 || mn > 225 || mx - mn < 25) continue;
    r += R; g += G; b += B; n++;
  }
  if (!n) return null;
  const hex = (v) => Math.round(v / n).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

async function emit(input, base, maxW, { alpha = false } = {}) {
  const out = [];
  const widths = WIDTHS.filter((w) => w <= maxW);
  if (!widths.length || widths[widths.length - 1] < maxW) widths.push(maxW); // never upscale
  for (const w of [...new Set(widths)]) {
    const img = sharp(input).resize({ width: w, withoutEnlargement: true });
    await img.clone().avif({ quality: alpha ? 60 : 52, effort: 5 }).toFile(`${base}-${w}.avif`);
    await img.clone().webp({ quality: alpha ? 82 : 78 }).toFile(`${base}-${w}.webp`);
    if (alpha) await img.clone().png({ compressionLevel: 9, palette: false }).toFile(`${base}-${w}.png`);
    else await img.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${base}-${w}.jpg`);
    out.push(w);
  }
  return out;
}

async function main() {
  await fs.mkdir(`${OUT}/photo`, { recursive: true });
  await fs.mkdir(`${OUT}/cutout`, { recursive: true });
  await fs.mkdir(`${OUT}/label`, { recursive: true });
  const manifest = {};
  const colors = {};
  await fs.mkdir('assets/cropped', { recursive: true });
  const sources = (await fs.readdir(RAW)).sort().filter((f) => /\.(jpe?g|png)$/i.test(f) && !SKIP.test(f)).map((f) => ({ slug: f.replace(/\.[^.]+$/, ''), file: path.join(RAW, f) }));
  for (const [slug] of FROM_GAMME) sources.push({ slug, derived: true });
  for (const { slug, file, derived } of sources) {
    let cropped, box;
    if (derived) {
      const [, left, top, width, height] = FROM_GAMME.find((g) => g[0] === slug);
      cropped = await sharp('assets/cropped/vinaigrettes-gamme.jpg').extract({ left, top, width, height }).toBuffer();
      box = { top: 0, height, srcH: height };
    } else {
      box = await letterbox(file);
      cropped = await sharp(file).extract({ left: box.left, top: box.top, width: box.width, height: box.height }).toBuffer();
    }
    await sharp(cropped).jpeg({ quality: 95 }).toFile(`assets/cropped/${slug}.jpg`);
    const m = await sharp(cropped).metadata();
    const widths = await emit(cropped, `${OUT}/photo/${slug}`, m.width);
    const color = await dominant(cropped);
    colors[slug] = color;
    const entry = { w: m.width, h: m.height, widths, cropped: box.top > 0 || box.height < box.srcH };
    // Cutout produced by scripts/cutout.py
    const cut = path.join(CUT, `${slug}.png`);
    try {
      await fs.access(cut);
      const trimmed = await sharp(cut).trim({ threshold: 1 }).toBuffer();
      const cm = await sharp(trimmed).metadata();
      entry.cutout = { w: cm.width, h: cm.height, widths: await emit(trimmed, `${OUT}/cutout/${slug}`, cm.width, { alpha: true }) };
    } catch {}
    manifest[slug] = entry;
    console.log(slug.padEnd(42), `${m.width}x${m.height}`, box.top ? `cropped ${box.top}px top` : '', color, entry.cutout ? 'cutout' : '');
  }
  await fs.writeFile('src/data/images.json', JSON.stringify(manifest, null, 2));
  await fs.writeFile('src/data/colors.json', JSON.stringify(colors, null, 2));

  // OG image: WAAW bottle on the right, wordmark on Bouteille.
  const waaw = await sharp('assets/cropped/jus-waaw-premium-luxe.jpg').resize({ height: 630, width: 520, fit: 'cover', position: 'attention' }).toBuffer();
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#1D4A32"/>
    <rect x="36" y="36" width="608" height="558" fill="none" stroke="#C9A24B" stroke-width="1.5"/>
    <rect x="46" y="46" width="588" height="538" fill="none" stroke="#C9A24B" stroke-width="0.75"/>
    <text x="340" y="300" text-anchor="middle" font-family="Marcellus, Georgia, serif" font-size="58" letter-spacing="9" fill="#C9A24B">CAPRICE D’OLÉA</text>
    <line x1="230" y1="335" x2="450" y2="335" stroke="#C9A24B" stroke-width="1"/>
    <text x="340" y="385" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="#F3ECDA">Élixirs, vinaigrettes et jus</text>
    <text x="340" y="425" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="#F3ECDA">à l’huile d’olive</text>
  </svg>`);
  await sharp(svg).composite([{ input: waaw, left: 680, top: 0 }]).jpeg({ quality: 84 }).toFile('public/og.jpg');
  console.log('og.jpg written');
}

main().catch((e) => { console.error(e); process.exit(1); });
