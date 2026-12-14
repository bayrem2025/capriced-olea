// Motion tokens. Mirrored as CSS custom properties in global.css (--ease-pour etc.).
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

export const ease = {
  /** Big transitions: scene changes, tints. */
  pour: CustomEase.create('pour', '.7,0,.2,1'),
  /** Small elements settling, like a drop: slight overshoot. */
  drip: CustomEase.create('drip', 'M0,0 C0.34,1.45 0.5,1 1,1'),
  /** Scrubbed scroll only. */
  linear: 'none',
} as const;

export const dur = { ui: 0.25, reveal: 0.6, scene: 1.2 } as const;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
