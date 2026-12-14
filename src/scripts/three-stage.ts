// Real-time 3D containers, built in code (no model files):
// lathe-turned glass, liquid with a wobble, floating particles, gold caps, canvas-drawn labels.
// One renderer per page, paused off-screen, dpr capped. Loaded lazily (code-split).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { products, type Product, type Container } from '../data/products';

const isTouch = matchMedia('(pointer: coarse)').matches;
const DPR = Math.min(devicePixelRatio || 1, isTouch ? 1.25 : 1.75);

// ——— Profiles (radius, height) traced from the photos, height unit = 1 ———
const P = (pts: [number, number][]) => pts.map(([r, y]) => new THREE.Vector2(r, y));
const PROFILES: Record<Exclude<Container, 'square-jar'>, { glass: THREE.Vector2[]; liquidTop: number; cap: { r: number; h: number; y: number; color: 'gold' | 'black' }; label: { r: number; y: number; h: number; arc: number } }> = {
  // tall vinaigrette bottle: wide base, long taper into the neck, tall gold screw cap
  vinaigrette: {
    glass: P([[0, 0], [0.3, 0], [0.33, 0.03], [0.34, 0.12], [0.33, 0.5], [0.3, 0.8], [0.25, 1.02], [0.19, 1.2], [0.16, 1.32], [0.16, 1.45], [0.0, 1.45]]),
    liquidTop: 1.26, cap: { r: 0.175, h: 0.36, y: 1.45, color: 'gold' }, label: { r: 0.345, y: 0.18, h: 0.56, arc: 2.1 },
  },
  'round-jar': {
    glass: P([[0, 0], [0.5, 0], [0.54, 0.05], [0.55, 0.2], [0.55, 1.05], [0.52, 1.15], [0.46, 1.2], [0.46, 1.28], [0, 1.28]]),
    liquidTop: 1.12, cap: { r: 0.5, h: 0.16, y: 1.26, color: 'gold' }, label: { r: 0.556, y: 0.25, h: 0.66, arc: 2.6 },
  },
  'juice-soft': {
    glass: P([[0, 0], [0.38, 0], [0.42, 0.05], [0.42, 0.95], [0.38, 1.12], [0.26, 1.3], [0.2, 1.4], [0.2, 1.5], [0, 1.5]]),
    liquidTop: 1.3, cap: { r: 0.215, h: 0.16, y: 1.48, color: 'black' }, label: { r: 0.425, y: 0.3, h: 0.42, arc: 2.6 },
  },
  'juice-waaw': {
    glass: P([[0, 0], [0.36, 0], [0.4, 0.05], [0.4, 1.05], [0.36, 1.2], [0.22, 1.36], [0.16, 1.48], [0.16, 1.62], [0, 1.62]]),
    liquidTop: 1.42, cap: { r: 0.175, h: 0.3, y: 1.6, color: 'gold' }, label: { r: 0.405, y: 0.2, h: 0.62, arc: 2.2 },
  },
};

// ——— Label textures, drawn in the brand's style (stand-ins for the print files) ———
async function fonts() {
  try {
    await Promise.all([
      document.fonts.load('64px Marcellus'),
      document.fonts.load('italic 64px "Cormorant Garamond"'),
      document.fonts.load('500 32px Jost'),
    ]);
  } catch {}
}
function frame(ctx: CanvasRenderingContext2D, w: number, h: number, inset: number, c: number, color: string, lw: number) {
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(inset + c, inset); ctx.lineTo(w - inset - c, inset); ctx.lineTo(w - inset, inset + c);
  ctx.lineTo(w - inset, h - inset - c); ctx.lineTo(w - inset - c, h - inset); ctx.lineTo(inset + c, h - inset);
  ctx.lineTo(inset, h - inset - c); ctx.lineTo(inset, inset + c); ctx.closePath(); ctx.stroke();
}
function fitText(ctx: CanvasRenderingContext2D, text: string, font: (s: number) => string, size: number, maxW: number) {
  let s = size; ctx.font = font(s);
  while (ctx.measureText(text).width > maxW && s > 12) { s -= 2; ctx.font = font(s); }
  return s;
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(' '); const lines: string[] = []; let cur = '';
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function labelTexture(p: Product, lang: 'fr' | 'en', aspect: number): THREE.CanvasTexture {
  const W = 1024, H = Math.round(W / aspect);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!;
  const green = p.label === 'green';
  const paper = green ? '#1d4a32' : '#f3ecda';
  const gold = '#c9a24b';
  const ink = green ? '#e6cf8a' : '#1d4a32';
  ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
  // paper grain
  for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(${green ? '255,255,255' : '120,100,60'},${Math.random() * 0.04})`; ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const pad = W * 0.12; // label wraps around: keep content centred on the visible front
  const cw = W - pad * 2;
  frame(ctx, W, H, 18, 28, gold, 4); frame(ctx, W, H, 34, 22, gold, 1.5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let y = H * 0.2;
  const waaw = p.container === 'juice-waaw';
  if (waaw) {
    ctx.fillStyle = gold; const s = fitText(ctx, 'WAAW', (s) => `${s}px Marcellus`, H * 0.16, cw); ctx.fillText('WAAW', W / 2, y + s * 0.3); y += s * 0.75;
    ctx.font = `${H * 0.05}px Jost`; ctx.fillText('PREMIUM  LUXE', W / 2, y); y += H * 0.15;
    ctx.font = `italic ${H * 0.11}px "Cormorant Garamond"`; ctx.fillText("Caprice d'Oléa", W / 2, y); y += H * 0.12;
  } else if (p.range === 'vinaigrettes' || p.container === 'juice-soft') {
    ctx.fillStyle = green ? gold : '#a8842f';
    const s = fitText(ctx, "Caprice d'Oléa", (s) => `italic ${s}px "Cormorant Garamond"`, H * 0.14, cw); ctx.fillText("Caprice d'Oléa", W / 2, y + s * 0.4); y += s * 0.9;
    ctx.fillRect(W / 2 - 60, y - s * 0.25, 120, 2); y += H * 0.06;
  } else {
    ctx.fillStyle = green ? gold : '#a8842f';
    ctx.letterSpacing = '6px';
    const s = fitText(ctx, 'CAPRICE D’OLÉA', (s) => `${s}px Marcellus`, H * 0.11, cw); ctx.fillText('CAPRICE D’OLÉA', W / 2, y + s * 0.35); y += s * 0.85;
    ctx.letterSpacing = '0px';
    ctx.fillRect(pad + cw * 0.15, y - s * 0.2, cw * 0.7, 2); y += H * 0.04;
  }
  // line
  ctx.fillStyle = ink;
  ctx.font = `${Math.round(H * 0.055)}px Jost`;
  const line = waaw ? '' : p.line[lang];
  if (line) { for (const l of wrap(ctx, line, cw)) { ctx.fillText(l, W / 2, y + H * 0.04); y += H * 0.07; } }
  y += H * 0.05;
  // name
  ctx.fillStyle = ink;
  const name = waaw ? (lang === 'fr' ? 'JUS ORANGE · PISTACHE' : 'ORANGE · PISTACHIO JUICE') : p.name[lang];
  const ns = fitText(ctx, name, (s) => `${s}px Marcellus`, H * (waaw ? 0.07 : 0.12), cw);
  const nl = ns <= H * 0.06 && !waaw ? wrap(ctx, name, cw) : [name];
  for (const l of nl) { ctx.fillText(l, W / 2, y + ns * 0.4); y += ns * 1.05; }
  // format
  if (p.format) { ctx.fillStyle = green ? gold : '#7a5c18'; ctx.font = `${Math.round(H * 0.06)}px Marcellus`; ctx.fillText(p.format, W / 2, H * 0.88); }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ——— Materials ———
function glassMat(env: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    // Thin glass: reflections from the environment, mostly see-through. (Full transmission
    // renders milky over a transparent canvas and costs an extra pass.)
    color: 0xffffff, metalness: 0, roughness: 0.04, ior: 1.5, opacity: 0.09, transparent: true, depthWrite: false,
    envMap: env, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1, side: THREE.DoubleSide,
  });
}
function goldMat(env: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({ color: '#b98b2e', metalness: 1, roughness: 0.28, envMap: env, envMapIntensity: 1.0, anisotropy: 0.6, anisotropyRotation: Math.PI / 2 });
}

/** Liquid with a wobble: vertices sway with the container's angular velocity, more near the top. */
function liquidMat(color: string, env: THREE.Texture) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0, envMap: env, envMapIntensity: 0.45, clearcoat: 0.6, sheen: 0.3, sheenColor: new THREE.Color(color) });
  const u = { uWobble: { value: 0 }, uTime: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWobble = u.uWobble; sh.uniforms.uTime = u.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWobble; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float k = smoothstep(0.2, 1.4, position.y);
        transformed.x += sin(uTime * 7.0 + position.y * 3.0) * uWobble * 0.05 * k;
        transformed.y += sin(uTime * 6.0 + position.x * 9.0) * uWobble * 0.04 * k;`);
  };
  (m as any).userData.u = u;
  return m;
}

interface Built { group: THREE.Group; liquid: THREE.MeshPhysicalMaterial; particles: THREE.InstancedMesh; dispose(): void }

function buildProduct(p: Product, env: THREE.Texture, lang: 'fr' | 'en'): Built {
  const g = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const glass = glassMat(env); const gold = goldMat(env);
  const liquid = liquidMat(p.liquid, env);
  disposables.push(glass, gold, liquid);
  let height = 1.3, radius = 0.5;
  if (p.container === 'square-jar') {
    const w = 1.0, h = 1.12;
    const body = new RoundedBoxGeometry(w, h, w, 6, 0.1);
    body.translate(0, h / 2, 0);
    const neck = new THREE.CylinderGeometry(0.43, 0.43, 0.1, 64, 1, true); neck.translate(0, h + 0.05, 0);
    const lid = new THREE.CylinderGeometry(0.47, 0.47, 0.16, 64); lid.translate(0, h + 0.15, 0);
    const lidRim = new THREE.TorusGeometry(0.47, 0.012, 8, 64); lidRim.rotateX(Math.PI / 2); lidRim.translate(0, h + 0.075, 0);
    const liq = new RoundedBoxGeometry(w - 0.06, h * 0.86, w - 0.06, 4, 0.07); liq.translate(0, (h * 0.86) / 2 + 0.03, 0);
    g.add(new THREE.Mesh(body, glass), new THREE.Mesh(neck, glass), new THREE.Mesh(lid, gold), new THREE.Mesh(lidRim, gold), new THREE.Mesh(liq, liquid));
    const lw = 0.78, lh = 0.66;
    const lab = new THREE.PlaneGeometry(lw, lh); lab.translate(0, 0.52, w / 2 + 0.004);
    const tex = labelTexture(p, lang, lw / lh);
    const lm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, metalness: p.label === 'green' ? 0.1 : 0 });
    g.add(new THREE.Mesh(lab, lm));
    disposables.push(body, neck, lid, lidRim, liq, lab, tex, lm);
    height = h + 0.23; radius = 0.55;
  } else {
    const pr = PROFILES[p.container];
    const body = new THREE.LatheGeometry(pr.glass, 96);
    const scale = 0.94;
    const inner = pr.glass.filter((v) => v.y <= pr.liquidTop).map((v) => new THREE.Vector2(v.x * scale, Math.max(0.02, v.y)));
    inner.push(new THREE.Vector2(0, pr.liquidTop));
    const liq = new THREE.LatheGeometry(inner, 64);
    const cap = new THREE.CylinderGeometry(pr.cap.r, pr.cap.r, pr.cap.h, 64); cap.translate(0, pr.cap.y + pr.cap.h / 2, 0);
    const capMat = pr.cap.color === 'gold' ? gold : new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.45 });
    const L = pr.label;
    // theta 0 faces +z (the camera): centre the label's arc on it
    const lab = new THREE.CylinderGeometry(L.r, L.r, L.h, 64, 1, true, -L.arc / 2, L.arc);
    lab.translate(0, L.y + L.h / 2, 0);
    const tex = labelTexture(p, lang, (L.r * L.arc) / L.h);
    const lm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.FrontSide });
    g.add(new THREE.Mesh(body, glass), new THREE.Mesh(liq, liquid), new THREE.Mesh(cap, capMat), new THREE.Mesh(lab, lm));
    disposables.push(body, liq, cap, lab, tex, lm, capMat);
    height = pr.cap.y + pr.cap.h; radius = pr.glass.reduce((m, v) => Math.max(m, v.x), 0);
  }
  // visible pieces in the liquid (seeds, zest, flakes)
  const n = 70;
  const pg = new THREE.IcosahedronGeometry(0.022, 0);
  const pcol = new THREE.Color(p.liquid).offsetHSL(0, 0.05, -0.18);
  const pm = new THREE.MeshStandardMaterial({ color: pcol, roughness: 0.5 });
  const particles = new THREE.InstancedMesh(pg, pm, n);
  const d = new THREE.Object3D();
  const seeds: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * radius * 0.7;
    const y = 0.08 + Math.random() * height * 0.62;
    d.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    d.scale.setScalar(0.6 + Math.random() * 1.4);
    d.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    d.updateMatrix(); particles.setMatrixAt(i, d.matrix); seeds.push(Math.random() * 100);
  }
  particles.userData.seeds = seeds;
  g.add(particles);
  disposables.push(pg, pm);
  // centre on the origin
  g.children.forEach((c) => (c.position.y -= height / 2));
  g.userData.height = height;
  return { group: g, liquid, particles, dispose: () => disposables.forEach((x) => x.dispose()) };
}

function makeRenderer(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the label and liquid colours true
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  scene.environment = env;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0.25, 5.2);
  cam.lookAt(0, 0, 0);
  const key = new THREE.DirectionalLight('#fff3d6', 2.2); key.position.set(2.5, 3, 3);
  const rim = new THREE.DirectionalLight('#d9b33a', 2.5); rim.position.set(-3, 1.5, -2.5);
  scene.add(key, rim, new THREE.AmbientLight('#ffffff', 0.25));
  // contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d')!; const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.7), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(host);
  return { renderer, scene, cam, env, shadow, pmrem, ro };
}

const langOf = (): 'fr' | 'en' => (document.documentElement.lang === 'en' ? 'en' : 'fr');

// ——— Collection story ———
export async function mountStory(host: HTMLElement, slugs: string[]) {
  await fonts();
  const { renderer, scene, cam, env, shadow, ro } = makeRenderer(host);
  const lang = langOf();
  const list = slugs.map((s) => products.find((p) => p.slug === s)!);
  const cache = new Map<number, Built>();
  const get = (i: number) => { if (!cache.has(i)) cache.set(i, buildProduct(list[i], env, lang)); return cache.get(i)!; };
  const holder = new THREE.Group(); scene.add(holder);
  let active: Built | null = null;
  let leaving: { b: Built; t: number; dir: number } | null = null;
  let enterT = 1, enterDir = 1;
  let progress = 0, spin = 0, spinV = 0, lastSpin = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => { pointer.tx = (e.clientX / innerWidth - 0.5) * 2; pointer.ty = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', onMove, { passive: true });
  let visible = true; let raf = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }); io.observe(host);
  const clock = new THREE.Clock();
  const fit = (b: Built) => { const h = b.group.userData.height; const s = 1.45 / Math.max(h, 1.2); b.group.scale.setScalar(s); b.group.position.y = -0.12; shadow.position.y = -h * s / 2 - 0.01; shadow.scale.setScalar(s); };

  function loop() {
    raf = 0;
    if (!visible) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
    const target = progress * Math.PI * 2 * list.length * 0.35;
    spin += (target - spin) * 0.08;
    spinV = (spin - lastSpin) / Math.max(dt, 0.001); lastSpin = spin;
    if (active) {
      enterT = Math.min(1, enterT + dt / 1.0);
      const e = 1 - Math.pow(1 - enterT, 3);
      active.group.position.x = (1 - e) * 1.6 * enterDir;
      active.group.rotation.y = Math.sin(spin) * 0.5 + pointer.x * 0.35 + (1 - e) * 1.2 * enterDir;
      active.group.rotation.x = pointer.y * 0.08;
      active.group.rotation.z = Math.sin(t * 0.6) * 0.015;
      const u = (active.liquid as any).userData.u; u.uTime.value = t; u.uWobble.value += (Math.min(Math.abs(spinV) * 0.6 + (1 - e) * 1.2, 1.5) - u.uWobble.value) * 0.08;
      // drifting pieces
      const seeds = active.particles.userData.seeds as number[];
      const m = new THREE.Matrix4(); const pos = new THREE.Vector3(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3();
      for (let i = 0; i < seeds.length; i += 3) { active.particles.getMatrixAt(i, m); m.decompose(pos, q, sc); pos.y += Math.sin(t * 0.7 + seeds[i]) * 0.0006; m.compose(pos, q, sc); active.particles.setMatrixAt(i, m); }
      active.particles.instanceMatrix.needsUpdate = true;
    }
    if (leaving) {
      leaving.t += dt / 0.5;
      leaving.b.group.position.x = -leaving.dir * 1.8 * leaving.t * leaving.t;
      leaving.b.group.rotation.y -= leaving.dir * dt * 2;
      if (leaving.t >= 1) { holder.remove(leaving.b.group); leaving = null; }
    }
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(loop);

  return {
    setProduct(i: number, dir: number) {
      const b = get(i);
      if (b === active) return;
      if (leaving) { holder.remove(leaving.b.group); leaving = null; }
      if (active) leaving = { b: active, t: 0, dir };
      active = b; fit(b); enterT = 0; enterDir = dir; holder.add(b.group);
      // pre-build neighbours while idle
      requestIdleCallback?.(() => { if (i + 1 < list.length) get(i + 1); });
    },
    setProgress(p: number) { progress = p; },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', onMove);
      cache.forEach((b) => b.dispose()); renderer.dispose(); renderer.domElement.remove();
    },
  };
}

// ——— Product page viewer: drag to rotate, with inertia ———
export async function mountViewer(host: HTMLElement, slug: string) {
  await fonts();
  const { renderer, scene, cam, env, shadow, ro } = makeRenderer(host);
  const p = products.find((x) => x.slug === slug)!;
  const b = buildProduct(p, env, langOf());
  const h = b.group.userData.height; const s = 1.7 / Math.max(h, 1.2);
  b.group.scale.setScalar(s); shadow.position.y = -h * s / 2 - 0.01; shadow.scale.setScalar(s);
  scene.add(b.group);
  let rotY = -0.4, vel = 0.6, rotX = 0, dragging = false, lastX = 0, lastY = 0;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    vel = dx * 0.012; rotY += vel; rotX = Math.max(-0.35, Math.min(0.35, rotX + dy * 0.004));
  });
  const up = () => { dragging = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // keyboard: the host gets focus via the toggle button; arrows turn the product
  host.tabIndex = 0;
  host.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') vel = -0.08; if (e.key === 'ArrowRight') vel = 0.08; });
  const clock = new THREE.Clock();
  let raf = 0, visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }); io.observe(host);
  function loop() {
    raf = 0; if (!visible || host.hidden) { if (host.hidden) setTimeout(() => (raf ||= requestAnimationFrame(loop)), 300); return; }
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (!dragging) { rotY += vel * dt * 60; vel *= 0.95; if (Math.abs(vel) < 0.002) vel = 0.002; rotX *= 0.95; }
    b.group.rotation.y = rotY; b.group.rotation.x = rotX;
    const u = (b.liquid as any).userData.u; u.uTime.value = t; u.uWobble.value += (Math.min(Math.abs(vel) * 8, 1.5) - u.uWobble.value) * 0.1;
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(loop);
  return { destroy() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); b.dispose(); renderer.dispose(); el.remove(); } };
}
