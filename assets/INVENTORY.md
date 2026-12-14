# Image inventory

All source images live in `assets/raw/` and are renamed to `range-product-variant` slugs.
`scripts/images.mjs` crops letterbox bars and publishes responsive sizes; `scripts/cutout.py`
makes the transparent cutouts (`assets/cutouts/`, checked by eye, props beside jars removed).

Every Caprice d'Oléa photo appears to be **AI-generated** (label text slightly garbled, idealised
props). Replace with real photography before launch if the real products differ.

## Caprice d'Oléa: used on the site

| File | Product | Range / format | Label style | Size (after crop) | Notes |
|---|---|---|---|---|---|
| `brand-logo-elixir.jpg` | Logo + "Élixir d'Huile d'Olive Vierge Extra" | Brand artwork | Ivory, gold | 1536×1024 | Reference for the wordmark and branch; not shown as is |
| `elixir-citron.jpg` | Élixir Citron | Élixirs, format not legible | Ivory, gold frame | 719×479 (black bars cropped) | Label typo "Ciron"; low resolution, shown small |
| `elixir-gingembre-citron-miel.jpg` | Gingembre · Citron · Miel | Élixirs, 200 g | Green, gold | 1600×1600 | VEGAN badge on a honey product |
| `elixir-gingembre-curcuma-cannelle.jpg` | Élixir Gingembre · Curcuma · Cannelle | Élixirs, format not legible | Green, gold | 1280×1920 | Round jar; used for La Maison |
| `elixir-thym-pignon.jpg` | Élixir Thym Pignon | Élixirs, 200 g | Ivory, gold | 1600×1600 | Clean studio shot, main image |
| `elixir-thym-pignon-variant-thon.jpg` | Élixir Thym Pignon (variant) | Élixirs, 200 g | Ivory, gold | 1600×1600 | **Near-duplicate with different contents** (looks like tuna chunks). Not shown. Which one is real? |
| `elixir-noisette.jpg` | Élixir Noisette | Élixirs, 200 g | Ivory | 1600×1600 | New product (not in the brief); hazelnut stub at the cutout's lower left |
| `elixir-noisettes-sesame.jpg` | Élixir Noisettes Sésame | Élixirs, 200 g | Ivory | 1600×1600 | New; "VIERGE EXTRA" printed twice; hazelnut stub at lower left of cutout |
| `elixir-bsissa-sorgho-sesame-noisette.jpg` | Bsissa Sorgho · Sésame · Noisette | Élixirs?, 200 g | Ivory, no wordmark | 1600×1600 | **Removed from the site** (client request); file moved to `assets/removed/` |
| `elixir-tomates-piment-fort.jpg` | Élixir Tomates Piment fort | Élixirs, 200 g | Ivory | 1600×1600 | New |
| `elixir-harissa-fort.jpg` | Élixir Harissa forte | Élixirs, 200 g | Ivory | 1600×1600 | New; label says "Harissa Fort" |
| `vinaigrettes-gamme.jpg` | Line-up of the 6 vinaigrettes | Vinaigrettes | Ivory, gold filigree | 720×480 (bars cropped) | Source of the three bottles below |
| `vinaigrette-hibiscus.jpg` | Vinaigrette Hibiscus | 250 ml | Ivory | **108×345** (cut from line-up) | Low resolution: shown at small size only |
| `vinaigrette-citron-miel.jpg` | Vinaigrette Citron Miel | 250 ml | Ivory | **108×345** (cut from line-up) | Low resolution |
| `vinaigrette-moutarde-miel.jpg` | Vinaigrette Moutarde Miel | 250 ml | Ivory | **110×345** (cut from line-up) | Low resolution |
| `vinaigrette-orange-basilic.jpg` | Vinaigrette Orange Basilic | 250 ml | Ivory | 555×1233 | "Caprice d Oléa" without apostrophe |
| `vinaigrette-grenade-balsamique.jpg` | Vinaigrette Grenade Balsamique | 250 ml | Ivory | 720×870 (bars cropped) | Label "Grenadie" |
| `vinaigrette-piquante-piment.jpg` | Vinaigrette Piquante, piment | 250 ml | Ivory | 720×976 (bars cropped) | Garbled letters on the label |
| `jus-orange-pistache.jpg` | Jus Orange · Pistache · Huile d'Olive (soft edition) | Jus, 250 ml | Sage and ivory | 720×1224 (bars cropped) | "Caprice d Oléa"; claims "Fabriqué en France", "100 % naturel" printed |
| `jus-waaw-premium-luxe.jpg` | WAAW Premium Luxe | Jus, 250 ml | Green, gold | 720×1284 (bars cropped) | Hero of the WAAW section; OG image source |

Sources 555–720 px wide are never upscaled (`--nw` cap in `Pic.astro`).

## Not Caprice d'Oléa: not used

| File | What it is | Note |
|---|---|---|
| `graf-tapenade-olives-vertes-anchois-capres.png` | Graf Agromed tapenade, olives vertes aux anchois et câpres | Instagram screenshot (@grafagromed), other brand |
| `graf-tapenade-tomates-sechees.png` | Graf Agromed tapenade, tomates séchées | Instagram screenshot, other brand |
| `graf-confiture-prune-chia-badiane.png` | Graf "La reine des confitures", prune, chia, badiane | Instagram screenshot, other brand |

**Question for the client:** is Graf Agromed the producer behind Caprice d'Oléa, and should these
products appear anywhere? They are excluded until confirmed.
