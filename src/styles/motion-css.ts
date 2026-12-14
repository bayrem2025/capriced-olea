// Motion tokens as CSS/WAAPI easing strings (no GSAP needed). GSAP versions: motion.ts.
export const CSS_EASE = {
  pour: 'cubic-bezier(.7,0,.2,1)',
  drip: 'cubic-bezier(.34,1.45,.5,1)',
  linear: 'linear',
} as const;
export const DUR_MS = { ui: 250, reveal: 600, scene: 1200 } as const;
