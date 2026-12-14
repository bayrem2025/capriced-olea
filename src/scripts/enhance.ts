// Motion layer (GSAP + ScrollTrigger + Lenis), loaded on idle by main.ts.
// The page is complete and usable without it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { ease, dur, reducedMotion } from '../styles/motion';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

interface Deps { closeMenu(): void; goldSweep(el: Element | null): void; can3D(): boolean }

export function enhance({ closeMenu }: Deps) {
  const RM = reducedMotion();
  const fine = matchMedia('(pointer: fine)').matches;

  // ——— Smooth scroll (wheel only; touch keeps native scrolling) ———
  let lenis: Lenis | null = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('cdo:menu', (e) => ((e as CustomEvent).detail ? lenis!.stop() : lenis!.start()));
    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
      if (!a || a.origin !== location.origin || a.pathname !== location.pathname || a.closest('[data-collection] .chapters')) return;
      const target = a.hash && document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      closeMenu();
      lenis!.scrollTo(target, { duration: 1.4 });
      history.pushState(null, '', a.hash);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  // ——— Cursor accent: a small gold drop that stretches with velocity ———
  const cursor = $('[data-cursor]');
  if (cursor && fine && !RM) {
    const svg = cursor.firstElementChild as SVGElement;
    let x = -50, y = -50, cx = -50, cy = -50, seen = false;
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; cx = x; cy = y; document.documentElement.classList.add('has-cursor'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => document.documentElement.classList.remove('has-cursor'));
    document.addEventListener('pointerenter', () => seen && document.documentElement.classList.add('has-cursor'));
    gsap.ticker.add(() => {
      if (!seen) return;
      const dx = x - cx, dy = y - cy;
      cx += dx * 0.22; cy += dy * 0.22;
      const v = Math.min(Math.hypot(dx, dy) / 40, 1.2);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
      cursor.style.transform = `translate(${cx + 12}px, ${cy + 10}px)`;
      svg.style.transform = v > 0.04 ? `rotate(${ang + 180}deg) scale(${1 - v * 0.25}, ${1 + v * 0.9})` : 'none';
    });
  }

  // ——— La Maison: slow parallax ———
  if (!RM) {
    $$('[data-parallax]').forEach((el) => {
      const img = $('img', el);
      if (img) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  // ——— La Collection ———
  const collection = $('[data-collection]');
  if (collection) initCollection(collection, lenis, RM);

  // ——— Shelf: Flip the items when a filter changes ———
  (window as any).__cdoFlip = (items: HTMLElement[], change: () => void) => {
    const state = Flip.getState(items);
    change();
    Flip.from(state, {
      duration: 0.6, ease: ease.pour, absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: ease.drip }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  };
  document.addEventListener('cdo:layout', () => ScrollTrigger.refresh());
  // Sections with content-visibility: auto get their real height when first rendered.
  let rt = 0;
  document.addEventListener('contentvisibilityautostatechange', () => { clearTimeout(rt); rt = window.setTimeout(() => ScrollTrigger.refresh(), 200); }, true);

  // ——— WAAW: one gold sweep across the label when it enters ———
  const sweep = $('[data-sweep]');
  if (sweep && !RM) {
    ScrollTrigger.create({
      trigger: sweep, start: 'top 70%', once: true,
      onEnter: () => gsap.fromTo(sweep, { backgroundPosition: '-160% 0' }, { backgroundPosition: '260% 0', duration: 2.2, ease: ease.pour }),
    });
  }

  // ——— Savoir-faire: the oil line fills from I to III ———
  const fill = $('[data-steps-fill]');
  if (fill && !RM) {
    const vertical = () => matchMedia('(max-width: 760px)').matches;
    gsap.fromTo(fill, { scaleX: () => (vertical() ? 1 : 0), scaleY: () => (vertical() ? 0 : 1) }, {
      scaleX: 1, scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-savoir] .steps', start: 'top 75%', end: 'bottom 55%', scrub: true, invalidateOnRefresh: true },
    });
  }

  ScrollTrigger.refresh();
  // Arriving with #anchor while the pinned story above changes the page length: re-align.
  if (location.hash && lenis) { const t = document.getElementById(location.hash.slice(1)); if (t) lenis.scrollTo(t, { immediate: true }); }
}

function initCollection(section: HTMLElement, lenis: Lenis | null, RM: boolean) {
  const story = $('[data-story]', section)!;
  const stage = $('[data-stage]', section)!;
  const slides = $$('[data-slide]', section);
  const bg = $('[data-stage-bg]', section)!;
  const counter = $('[data-counter]', section);
  const chapters = $$<HTMLAnchorElement>('[data-chapter]', section);
  const list = $('[data-slides]', section)!;
  const n = slides.length;
  let current = -1;
  let st: ScrollTrigger | null = null;

  const setChapter = (range: string) => chapters.forEach((c) => (c.dataset.chapter === range ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')));

  chapters.forEach((c) => c.addEventListener('click', (e) => {
    e.preventDefault();
    const i = parseInt(c.dataset.first!, 10);
    if (st) {
      const y = st.start + (i / n) * (st.end - st.start) + 2;
      lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y });
    } else {
      const s = slides[i];
      list.scrollTo({ left: s.offsetLeft - list.offsetLeft - parseFloat(getComputedStyle(list).paddingLeft), behavior: RM ? 'auto' : 'smooth' });
    }
  }));

  // Carousel mode: keep the chapter index in sync with the snapped slide.
  const io = new IntersectionObserver((entries) => {
    if (st) return;
    entries.forEach((e) => { if (e.isIntersecting) setChapter((e.target as HTMLElement).dataset.range!); });
  }, { root: list, threshold: [0.6] });
  slides.forEach((s) => io.observe(s));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-pinned');
    const splits = slides.map((s) => new SplitText($('.slide-name', s)!, { type: 'lines', mask: 'lines', linesClass: 'line' }));

    const show = (i: number) => {
      if (i === current) return;
      const dir = i > current ? 1 : -1;
      const prev = slides[current];
      const next = slides[i];
      current = i;
      if (prev) {
        gsap.to($$('.slide-text > *', prev), { autoAlpha: 0, y: -16 * dir, duration: dur.ui, ease: ease.pour, overwrite: true });
        gsap.to($('[data-obj]', prev), { autoAlpha: 0, rotateY: -25 * dir, x: -40 * dir, duration: 0.5, ease: ease.pour, overwrite: true });
        gsap.to($$('.float', prev), { autoAlpha: 0, duration: 0.3, overwrite: true });
        gsap.delayedCall(0.3, () => prev !== slides[current] && prev.classList.remove('is-active'));
      }
      next.classList.add('is-active');
      const tl = gsap.timeline();
      tl.fromTo($$('.slide-text > *:not(.slide-name)', next), { autoAlpha: 0, y: 14 * dir }, { autoAlpha: 1, y: 0, duration: dur.reveal, stagger: 0.05, ease: ease.pour, overwrite: true }, 0.1);
      gsap.set($('.slide-name', next), { autoAlpha: 1, y: 0 });
      tl.fromTo(splits[i].lines, { yPercent: 105 }, { yPercent: 0, duration: dur.reveal, stagger: 0.06, ease: ease.pour, overwrite: true }, 0.05);
      tl.fromTo($('[data-obj]', next), { autoAlpha: 0, rotateY: 30 * dir, x: 60 * dir, transformPerspective: 900 }, { autoAlpha: 1, rotateY: 0, x: 0, duration: dur.scene, ease: ease.pour, overwrite: true }, 0);
      tl.fromTo($$('.float', next), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.07, ease: ease.drip, overwrite: true }, 0.15);
      bg.style.setProperty('--tint', next.dataset.tint!);
      if (counter) counter.textContent = String(i + 1);
      setChapter(next.dataset.range!);
    };

    slides.forEach((s) => s.classList.remove('is-active'));
    current = -1;
    show(0);
    const depth = new Map<Element, number>();
    $$('.float', section).forEach((el) => depth.set(el, parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 1));

    // Photo swing: scroll angle + pointer tilt, eased every frame while the story is on screen.
    // Only the wrappers move; the photo itself is never redrawn.
    const turn = { a: 0, ta: 0, px: 0, py: 0, tpx: 0, tpy: 0 };
    const onPtr = (e: PointerEvent) => { turn.tpx = (e.clientX / innerWidth) * 2 - 1; turn.tpy = (e.clientY / innerHeight) * 2 - 1; };
    addEventListener('pointermove', onPtr, { passive: true });
    const tick = () => {
      turn.a += (turn.ta - turn.a) * 0.1;
      turn.px += (turn.tpx - turn.px) * 0.06; turn.py += (turn.tpy - turn.py) * 0.06;
      const slide = slides[current]; if (!slide) return;
      const ry = turn.a + turn.px * 6, rx = -turn.py * 3;
      const el = $('[data-turn]', slide); if (el) el.style.transform = `perspective(1100px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      slide.style.setProperty('--ry', ry.toFixed(2));
    };
    st = ScrollTrigger.create({
      trigger: story, start: 'top top', end: () => `+=${n * innerHeight * 0.7}`,
      pin: stage, scrub: true, anticipatePin: 1,
      onUpdate: (self) => {
        const f = self.progress * n;
        const i = Math.min(n - 1, Math.floor(f));
        show(i);
        const local = f - i;
        turn.ta = (0.5 - local) * 14; // the product turns ~±7° as you scroll through it
        // parallax: each ingredient layer drifts by its depth through the slide
        $$('.float', slides[i]).forEach((el) => gsap.set(el, { y: (0.5 - local) * 120 * (depth.get(el) || 1) }));
      },
    });

    const live = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
    });

    return () => {
      st = null;
      live.kill(); gsap.ticker.remove(tick); removeEventListener('pointermove', onPtr);
      section.classList.remove('is-pinned');
      splits.forEach((s) => s.revert());
      slides.forEach((s) => { s.classList.remove('is-active'); s.style.removeProperty('--ry'); });
      gsap.set($$('.slide *', section), { clearProps: 'all' });
      current = -1;
    };
  });
}
