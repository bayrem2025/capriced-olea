// Core script: small and dependency-free, so the first screen is interactive fast.
// Everything that needs GSAP / Lenis lives in ./enhance.ts, loaded on idle after first paint.
import { initHero, type HeroLiquid } from './hero-shader';
import { CSS_EASE } from '../styles/motion-css';

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

// ——— Header: solid once the hero has scrolled away ———
const header = $('[data-header]');
const hero = $('[data-hero]');
let pastHero = !hero;
if (header && hero) {
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;left:0;width:1px;height:1px;bottom:80px;pointer-events:none';
  hero.appendChild(sentinel);
  new IntersectionObserver(([e]) => {
    pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
    if (!menuOpen()) header.toggleAttribute('data-solid', pastHero);
  }).observe(sentinel);
}

// ——— Mobile menu ———
const menuBtn = $('[data-menu-btn]');
const menu = $('[data-menu]');
const menuOpen = () => !!menu && !menu.hidden;
export function closeMenu() {
  if (!menuBtn || !menu || menu.hidden) return;
  menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
  $('[data-open]', menuBtn)!.hidden = false; $('[data-close]', menuBtn)!.hidden = true;
  header?.toggleAttribute('data-solid', pastHero);
  document.dispatchEvent(new CustomEvent('cdo:menu', { detail: false }));
}
menuBtn?.addEventListener('click', () => {
  if (!menu) return;
  if (menuOpen()) return closeMenu();
  menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true');
  $('[data-open]', menuBtn)!.hidden = true; $('[data-close]', menuBtn)!.hidden = false;
  header?.setAttribute('data-solid', '');
  document.dispatchEvent(new CustomEvent('cdo:menu', { detail: true }));
  $('a', menu)?.focus();
});
menu?.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { closeMenu(); menuBtn?.focus(); } });

// ——— Hero: the liquid and the golden drop ———
let liquid: HeroLiquid | null = null;
let pendingRipple: [number, number] | null = null;
const ripple = (x: number, y: number) => (liquid ? liquid.ripple(x, y) : (pendingRipple = [x, y]));
const canvas = $<HTMLCanvasElement>('[data-hero-canvas]');
const startLiquid = () => {
  if (!canvas || liquid) return;
  liquid = initHero(canvas, { still: RM });
  if (!liquid) { canvas.remove(); return; } // the poster gradient shows through
  $('[data-hero-toggle]')?.removeAttribute('hidden');
  if (pendingRipple && !RM) liquid.ripple(...pendingRipple);
  if (RM) $('[data-hero-toggle]')?.setAttribute('hidden', '');
};
// Creating a WebGL context and compiling the shader is a long task on phones. There, the
// static golden poster (same colours) holds the hero, and the liquid starts on the first
// touch, scroll or key press.
if (canvas) {
  if (matchMedia('(pointer: coarse)').matches) {
    const kick = () => { off(); requestAnimationFrame(startLiquid); };
    const evs = ['touchstart', 'pointerdown', 'scroll', 'keydown'] as const;
    const off = () => evs.forEach((e) => removeEventListener(e, kick));
    evs.forEach((e) => addEventListener(e, kick, { passive: true, once: true }));
  } else startLiquid();
}
const video = $<HTMLVideoElement>('[data-hero-video]');
if (video && !RM) addEventListener('load', () => setTimeout(() => video.play().catch(() => {}), 200));

const toggle = $('[data-hero-toggle]');
if (toggle) {
  if (RM || (!liquid && !video)) toggle.hidden = true; // shown again by startLiquid()
  toggle.addEventListener('click', () => {
    const pause = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(pause));
    $('.sr-only', toggle)!.textContent = pause ? toggle.dataset.lPlay! : toggle.dataset.lPause!;
    $('[data-icon-pause]', toggle)!.toggleAttribute('hidden', pause);
    $('[data-icon-play]', toggle)!.toggleAttribute('hidden', !pause);
    liquid?.setPaused(pause);
    if (video) pause ? video.pause() : video.play();
  });
}

const pourEase = (t: number) => {
  // cubic-bezier(.7,0,.2,1) evaluated numerically (for the mask tween)
  let lo = 0, hi = 1, x = t;
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2;
    const bx = 3 * (1 - m) * (1 - m) * m * 0.7 + 3 * (1 - m) * m * m * 0.2 + m * m * m;
    bx < t ? (lo = m) : (hi = m); x = m;
  }
  return 3 * (1 - x) * x * x * 1 + x * x * x;
};

// Phones get compositor-only versions of the hero reveal (opacity instead of an animated
// mask, no sweep over clipped text): both repaint the full hero on every frame.
const LIGHT = matchMedia('(pointer: coarse)').matches;
export function goldSweep(el: Element | null) {
  if (!el || RM || LIGHT) return;
  (el as HTMLElement).animate([{ backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0' }], { duration: 1600, easing: CSS_EASE.pour, fill: 'forwards' });
}

function heroEntrance(first: boolean) {
  const mark = $('[data-hero-mark]');
  const branchDrop = $<SVGPathElement>('.hero-branch .branch-drop');
  const drop = $('[data-hero-drop]');
  const veil = $('[data-hero-veil]');
  const html = document.documentElement;
  try { sessionStorage.setItem('cdo-seen', '1'); } catch {}
  if (!hero || !branchDrop || !drop || !veil) { html.classList.remove('preload'); return; }

  const hr = hero.getBoundingClientRect();
  const hzPct = parseFloat(getComputedStyle(hero).getPropertyValue('--hz')) / 100 || 0.38;
  const landY = hr.bottom - hr.height * hzPct + 4;
  const b = branchDrop.getBoundingClientRect();
  const x = b.left + b.width / 2 - hr.left;

  if (!first) {
    html.classList.remove('preload');
    if (!RM) ripple(x + hr.left, landY); // a quiet ring greets returning visitors too
    return;
  }
  branchDrop.style.transformOrigin = '131px 108px';
  branchDrop.style.transformBox = 'view-box';
  const startY = b.top - hr.top + b.height - 14;
  // 1. the drop swells under the olive (350 ms, "drip" ease)
  const swell = branchDrop.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 350, easing: CSS_EASE.drip, fill: 'forwards' });
  swell.finished.then(() => {
    // 2. it lets go and falls (450 ms), stretching as it speeds up
    branchDrop.getAnimations().forEach((a) => a.cancel());
    branchDrop.style.transform = 'scale(0)';
    drop.style.opacity = '1';
    const fall = drop.animate([
      { transform: `translate(${x - 6}px, ${startY}px) scale(1, 1)` },
      { transform: `translate(${x - 6}px, ${landY - hr.top - 16}px) scale(.8, 1.5)` },
    ], { duration: 450, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
    return fall.finished;
  }).then(() => {
    // 3. it lands: a ring in the oil, and the night opens from that point (700 ms)
    ripple(x + hr.left, landY);
    drop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    if (LIGHT) {
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: CSS_EASE.pour, fill: 'forwards' })
        .finished.then(() => { veil.style.display = 'none'; html.classList.remove('preload'); });
    }
    const vx = x, vy = landY - hr.top;
    const diag = Math.hypot(Math.max(vx, hr.width - vx), Math.max(vy, hr.height - vy)) + 4;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      const r = pourEase(k) * diag;
      const m = `radial-gradient(circle at ${vx}px ${vy}px, transparent ${r}px, #000 ${r + 1.5}px)`;
      veil.style.webkitMaskImage = m; veil.style.maskImage = m;
      if (k < 1) requestAnimationFrame(step);
      else { veil.style.display = 'none'; html.classList.remove('preload'); }
    };
    if (!LIGHT) requestAnimationFrame(step);
    // 4. a new drop forms on the olive; a light sweeps the name
    setTimeout(() => {
      branchDrop.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 600, easing: CSS_EASE.drip, fill: 'forwards' });
      goldSweep(mark);
    }, 200);
  });
}
if (hero) {
  const first = document.documentElement.classList.contains('preload');
  (document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(() => heroEntrance(first)));
}

// ——— Scroll progress: a drop sliding down a stem of oil ———
const oil = $('[data-progress-oil]');
const pdrop = $('[data-progress-drop]');
const progress = $('[data-progress]');
if (oil && pdrop && progress && matchMedia('(min-width: 761px)').matches) {
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    oil.style.transform = `scaleY(${p})`;
    pdrop.style.transform = `translateY(${p * progress.clientHeight - 8}px)`;
  };
  update();
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
}

// ——— Shelf filters (Flip animation is added by enhance.ts) ———
const chips = $('[data-chips]');
if (chips) {
  const buttons = $$<HTMLButtonElement>('button', chips);
  const line = $('[data-chip-line]', chips)!;
  const items = $$('[data-item]');
  const count = $('[data-count]');
  const place = (b: HTMLElement) => {
    line.style.width = `${b.offsetWidth}px`;
    line.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop + b.offsetHeight - line.offsetTop - 8}px)`;
  };
  const active = () => buttons.find((b) => b.getAttribute('aria-pressed') === 'true')!;
  requestAnimationFrame(() => place(active()));
  addEventListener('resize', () => place(active()));
  buttons.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter!;
    const flip = (window as any).__cdoFlip as undefined | ((items: HTMLElement[], change: () => void) => void);
    const change = () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      let shown = 0;
      items.forEach((it) => { const on = f === 'all' || it.dataset.range === f; it.hidden = !on; if (on) shown++; });
      if (count) count.textContent = `${shown} ${count.dataset.label}`;
    };
    place(b);
    flip && !RM ? flip(items, change) : change();
    document.dispatchEvent(new Event('cdo:layout'));
  }));
}

// ——— Contact form ———
const form = $<HTMLFormElement>('[data-form]');
if (form) {
  const status = $('[data-status]', form)!;
  const btn = $<HTMLButtonElement>('[data-submit]', form)!;
  const ok = $('[data-ok]', form)!;
  const fields = $$<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]', form);
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const check = (f: HTMLInputElement | HTMLTextAreaElement) => {
    const v = f.value.trim();
    const bad = f.type === 'email' ? !emailRe.test(v) : f.tagName === 'TEXTAREA' ? v.length < 10 : v.length < 1;
    f.setAttribute('aria-invalid', String(bad));
    $(`#${f.getAttribute('aria-describedby')}`)!.textContent = bad ? f.dataset.err! : '';
    return !bad;
  };
  fields.forEach((f) => f.addEventListener('blur', () => f.value && check(f)));
  fields.forEach((f) => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = ''; status.classList.remove('is-error');
    const results = fields.map(check);
    if (results.includes(false)) { fields[results.indexOf(false)].focus(); return; }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { status.textContent = form.dataset.errConfig!; status.classList.add('is-error'); return; }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = form.dataset.sending!;
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      $$('.field, .types, .row, .submit-row', form).forEach((el) => (el.hidden = true));
      ok.hidden = false; ok.focus();
      if (!RM) ok.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: CSS_EASE.drip });
    } catch {
      status.textContent = form.dataset.errSend!; status.classList.add('is-error');
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
}

// ——— Can this device afford the live 3D? ———
// Cheap test only: creating a WebGL context just to probe costs a long task. A real failure
// is handled where the 3D is mounted (three-stage falls back to the photo).
export function can3D() {
  if (RM || !('WebGLRenderingContext' in window)) return false;
  const small = Math.min(screen.width, screen.height) < 820;
  if ((navigator.hardwareConcurrency || 8) <= 4 && small) return false;
  if ((navigator as any).deviceMemory && (navigator as any).deviceMemory < 4) return false;
  return true;
}

// ——— Product page: "Tourner le produit" ———
const viewer = $('[data-viewer]');
const vToggle = $<HTMLButtonElement>('[data-viewer-toggle]');
if (viewer && vToggle && can3D()) {
  vToggle.hidden = false;
  let api: null | { destroy(): void } = null;
  let on = false;
  const photo = $('[data-pp-photo]')!;
  const hint = $('[data-viewer-hint]')!;
  vToggle.setAttribute('aria-pressed', 'false');
  vToggle.addEventListener('click', async () => {
    on = !on;
    vToggle.textContent = on ? vToggle.dataset.lOff! : vToggle.dataset.lOn!;
    vToggle.setAttribute('aria-pressed', String(on));
    viewer.hidden = !on; hint.hidden = !on;
    photo.animate([{ opacity: on ? 1 : 0 }, { opacity: on ? 0 : 1 }], { duration: 250, fill: 'forwards' });
    if (on && !api) {
      try {
        const mod = await import('./three-stage');
        api = await mod.mountViewer(viewer, viewer.dataset.slug!);
      } catch {
        // No usable WebGL after all: back to the photo, and drop the button.
        on = false; viewer.hidden = true; hint.hidden = true; vToggle.hidden = true;
        photo.getAnimations().forEach((a) => a.cancel());
      }
    }
  });
}

// ——— Motion layer: loaded when the browser is idle after the page has loaded ———
let enhancing: Promise<void> | null = null;
const loadEnhance = () => (enhancing ||= import('./enhance').then((m) => m.enhance({ closeMenu, goldSweep, can3D })));
const whenIdle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 600));
if (document.readyState === 'complete') whenIdle(loadEnhance);
else addEventListener('load', () => whenIdle(loadEnhance), { once: true });
// Start earlier if the visitor scrolls before then (the pinned story needs it).
addEventListener('scroll', function once() { removeEventListener('scroll', once); whenIdle(loadEnhance); }, { passive: true });
