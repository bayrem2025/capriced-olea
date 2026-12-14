// Single source of truth for the range. The grid, the collection story, product pages,
// JSON-LD and the sitemap are all rendered from this file.
//
// Rules for editing:
// - `name` must be spelled correctly even when the printed label is not (see README).
// - Anything not printed on a label goes in `claimsToVerify` and is NOT shown as fact.
// - `pairings` are serving suggestions only.

export type Range = 'elixirs' | 'vinaigrettes' | 'jus';
export type Container = 'square-jar' | 'round-jar' | 'vinaigrette' | 'juice-soft' | 'juice-waaw';
export type Ingredient =
  | 'lemon' | 'basil' | 'pomegranate' | 'chili' | 'cinnamon' | 'pistachio' | 'hazelnut'
  | 'sesame' | 'ginger' | 'olive' | 'orange' | 'tomato' | 'pine' | 'hibiscus' | 'mustard'
  | 'honey' | 'thyme' | 'turmeric' | 'sorghum';

type L = { fr: string; en: string };

export interface Product {
  slug: string;
  range: Range;
  /** Product line printed above the name on the label. */
  line: L;
  name: L;
  /** Net quantity as printed; null when not legible on the photo. */
  format: string | null;
  container: Container;
  label: 'ivory' | 'green';
  /** Background tint of the collection story slide. */
  color: string;
  /** Liquid colour inside the 3D container. */
  liquid: string;
  /** Ingredients as named on the label. */
  ingredients: L[];
  float: Ingredient[];
  profile: L;
  pairings: L[];
  image: string;
  /** Extra photos (same product). */
  gallery?: string[];
  /** Where the photo shows several products, the area of this one (0-1 fractions). */
  focus?: { x: number; w: number };
  /** Only photographed in a line-up: show that photo, with this product's box lit.
   *  Pixels in the letterbox-cropped group photo (same numbers as FROM_GAMME in scripts/images.mjs). */
  group?: { image: string; x: number; y: number; w: number; h: number };
  /** Descriptive lines printed on the label, beyond the name and format (shown as "On the label").
   *  Unconfirmed claims (natural, no preservatives, cold-pressed, origin) are left out on purpose. */
  labelNotes?: L[];
  claimsToVerify: string[];
}

const AI_PHOTO = 'Photo probablement générée par IA : à remplacer par une photo réelle du produit.';

export const products: Product[] = [
  // ——— Élixirs ———
  {
    slug: 'elixir-citron',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Citron', en: 'Lemon' },
    format: null,
    container: 'square-jar',
    label: 'ivory',
    color: '#E9C949',
    liquid: '#E3BE3A',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Citron', en: 'Lemon' }],
    float: ['lemon', 'olive', 'lemon'],
    profile: { fr: 'Zeste vif et huile ronde : le citron confit garde son amertume fine.', en: 'Bright zest over a round oil; the candied lemon keeps a fine bitterness.' },
    pairings: [
      { fr: 'Une cuillère sur un poisson blanc à la vapeur', en: 'A spoonful over steamed white fish' },
      { fr: 'Sur une tartine de chèvre frais', en: 'On toast with fresh goat cheese' },
    ],
    image: 'elixir-citron',
    claimsToVerify: ['Format (200 g ?) non lisible sur la photo.', "Étiquette : « Ciron » au lieu de « Citron ».", AI_PHOTO],
  },
  {
    slug: 'elixir-gingembre-citron-miel',
    range: 'elixirs',
    line: { fr: 'Préparation artisanale', en: 'Artisanal preparation' },
    name: { fr: 'Gingembre · Citron · Miel', en: 'Ginger · Lemon · Honey' },
    format: '200 g',
    container: 'square-jar',
    label: 'green',
    color: '#C98A2B',
    liquid: '#C98A2B',
    ingredients: [{ fr: 'Gingembre', en: 'Ginger' }, { fr: 'Citron', en: 'Lemon' }, { fr: 'Miel', en: 'Honey' }],
    float: ['ginger', 'lemon', 'honey'],
    profile: { fr: 'Le piquant du gingembre, la douceur du miel, le citron pour relever.', en: 'Ginger heat, honey sweetness, lemon to lift it.' },
    pairings: [
      { fr: 'Dans une eau chaude, en infusion', en: 'Stirred into hot water' },
      { fr: 'Sur un yaourt grec ou un fromage blanc', en: 'Over Greek yoghurt or fromage blanc' },
    ],
    image: 'elixir-gingembre-citron-miel',
    labelNotes: [{ fr: 'Préparation artisanale au gingembre, citron & miel', en: 'Artisanal preparation with ginger, lemon & honey' }],
    claimsToVerify: ["Badge VEGAN sur l'étiquette alors que le produit contient du miel : ne pas afficher ce badge.", AI_PHOTO],
  },
  {
    slug: 'elixir-gingembre-curcuma-cannelle',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive", en: 'Olive oil elixir' },
    name: { fr: 'Gingembre · Curcuma · Cannelle', en: 'Ginger · Turmeric · Cinnamon' },
    format: null,
    container: 'round-jar',
    label: 'green',
    color: '#B7841F',
    liquid: '#B98A1E',
    ingredients: [{ fr: "Huile d'olive", en: 'Olive oil' }, { fr: 'Gingembre', en: 'Ginger' }, { fr: 'Curcuma', en: 'Turmeric' }, { fr: 'Cannelle', en: 'Cinnamon' }],
    float: ['cinnamon', 'ginger', 'turmeric'],
    profile: { fr: "Chaud et épicé, la cannelle arrondit le curcuma.", en: 'Warm and spiced; cinnamon rounds off the turmeric.' },
    pairings: [
      { fr: 'Sur des carottes rôties au four', en: 'Over oven-roasted carrots' },
      { fr: 'Pour finir une soupe de lentilles', en: 'To finish a lentil soup' },
    ],
    image: 'elixir-gingembre-curcuma-cannelle',
    labelNotes: [{ fr: 'Infusé au gingembre, curcuma & cannelle', en: 'Infused with ginger, turmeric & cinnamon' }],
    claimsToVerify: ['Format non lisible sur la photo.', 'Badge VEGAN à confirmer.', AI_PHOTO],
  },
  {
    slug: 'elixir-thym-pignon',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Thym Pignon', en: 'Thyme & Pine Nut' },
    format: '200 g',
    container: 'square-jar',
    label: 'ivory',
    color: '#9A8B3C',
    liquid: '#D8B860',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Thym', en: 'Thyme' }, { fr: 'Pignons de pin', en: 'Pine nuts' }],
    float: ['pine', 'thyme', 'olive'],
    profile: { fr: 'Herbacé et beurré : le thym sec, la rondeur des pignons.', en: 'Herbal and buttery: dry thyme, the roundness of pine nuts.' },
    pairings: [
      { fr: 'Pour réveiller un poisson grillé', en: 'To wake up a grilled fish' },
      { fr: "Sur des pâtes, avec un peu d'eau de cuisson", en: 'Tossed through pasta with a little cooking water' },
    ],
    image: 'elixir-thym-pignon',
    gallery: ['elixir-thym-pignon-variant-thon'],
    claimsToVerify: [
      'Deux photos montrent deux contenus différents (pâte de pignons / morceaux de thon ?) : lequel est le vrai produit ?',
      "Si la recette contient du thon, le badge VEGAN est faux.",
      AI_PHOTO,
    ],
  },
  {
    slug: 'elixir-noisette',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Noisette', en: 'Hazelnut' },
    format: '200 g',
    container: 'square-jar',
    label: 'ivory',
    color: '#7B4A2A',
    liquid: '#8A5634',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Noisette', en: 'Hazelnut' }],
    float: ['hazelnut', 'hazelnut', 'olive'],
    profile: { fr: "Noisette torréfiée, lissée à l'huile d'olive.", en: 'Roasted hazelnut, smoothed with olive oil.' },
    pairings: [
      { fr: 'Sur une crêpe ou un pain grillé', en: 'On a crêpe or toasted bread' },
      { fr: 'Avec des poires pochées', en: 'With poached pears' },
    ],
    image: 'elixir-noisette',
    claimsToVerify: ["Étiquette : « Extra Vierges » au pluriel.", 'Badge VEGAN à confirmer.', AI_PHOTO],
  },
  {
    slug: 'elixir-noisettes-sesame',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Noisettes Sésame', en: 'Hazelnut & Sesame' },
    format: '200 g',
    container: 'square-jar',
    label: 'ivory',
    color: '#A07A52',
    liquid: '#C8A988',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Noisettes', en: 'Hazelnuts' }, { fr: 'Sésame', en: 'Sesame' }],
    float: ['hazelnut', 'sesame', 'hazelnut'],
    profile: { fr: 'Crémeux, avec le croquant des éclats de noisette et du sésame.', en: 'Creamy, with the crunch of hazelnut pieces and sesame.' },
    pairings: [
      { fr: 'Sur un pain au levain, en tartine', en: 'Spread on sourdough' },
      { fr: 'Dans un bol de porridge', en: 'Stirred into porridge' },
    ],
    image: 'elixir-noisettes-sesame',
    claimsToVerify: ["Étiquette : « VIERGE EXTRA » imprimé deux fois.", 'Badge VEGAN à confirmer.', AI_PHOTO],
  },
  {
    slug: 'elixir-tomates-piment-fort',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Tomates Piment fort', en: 'Tomato & Hot Chilli' },
    format: '200 g',
    container: 'square-jar',
    label: 'ivory',
    color: '#A3261A',
    liquid: '#A8281C',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Tomates', en: 'Tomatoes' }, { fr: 'Piment fort', en: 'Hot chilli' }],
    float: ['tomato', 'chili', 'chili'],
    profile: { fr: 'Tomate mûre, puis une chaleur franche qui monte.', en: 'Ripe tomato, then a clean heat that builds.' },
    pairings: [
      { fr: 'Sur des œufs au plat', en: 'On fried eggs' },
      { fr: 'Avec des pois chiches rôtis', en: 'With roasted chickpeas' },
    ],
    image: 'elixir-tomates-piment-fort',
    claimsToVerify: ["Étiquette : « Extra Vierges » au pluriel.", 'Badge VEGAN à confirmer.', AI_PHOTO],
  },
  {
    slug: 'elixir-harissa-forte',
    range: 'elixirs',
    line: { fr: "Élixir d'huile d'olive vierge extra", en: 'Extra virgin olive oil elixir' },
    name: { fr: 'Harissa forte', en: 'Hot Harissa' },
    format: '200 g',
    container: 'square-jar',
    label: 'ivory',
    color: '#C4261B',
    liquid: '#9E1C12',
    ingredients: [{ fr: "Huile d'olive vierge extra", en: 'Extra virgin olive oil' }, { fr: 'Piments', en: 'Chillies' }],
    float: ['chili', 'chili', 'olive'],
    profile: { fr: 'Piment séché, fumé, puissant.', en: 'Dried chilli, smoky, powerful.' },
    pairings: [
      { fr: 'Une pointe dans un couscous', en: 'A touch in couscous' },
      { fr: "Mélangée à un yaourt pour des brochettes", en: 'Mixed into yoghurt for skewers' },
    ],
    image: 'elixir-harissa-fort',
    claimsToVerify: ["Étiquette : « Harissa Fort » (harissa est féminin : « Harissa forte »).", 'Liste des ingrédients complète à fournir.', 'Badge VEGAN à confirmer.', AI_PHOTO],
  },

  // ——— Vinaigrettes ———
  {
    slug: 'vinaigrette-hibiscus',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Hibiscus', en: 'Hibiscus' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#B8456A',
    liquid: '#C2557A',
    ingredients: [{ fr: 'Hibiscus', en: 'Hibiscus' }],
    float: ['hibiscus', 'hibiscus', 'lemon'],
    profile: { fr: "Acidulé et floral, d'un rose profond.", en: 'Tart and floral, deep pink.' },
    pairings: [
      { fr: 'Sur une salade de betteraves et chèvre', en: 'Over beetroot and goat cheese' },
      { fr: 'Avec une salade de fraises et menthe', en: 'With strawberries and mint' },
    ],
    image: 'vinaigrette-hibiscus',
    group: { image: 'vinaigrettes-gamme', x: 66, y: 66, w: 108, h: 345 },
    gallery: ['vinaigrettes-gamme'],
    claimsToVerify: ['Seule source : la photo de gamme (110 px de large). Photo individuelle à fournir.', 'Liste des ingrédients complète à fournir.', AI_PHOTO],
  },
  {
    slug: 'vinaigrette-citron-miel',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Citron Miel', en: 'Lemon & Honey' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#E9C949',
    liquid: '#EBD77A',
    ingredients: [{ fr: 'Citron', en: 'Lemon' }, { fr: 'Miel', en: 'Honey' }],
    float: ['lemon', 'honey', 'lemon'],
    profile: { fr: 'Le citron pour la vivacité, le miel pour tenir la sauce.', en: 'Lemon for brightness, honey to hold it together.' },
    pairings: [
      { fr: 'Sur une salade de fenouil cru', en: 'Over a raw fennel salad' },
      { fr: 'Avec un poulet rôti froid', en: 'With cold roast chicken' },
    ],
    image: 'vinaigrette-citron-miel',
    group: { image: 'vinaigrettes-gamme', x: 170, y: 66, w: 108, h: 345 },
    gallery: ['vinaigrettes-gamme'],
    claimsToVerify: ['Seule source : la photo de gamme (110 px de large). Photo individuelle à fournir.', AI_PHOTO],
  },
  {
    slug: 'vinaigrette-orange-basilic',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Orange Basilic', en: 'Orange & Basil' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#E8892B',
    liquid: '#E0912F',
    ingredients: [{ fr: 'Huile', en: 'Oil' }, { fr: 'Vinaigre', en: 'Vinegar' }, { fr: 'Orange', en: 'Orange' }, { fr: 'Basilic', en: 'Basil' }],
    float: ['orange', 'basil', 'basil'],
    profile: { fr: "L'orange en douceur, le basilic frais en finale.", en: 'Soft orange, fresh basil on the finish.' },
    pairings: [
      { fr: 'Sur une burrata et des tomates anciennes', en: 'Over burrata and heirloom tomatoes' },
      { fr: 'Avec un carpaccio de dorade', en: 'With sea bream carpaccio' },
    ],
    image: 'vinaigrette-orange-basilic',
    labelNotes: [{ fr: "Huile & vinaigre à l'orange & basilic", en: 'Oil & vinegar with orange & basil' }],
    claimsToVerify: ["Étiquette : « Caprice d Oléa » sans apostrophe.", AI_PHOTO],
  },
  {
    slug: 'vinaigrette-grenade-balsamique',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Grenade Balsamique', en: 'Pomegranate Balsamic' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#7E1527',
    liquid: '#7E1527',
    ingredients: [{ fr: 'Grenade', en: 'Pomegranate' }, { fr: 'Vinaigre balsamique', en: 'Balsamic vinegar' }],
    float: ['pomegranate', 'pomegranate', 'pomegranate'],
    profile: { fr: 'Fruit rouge et balsamique, avec le croquant des grains de grenade.', en: 'Red fruit and balsamic, with the crunch of pomegranate seeds.' },
    pairings: [
      { fr: 'Avec une burrata et de la courge rôtie', en: 'With burrata and roasted squash' },
      { fr: "Sur un magret ou un tajine d'agneau", en: 'Over duck breast or a lamb tagine' },
    ],
    image: 'vinaigrette-grenade-balsamique',
    claimsToVerify: ["Étiquette : « Grenadie » au lieu de « Grenade ».", AI_PHOTO],
  },
  {
    slug: 'vinaigrette-piquante-piment',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Piquante, piment', en: 'Hot chilli' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#C4261B',
    liquid: '#B9301C',
    ingredients: [{ fr: 'Piment', en: 'Chilli' }],
    float: ['chili', 'chili', 'chili'],
    profile: { fr: 'Flocons de piment dans une huile ambrée : la chaleur sans masquer.', en: 'Chilli flakes in amber oil: heat without masking.' },
    pairings: [
      { fr: 'Sur une pizza blanche ou des pâtes', en: 'On a white pizza or pasta' },
      { fr: 'Avec des légumes grillés', en: 'With grilled vegetables' },
    ],
    image: 'vinaigrette-piquante-piment',
    labelNotes: [{ fr: 'Piment', en: 'Chilli' }],
    claimsToVerify: ["Étiquette : « Caprice d' Oléa » avec une espace, lettres déformées sur « Vinaigrette Piquante ».", AI_PHOTO],
  },
  {
    slug: 'vinaigrette-moutarde-miel',
    range: 'vinaigrettes',
    line: { fr: 'Vinaigrette', en: 'Dressing' },
    name: { fr: 'Moutarde Miel', en: 'Mustard & Honey' },
    format: '250 ml',
    container: 'vinaigrette',
    label: 'ivory',
    color: '#B98A1E',
    liquid: '#C29A2C',
    ingredients: [{ fr: 'Moutarde', en: 'Mustard' }, { fr: 'Miel', en: 'Honey' }],
    float: ['mustard', 'honey', 'mustard'],
    profile: { fr: "Graines de moutarde entières, adoucies au miel.", en: 'Whole mustard seeds, softened with honey.' },
    pairings: [
      { fr: 'Sur une salade de pommes de terre tièdes', en: 'Over a warm potato salad' },
      { fr: 'Avec un jambon cru et des endives', en: 'With cured ham and endive' },
    ],
    image: 'vinaigrette-moutarde-miel',
    group: { image: 'vinaigrettes-gamme', x: 584, y: 66, w: 110, h: 345 },
    gallery: ['vinaigrettes-gamme'],
    claimsToVerify: ['Seule source : la photo de gamme (110 px de large). Photo individuelle à fournir.', AI_PHOTO],
  },

  // ——— Jus ———
  {
    slug: 'jus-orange-pistache',
    range: 'jus',
    line: { fr: 'Jus', en: 'Juice' },
    name: { fr: "Orange · Pistache · Huile d'olive", en: 'Orange · Pistachio · Olive oil' },
    format: '250 ml',
    container: 'juice-soft',
    label: 'ivory',
    color: '#9FA35A',
    liquid: '#C9BC6A',
    ingredients: [{ fr: 'Orange', en: 'Orange' }, { fr: 'Pistache', en: 'Pistachio' }, { fr: "Huile d'olive", en: 'Olive oil' }],
    float: ['orange', 'pistachio', 'olive'],
    profile: { fr: "Lisse et onctueux : l'orange d'abord, la pistache ensuite.", en: 'Smooth and creamy: orange first, then pistachio.' },
    pairings: [
      { fr: 'Très frais, au petit-déjeuner', en: 'Well chilled, at breakfast' },
      { fr: 'Avec une part de cake à la pistache', en: 'With a slice of pistachio cake' },
    ],
    image: 'jus-orange-pistache',
    labelNotes: [{ fr: 'Jus lisse & onctueux', en: 'Smooth & creamy juice' }, { fr: "Mélange crémeux : orange, pistache & huile d'olive", en: 'Creamy blend: orange, pistachio & olive oil' }],
    claimsToVerify: [
      "Étiquette : « Caprice d Oléa » sans apostrophe.",
      "Étiquette : « Fabriqué en France » est faux, les produits sont fabriqués en Tunisie. À corriger avant impression.",
      "Mentions « 100 % naturel », « Sans conservateurs » imprimées : à confirmer avant toute mise en avant sur le site.",
      AI_PHOTO,
    ],
  },
  {
    slug: 'jus-waaw-premium-luxe',
    range: 'jus',
    line: { fr: "Jus orange, pistache et huile d'olive · Édition luxe", en: 'Orange, pistachio and olive oil juice · Luxury edition' },
    name: { fr: 'WAAW Premium Luxe', en: 'WAAW Premium Luxe' },
    format: '250 ml',
    container: 'juice-waaw',
    label: 'green',
    color: '#E8892B',
    liquid: '#EDA81F',
    ingredients: [{ fr: "Jus d'orange", en: 'Orange juice' }, { fr: 'Pistache', en: 'Pistachio' }, { fr: "Huile d'olive", en: 'Olive oil' }],
    float: ['orange', 'pistachio', 'olive'],
    profile: { fr: 'Tout en jus, lisse, sans grain.', en: 'All juice, smooth, no pulp.' },
    pairings: [
      { fr: 'Servi frais dans un verre à vin', en: 'Served chilled in a wine glass' },
      { fr: 'Avec des pâtisseries aux amandes', en: 'With almond pastries' },
    ],
    image: 'jus-waaw-premium-luxe',
    labelNotes: [{ fr: 'Édition luxe', en: 'Luxury edition' }, { fr: 'Lisse, sans grain', en: 'Smooth, no pulp' }],
    claimsToVerify: ["Mentions « Pressé à froid », « Assemblage naturel », « Sans conservateurs » imprimées : à confirmer avant mise en avant.", AI_PHOTO],
  },
];

export const ranges: { id: Range; fr: string; en: string }[] = [
  { id: 'elixirs', fr: "Élixirs d'huile d'olive", en: 'Olive oil elixirs' },
  { id: 'vinaigrettes', fr: 'Vinaigrettes', en: 'Dressings' },
  { id: 'jus', fr: 'Jus', en: 'Juices' },
];

export const bySlug = (slug: string) => products.find((p) => p.slug === slug);
