// Hero: a pool of golden olive oil seen at a low angle, in raw WebGL (no library, ~4 kB).
// - Slow viscous flow (domain-warped noise), refraction-like shading, a sun glint.
// - `ripple(x, y)` sends a ring from a screen point (the signature drop).
// - Pointer movement disturbs the surface gently.
// - 30 fps on touch devices, paused off-screen or when the user presses pause.
// - Reduced motion: one still frame. No WebGL: the CSS gradient poster stays.

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uHz;
uniform vec2 uMouse;
uniform float uMouseAmt;
uniform vec3 uDrop;   // screen uv of landing, start time (-1 = none)

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++){ v += a*noise(p); p = m*p; a *= .5; }
  return v;
}
// screen uv -> point on the liquid plane
vec2 plane(vec2 uv){
  float d = max(uHz - uv.y, .0015);
  float z = .32 / d;
  float aspect = uRes.x / uRes.y;
  return vec2((uv.x - .5) * aspect * z * .9, z);
}
float ring(vec2 p, vec2 c, float age, float amp){
  if (age < 0.) return 0.;
  float r = length((p - c) * vec2(1., .55));
  float front = age * 1.15;
  float w = sin((r - front) * 26.) * exp(-age * 1.1) * exp(-abs(r - front) * 5.) * amp;
  return w * step(r, front + .25);
}
float h(vec2 p){
  float t = uTime;
  vec2 q = vec2(fbm(p*.55 + vec2(0., t*.045)), fbm(p*.55 + vec2(5.2, -t*.035)));
  float v = fbm(p*.9 + q*1.8 + vec2(t*.02, -t*.03));
  v += ring(p, plane(uDrop.xy), uTime - uDrop.z, .22);
  float md = length((p - plane(uMouse)) * vec2(1., .6));
  v += sin(md*18. - t*3.) * exp(-md*3.) * .05 * uMouseAmt;
  return v;
}
void main(){
  vec2 uv = vUv;
  vec3 noir = vec3(.071, .110, .082);
  vec3 deep = vec3(.20, .135, .03);
  vec3 body = vec3(.62, .45, .09);
  vec3 lite = vec3(.95, .80, .40);
  vec3 col;
  if (uv.y > uHz){
    // the dark room above, with the warm glow the oil throws back
    float g = exp(-(uv.y - uHz) * 9.);
    col = noir + vec3(.42, .30, .08) * g * .55;
  } else {
    vec2 p = plane(uv);
    float c0 = h(p);
    // one evaluation per pixel: the slope comes from screen-space derivatives
    float near = clamp((uHz - uv.y) / uHz, 0., 1.);
    // derivatives alias where the plane is compressed: calm the slope toward the horizon
    vec2 g = vec2(dFdx(c0), dFdy(c0)) * uRes.y * .045 * smoothstep(.04, .45, near);
    vec3 n = normalize(vec3(-g.x, 1., g.y));
    vec3 v = normalize(vec3(0., .55, -1.));
    vec3 l = normalize(vec3(.25, .9, .55));
    float diff = clamp(dot(n, l), 0., 1.);
    vec3 hv = normalize(l + vec3(0., .2, 1.));
    float spec = pow(clamp(dot(n, hv), 0., 1.), 70.);
    float fres = pow(1. - clamp(n.y, 0., 1.), 2.);
    float depthFade = clamp((uHz - uv.y) / uHz, 0., 1.);
    // looking down into the oil near the bottom, a reflection of the glow near the horizon
    vec3 base = mix(lite * .85, mix(body, deep, .35), smoothstep(0., .9, depthFade));
    col = base * (.55 + .6 * diff) + lite * spec * 1.3 + lite * fres * .5;
    // inner light: thicker oil glows where the surface swells
    col += body * smoothstep(.45, .8, c0) * .25;
    // fade detail into a soft glow at the horizon
    float fog = exp(-depthFade * 9.);
    col = mix(col, mix(lite, body, .3) * .9, fog);
  }
  // vignette
  vec2 vq = uv - .5;
  col *= 1. - dot(vq, vq) * .55;
  gl_FragColor = vec4(col, 1.);
}`;

export interface HeroLiquid {
  ripple(x: number, y: number): void;
  setPaused(p: boolean): void;
  readonly paused: boolean;
}

export function initHero(canvas: HTMLCanvasElement, opts: { still?: boolean } = {}): HeroLiquid | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  // Software renderers (SwiftShader, llvmpipe) would run the shader on the CPU: keep the poster.
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) + String(gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return null;
  if (!gl.getExtension('OES_standard_derivatives')) return null;
  // Compile without blocking the main thread: KHR_parallel_shader_compile lets us poll.
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  let ready = false;
  let U: (n: string) => WebGLUniformLocation | null = () => null;
  let uRes: any, uTime: any, uHz: any, uMouse: any, uMouseAmt: any, uDrop: any;
  const finish = () => {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
      canvas.remove();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = (n: string) => gl.getUniformLocation(prog, n);
    uRes = U('uRes'); uTime = U('uTime'); uHz = U('uHz'); uMouse = U('uMouse'); uMouseAmt = U('uMouseAmt'); uDrop = U('uDrop');
    ready = true;
    canvas.classList.add('is-ready');
    draw(opts.still ? 6 : now());
    start();
  };
  const poll = () => (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR) ? requestAnimationFrame(poll) : finish());
  const touch = matchMedia('(pointer: coarse)').matches;
  const scale = touch ? 0.45 : 0.6; // soft liquid: render below native resolution
  const minFrame = touch ? 1000 / 30 : 0;
  let hz = 0.38;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(2, Math.round(r.width * scale));
    canvas.height = Math.max(2, Math.round(r.height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    hz = parseFloat(getComputedStyle(canvas.closest('.hero')!).getPropertyValue('--hz')) / 100 || 0.38;
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  const mouse = { x: 0.5, y: 0.2, tx: 0.5, ty: 0.2, amt: 0, tamt: 0 };
  const hero = canvas.closest('.hero') as HTMLElement;
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = 1 - (e.clientY - r.top) / r.height;
    mouse.tamt = 1;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.tamt = 0; });

  let drop: [number, number, number] = [0.5, 0.2, -100];
  const t0 = performance.now();
  let tPausedAt = 0, tOffset = 0;
  let paused = false, visible = true, raf = 0, last = 0;
  const now = () => (performance.now() - t0 - tOffset) / 1000;

  const draw = (time: number) => {
    if (!ready) return;
    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
    mouse.amt += (mouse.tamt - mouse.amt) * 0.03;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time + 20);
    gl.uniform1f(uHz, hz);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uMouseAmt, mouse.amt);
    gl.uniform3f(uDrop, drop[0], drop[1], drop[2] + 20);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (ts: number) => {
    raf = requestAnimationFrame(loop);
    if (minFrame && ts - last < minFrame) return;
    last = ts;
    draw(now());
  };
  const start = () => { if (ready && !raf && !paused && visible && !opts.still) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  requestAnimationFrame(poll);

  return {
    ripple(x, y) {
      const r = canvas.getBoundingClientRect();
      drop = [(x - r.left) / r.width, 1 - (y - r.top) / r.height, now()];
      if (opts.still) draw(6);
    },
    setPaused(p) {
      if (p === paused) return;
      paused = p;
      if (p) { tPausedAt = performance.now(); stop(); }
      else { tOffset += performance.now() - tPausedAt; start(); }
    },
    get paused() { return paused; },
  };
}
