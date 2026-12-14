# Caprice d'Oléa: design plan

Showcase site for a house of olive-oil elixirs, vinaigrettes and juices. Audience: food lovers,
épiceries fines and resellers, mostly on phones. The site's one job is to make a visitor want to
taste the range, then reach the brand (contact or points of sale).

## 1. Concept: "Du linge à l'ardoise" (from linen to slate)

The brand's own photography lives in two worlds: daylight on linen (jars, juice) and night on
dark slate (vinaigrettes). The page is one continuous day that follows that light. It opens in
gold (the oil), passes through ivory daylight (La Maison, the shelf), and is pulled into dusk and
night (the collection story tints, the WAAW edition in bottle green, the footer in Olive Noir).
Section grounds are never chosen for variety; each one is the light of the product shown in it.

The site borrows from the **label**, not from web templates: double gold hairline frames with
clipped corners, centred Roman capitals, an ivory paper ground. Those devices appear only where a
label would appear (the product page "fiche", the contact form, the wordmark).

## 2. Palette

| Name | Hex | Role |
|---|---|---|
| Olive Noir | `#121C15` | Night ground, body text on light grounds |
| Bouteille | `#1D4A32` | Label green: WAAW section, header on scroll, primary button |
| Bouteille profonde | `#10291B` | Shadow side of the green marble |
| Feuille d'or | `#C9A24B` | Hairlines, ornaments, wordmark, gold text **on dark grounds only** |
| Or bruni | `#7A5C18` | The gold that may carry small text on Ivoire (5.2:1) |
| Ivoire | `#F3ECDA` | Daylight ground, label paper |
| Huile | `#D9B33A` | The drop, the hero liquid, the scroll indicator |

Contrast checks: Olive Noir on Ivoire 15.6:1; Feuille d'or on Olive Noir 7.2:1;
Feuille d'or on Bouteille 4.2:1 (large text only, ≥ 24px); Ivoire on Bouteille 9.6:1;
Or bruni on Ivoire 5.2:1. Feuille d'or on Ivoire is 2.1:1, so it is **never** text there:
only hairlines and ornaments.

Product tints (collection story backgrounds only; verified against the photos by
`scripts/images.mjs`, see `src/data/colors.json`): hibiscus `#B8456A`, citron `#E9C949`,
orange `#E8892B`, grenade `#7E1527`, piment `#C4261B`, moutarde `#B98A1E`, plus the jar tints
added after inventory (gingembre `#C98A2B`, curcuma `#B7841F`, thym `#9A8B3C`, noisette `#7B4A2A`,
tomate `#A3261A`, pistache `#9FA35A`). Every tint is darkened to a "dusk" value
(mixed 55% with Olive Noir) so ivory text stays readable over it.

## 3. Type

- **Marcellus** (display). Roman capitals that echo the label. Tracked `0.18em` **only** in the
  wordmark; headings are sentence case, tracking 0.
- **Cormorant Garamond Italic** (accent). Used twice on the whole site: the hero line and the
  WAAW "Caprice d'Oléa" script, because both quote the script logo of the labels.
- **Jost** (body and UI). 17px base, 1.6 line-height, max 64ch.

Scale, ratio 1.25 from 17px: 13.6 · 17 · 21.3 · 26.6 · 33.2 · 41.5 · 51.9 · 64.8 · 81.
Display sizes use `clamp()` between two steps of the scale. No all-caps labels anywhere except the
wordmark itself (which is a logo, not a label).

## 4. Layout (wireframes)

Alignment rule: centred only where the label is centred (hero, WAAW label, product fiche).
Everything else is left-aligned on a 12-column grid with a wide left margin, like a menu card.

### Header (sticky, transparent over the hero, Bouteille after 80vh)
```
[CAPRICE D'OLÉA]        Collection  Maison  Savoir-faire  Accords  Contact     FR | EN
```
Mobile: wordmark + "Menu" text button opening a full-screen Bouteille panel.

### Hero (100svh, gold liquid shader)
```
+--------------------------------------------------------------+
|                      ~ olive branch ~                        |
|                           (drop)                             |
|                  C A P R I C E   D ' O L É A                 |
|        Élixirs, vinaigrettes et jus à l'huile d'olive        |   <- Cormorant italic
|                  [ Découvrir la collection ]                 |
|  ~~~ golden liquid surface, rippling from the drop ~~~       |
|                                                       (II)   |  <- pause control
+--------------------------------------------------------------+
```

### La Maison (Ivoire)
```
| text col 2-6                      | image col 7-12, bleeds right |
| H2  Une maison née de l'olivier   |   [ jar on linen, slow       |
| [À compléter: histoire]           |     parallax ]               |
| [À compléter: origine]            |                              |
```

### La Collection (pinned story, tinted per product)
```
+----------------------------------------------------------------+
| Élixirs  Vinaigrettes  Jus      (chapter index, left, sticky)  |
|                                                                |
|  Élixir d'huile d'olive          ( lemon )     ( leaf )        |
|  Citron                            ######                      |
|  200 g                            #  3D  #   ( lemon slice )   |
|  Voir le produit                  # jar  #                     |
|                                    ######                      |
|  3 / 17                                                        |
+----------------------------------------------------------------+
```
Mobile and reduced motion: horizontal scroll-snap carousel, one product per snap.

### Toute la gamme: "L'étagère" (Ivoire)
Products stand on shelves (gold hairline + soft cast shadow) as in a fine épicerie, not in cards.
```
 Toutes  Élixirs  Vinaigrettes  Jus           (chips, gold underline slides)
 ---------------------------------------------------------------- shelf
   [jar]      [jar]      [jar]      [jar]      [jar]
   Citron     Noisette   ...
 ---------------------------------------------------------------- shelf
   [bottle] [bottle] [bottle] ...
```

### Édition WAAW Premium Luxe (Bouteille marble)
```
| bottle cutout, gold sweep crosses label |  Caprice d'Oléa (script) |
|                                         |  WAAW Premium Luxe       |
|                                         |  Jus orange, pistache,   |
|                                         |  huile d'olive. 250 ml   |
```

### Savoir-faire (Ivoire, the only numbered content: a real sequence)
```
  I  Sélection des olives      II  Infusion et assemblage     III  Mise en bouteille
     (à confirmer)                 (à confirmer)                   (à confirmer)
  ----- a single gold line that fills as you scroll from I to III -----
```

### Accords & idées: "La carte" (Olive Noir, like a restaurant menu)
```
  Suggestions de service
  Vinaigrette Grenade Balsamique ........ burrata, courge rôtie
  Élixir Thym Pignon .................... poisson grillé
  ...
```

### Contact (Ivoire), the form drawn as a label
```
  +=== clipped-corner double gold frame ===+
  |  Écrire à la maison                     |
  |  Vous êtes : (o) Particulier ( ) Pro    |
  |  Nom   ____________  E-mail __________  |
  |  Message _____________________________  |
  |  [ Envoyer le message ]                 |
  +=========================================+
  Instagram / points de vente [à compléter]
```

### Footer (Olive Noir)
Wordmark, navigation, legal placeholder, FR | EN.

### Product page `/produits/[slug]`
```
| photo (view-transition from shelf) | fiche: label frame, name, format,|
| or 3D "Tourner le produit"         | ingrédients, profil, accords     |
```

## 5. Motion

Tokens live in `src/styles/motion.ts` and as CSS custom properties.

| Token | Value | Use |
|---|---|---|
| `pour` | `cubic-bezier(.7,0,.2,1)` | Scene changes, section tints |
| `drip` | `cubic-bezier(.34,1.45,.5,1)` (slight overshoot) | Small elements settling |
| `linear` | `none` | Scrubbed scroll only |
| `ui` | 0.25 s | Feedback (hover, focus, chips) |
| `reveal` | 0.6 s | Line-mask headline reveals |
| `scene` | 1.2 s | Preloader, chapter changes |

Orchestrated moments (the only non-user-triggered motion):
1. Preloader → hero: the drop forms on the olive, falls, lands; the ripple opens the hero.
2. The pinned collection story (scroll-scrubbed).
3. One gold sweep across the WAAW label as it enters.

Everything else answers an action: chip underline slides, oil-rise fill on buttons, product
image morphs into its page (View Transitions), form states. No fade-and-slide on sections.

## 6. Signature moment: la goutte d'or

On load, a golden drop swells under the olive of the logo, falls, and lands on the liquid
surface of the hero shader, sending one ring outward. The same drop is reused as:
- the scroll progress indicator (a thin vertical stem at the right edge with the drop at the
  current position, filling with oil),
- the desktop cursor accent (a small drop that stretches with pointer velocity).

## 7. Review against the brief (what changed and why)

1. **Hero headline.** First draft: a big italic headline "L'or liquide de la Méditerranée" with
   the wordmark small above. That is the generic luxury-food hero and it invents an origin claim.
   Changed to: the wordmark is the hero (as on the label), one concrete line of what the house
   makes, and the drop as the only motion.
2. **Product grid.** First draft: a 3-column grid of rounded cards with shadows. That is the SaaS
   card kit. Changed to "L'étagère": products standing on gold-hairline shelves, cutouts with
   cast shadows, names under them, no card boxes.
3. **Accords.** First draft: pairing cards with food photos (we have no food photos, so they would
   be stock). Changed to a menu card with dotted leaders on Olive Noir, which is how a restaurant
   would present pairings and needs no fake imagery.
4. **Eyebrows.** First draft put a small gold caps label over every section ("LA MAISON",
   "COLLECTION"). Removed: headings carry the section name themselves.
5. **Cream ground.** The brief asks for Ivoire and a Roman serif, which is close to the most
   common AI look. Kept, because it is the brand's label paper, but countered: gold never sits on
   ivory as text, the page spends half its length on green and night grounds, and ivory always
   carries the double-frame label device so it reads as *label paper*, not as a web default.
6. **Savoir-faire numbering.** Used Roman numerals (I, II, III) instead of 01/02/03: it is a real
   sequence, and Roman numerals belong to the label's typography.

## 8. Build log and critique notes

**Scaffold, image pipeline.** Letterbox detection works on all six screenshot sources. rembg kept
the props beside several jars (hazelnuts, chillies, tomatoes); added a column-coverage pass
that keeps only the container. Three vinaigrettes exist only in the line-up photo: cut out at
about 110 px wide and never upscaled (`--nw` cap), so they read small on the shelf by design.
Sampled colours mostly hit the labels, not the contents, so the tints stay hand-set from the
photos (`colors.json` kept for reference).

**First screenshots (1440).** Scoped styles did not reach child components (the branch and the
ingredient sprites rendered huge); fixed with `:global`. The wordmark's sweep gradient left the
first letters transparent; switched to a 300% background that always covers. The collection
tint never showed because GSAP's `clearProps` wiped the inline `--tint`; the tint now lives in
`data-tint`.

**3D.** Full transmission glass rendered milky over the transparent canvas: replaced with
thin reflective glass (opacity + clearcoat). ACES tone mapping washed out labels and liquids:
switched to Neutral. The vinaigrette label faced sideways (cylinder theta 0 is +z).

**Mobile / tablet.** Product images overflowed their column (grid percentage heights): flex.
The WAAW marble read as camouflage blobs: veins are now a thin band of the noise at low opacity.
The mobile menu had no background: the header's `backdrop-filter` made the fixed panel relative
to the header; removed the blur.

**Performance.** Split the script: a 15 kB core (menu, hero drop with WAAPI, filters, form)
and the GSAP/Lenis layer loaded after `load`. The shader computes its slope with screen-space
derivatives (one height evaluation per pixel instead of three) and compiles with
`KHR_parallel_shader_compile`; software WebGL falls back to the poster. Phones start the
liquid on first interaction. Sections below the fold use `content-visibility: auto`. The
preloader no longer hides the name, so LCP is the wordmark at first paint.

**Copy.** The two juices shared one name on the shelf; the luxury one is now "WAAW Premium Luxe".

**Removed (one accessory).** The gold hairline under the sticky header: the green bar already
separates the header, and the line competed with the scroll-progress drop.
