# Caprice d'Oléa: showcase site

Static Astro site, French first (`/`) with English (`/en/`). Product pages at
`/produits/<slug>/` and `/en/products/<slug>/`.

## Run, build, deploy

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # static output in dist/
npm run preview      # serve dist/ locally
```

Deploy `dist/` to any static host.
- **Vercel / Netlify:** framework "Astro", build command `npm run build`, output `dist`.
- Set the environment variables from `.env.example` in the host:
  - `SITE_URL`: production domain (canonical links, hreflang, sitemap, OG image URLs).
  - `PUBLIC_FORM_ENDPOINT`: contact form endpoint (for example a Formspree form URL
    `https://formspree.io/f/xxxxxxx`). Without it the form validates and then shows a
    "not connected" error instead of pretending to send.

## Images

```bash
npm run images       # crop letterbox bars, responsive AVIF/WebP/JPEG, colours, OG image
npm run cutouts      # rembg cutouts (Python: pip install "rembg[cpu]"), then run images again
```

- Put new photos in `assets/raw/` named `range-product-variant.jpg`.
- `src/data/images.json` (sizes) and `src/data/colors.json` (sampled colours) are generated.
- Check new cutouts by eye in `assets/cutouts/`. `python scripts/cutout.py --clean-only`
  re-runs the step that removes props beside jars.
- See `assets/INVENTORY.md` for every image, its state and open questions.

## Edit products

All products live in `src/data/products.ts`: names FR/EN, range, format, container type (for the
3D model), label style, tint colour, liquid colour, ingredients, floating ingredients,
flavour profile, pairings, image and `claimsToVerify`. The shelf, the collection story, the
pairings menu, the product pages, the sitemap and the JSON-LD all read from it.

Rules: spell names correctly even when the label does not; anything not printed on a label goes
in `claimsToVerify` and is not displayed as fact; pairings are serving suggestions.

UI text is in `src/i18n/ui.ts`. Brand settings (hero video) are in
`src/data/site.ts`. Placeholders on the site are marked `[À compléter : …]`.

## Hero video (optional)

The hero is a WebGL golden-oil shader (`src/scripts/hero-shader.ts`). To use a video instead:
1. Make a 6–8 s seamless loop (for example a keyframe made in the Gemini app, animated with
   Veo, Kling, Runway or Luma).
2. Export MP4 (H.264) and WebM, 1080p and a 720p MP4 for phones, under 3 MB each, plus a poster.
3. Put them in `public/video/` and set `heroVideo` in `src/data/site.ts`.

No API key is needed for the site. Never put an API key in front-end code.

## Collection story: original photos only

The pinned collection shows the **original product photos** (background removed, never
regenerated, retouched or enlarged by AI). Only the wrappers move: the product swings a few degrees
as you scroll and toward the pointer, floats on a contact shadow, and a light band passes over it
(a brightened copy of the same cutout seen through a moving mask). Bigger original photos dropped
into `assets/raw/` and run through `npm run images` / `npm run cutouts` improve it with no code
change.

The Hibiscus, Citron-miel and Moutarde-miel vinaigrettes exist only in the line-up photo
(345 px tall each), so their slides show that photo with the bottle lit (`group` in
`src/data/products.ts`). Send single photos of them and remove `group` to show them alone.

## 3D (product pages)

`src/scripts/three-stage.ts` builds the bottles and jars in code (lathe-turned glass, liquid with
a wobble, particles, gold caps). Used only by the "Tourner le produit" viewer on product pages,
code-split (≈ 575 kB, about 150 kB gzipped). The home page no longer loads it.

**Labels on the 3D models are drawn on a canvas in the brand style as stand-ins.** Replace them
with the print files (PDF/PNG/SVG of each label) when available: load the image as a texture in
`labelTexture()`.

## Performance notes

- Hero text is visible at first paint (it is the LCP); the drop animation only reveals the oil.
- Phones show a static golden poster and start the WebGL liquid on the first touch or scroll.
- GSAP, ScrollTrigger and Lenis load after page load (`src/scripts/enhance.ts`); the core
  script is about 15 kB.
- Sections below the fold use `content-visibility: auto`.
- Local Lighthouse runs on the build machine were not reliable (a blank "Hello" page scored 81
  there). Measure the deployed site with PageSpeed Insights.

## Screenshots

`npm run build && npm run preview` then `npm run shots` writes every section at 390, 768 and
1440 px to `screenshots/`.

## À vérifier avant impression / mise en ligne

Label issues seen in the photos (the site always uses the correct spelling):

1. **Élixir Citron:** the label reads "Ciron" instead of "Citron".
2. **Vinaigrette Grenade Balsamique:** the label text appears as "Grenadie".
3. **Jus Orange Pistache (soft edition):** brand written "Caprice d Oléa", missing its apostrophe.
   Same on the vinaigrette labels ("Caprice d Oléa") and "Caprice d' Oléa" on the Piquante.
4. **Gingembre · Citron · Miel** carries a **VEGAN** badge but contains honey. The site does not
   show any VEGAN badge until the brand confirms each one.
5. Brand spelling varies (Caprice d'Oléa / Caprice D'Oléa / Caprice d' Oléa). The site uses
   **Caprice d'Oléa** everywhere.
6. The photos look AI-generated. If the real products look different, replace them with real
   photography before launch.
7. **Élixir Thym Pignon:** two photos show different contents (a pine-nut paste, and what looks
   like tuna chunks). If the recipe contains tuna, the VEGAN badge is wrong.
8. **"Extra Vierges"** (plural) on Noisette, Tomates Piment fort and Thym Pignon (variant); the
   correct form is "vierge extra". "VIERGE EXTRA" is printed twice on Noisettes Sésame.
9. **Harissa Fort:** harissa is feminine, "Harissa forte".
10. **Bsissa Sorgho Sésame Noisette:** removed from the site at the client's request (its photo is
    kept in `assets/removed/`).
11. **Jus Orange Pistache: "Fabriqué en France" is wrong.** Everything is made in Tunisia; fix the
    label before printing. Other claims printed on the juices ("100 % naturel",
    "Sans conservateurs", "Pressé à froid", "Assemblage naturel", "100 % jus") are not repeated on
    the site until confirmed.
12. Formats not legible: Élixir Citron, Élixir Gingembre · Curcuma · Cannelle.
13. Three photos in `assets/raw/` are **Graf Agromed** products (tapenades, confiture). Not used;
    tell us if they belong to the range.

Brand facts on the site (from the client): founded in September 2026; the founder's own olive
groves in the Tunisian Sahel; everything made in Tunisia; export only. Region context (Sahel as
the traditional home of Chemlali, ~80 % of Tunisian groves) comes from FAO/Agris and La Presse
(Nov. 2026); it describes the region, not the brand's own variety.

The site shows no "à compléter" placeholders any more: unknown facts are left out rather than
invented. To add when available (each has a natural place):
- **Legal notice** (company name, registration, address, host). Required before going live:
  add it to the footer (`src/components/Footer.astro`).
- **Export markets:** countries already served, under "Marchés à l'export" (`contact.points.p`).
- **Olive variety, harvest period, mill, workshop:** Savoir-faire steps I and III (`savoir.s1p`,
  `savoir.s3p`). Step II is written from what the labels say ("infusé", "préparation artisanale").
- **Formats** of Élixir Citron and Gingembre · Curcuma · Cannelle: the size line is hidden on
  their pages until set in `src/data/products.ts`.
- **Form endpoint** (`PUBLIC_FORM_ENDPOINT`), label print files, real photography.
