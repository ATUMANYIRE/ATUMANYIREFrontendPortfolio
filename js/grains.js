// Particle objects: a still on a green background becomes hundreds of thousands of loose grains.
import { clamp, mulberry32 } from "./util.js";

export const OBJECTS = [
  null,
  { name: "jellyfish", url: "assets/jellyfish.webp", ratio: 1, dir: 1, seed: 7, hazeLeave: false },
  { name: "nautilus", url: "assets/nautilus.webp", ratio: 1.75, dir: 1, seed: 11, hazeLeave: true },
  { name: "coral", url: "assets/coral.webp", ratio: 1.1, dir: -1, seed: 19, hazeLeave: true, trim: 1165 },
];

// brightness -> colour. Dense cores stay deep green, rims turn frosted cream (the originals are navy and white).
const RAMP = [[0, 40, 56, 48], [0.22, 66, 92, 80], [0.45, 104, 140, 126], [0.68, 160, 194, 178], [0.86, 214, 232, 216], [1, 246, 240, 220]];
function ramp(b) {
  let i = 1;
  while (i < RAMP.length - 1 && b > RAMP[i][0]) i++;
  const a = RAMP[i - 1], c = RAMP[i], t = clamp((b - a[0]) / (c[0] - a[0]));
  return [a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t, a[3] + (c[3] - a[3]) * t];
}

// gives the browser a frame back; the timeout keeps building in a background tab
const nextFrame = () => new Promise((r) => { const f = () => { r(); r = () => {}; }; requestAnimationFrame(f); setTimeout(f, 250); });

/**
 * Reads the still through a hidden canvas and returns grain buffers. Work is cut into slices of getBudget() ms
 * per frame (4 ms while the hero plays, 11 ms once it is complete), so the page never stalls.
 */
export async function buildGrains(cfg, base, getBudget) {
  let t0 = performance.now();
  const slice = async () => { if (performance.now() - t0 > getBudget()) { await nextFrame(); t0 = performance.now(); } };

  const blob = await (await fetch(cfg.url)).blob();
  const bmp = await createImageBitmap(blob);
  const W = 2048, H = Math.round((bmp.height * W) / bmp.width);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, W, H);
  bmp.close();

  // pixels in strips of 64 rows; alpha from how far green sits above red and blue
  const px = new Uint8ClampedArray(W * H * 4);
  const alpha = new Uint8Array(W * H);
  const cand = new Uint32Array(W * H);
  let nc = 0;
  for (let y0 = 0; y0 < H; y0 += 64) {
    const rows = Math.min(64, H - y0);
    px.set(ctx.getImageData(0, y0, W, rows).data, y0 * W * 4);
    for (let i = y0 * W, end = (y0 + rows) * W; i < end; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      const a = 1 - clamp((g - Math.max(r, b)) / 235);
      alpha[i] = Math.round(a * 255);
      if (a > 0.22) cand[nc++] = i;
    }
    await slice();
  }
  cv.width = cv.height = 1;

  const count = Math.round(base * cfg.ratio);
  const rng = mulberry32(cfg.seed);
  const pos = new Float32Array(count * 3), seed = new Float32Array(count * 4), col = new Uint8Array(count * 4);
  let n = 0, tries = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const a8 = (x, y) => alpha[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];

  while (n < count && tries < count * 60) {
    if ((++tries & 2047) === 0) await slice();
    const idx = cand[(rng() * nc) | 0];
    const a = alpha[idx] / 255;
    if (rng() > 1.15 * a * a) continue;
    let x = idx % W, y = (idx / W) | 0;
    // the coral's trunk is cut with a ragged edge
    if (cfg.trim && y > cfg.trim + 9 * Math.sin(x * 0.09) + 7 * Math.sin(x * 0.31 + 2) + (rng() - 0.5) * 6) continue;

    // take the green out: divide by alpha, subtract what the green background added
    const r = Math.min(255, px[idx * 4] / a), b = Math.min(255, px[idx * 4 + 2] / a);
    let g = (px[idx * 4 + 1] - (1 - a) * 255) / a;
    g = clamp(Math.min(g, (r + b) / 2 + 6), 0, 255);
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const c = ramp(lum);
    col[n * 4] = c[0] * 0.86 + r * 0.14; col[n * 4 + 1] = c[1] * 0.86 + g * 0.14; col[n * 4 + 2] = c[2] * 0.86 + b * 0.14; col[n * 4 + 3] = 255;

    // grains next to an outline: 16% are loose, thrown 2 to 36 px away; the rest jitter by .8 px
    const edge = a < 0.55 || a8(x + 4, y) < 56 || a8(x - 4, y) < 56 || a8(x, y + 4) < 56 || a8(x, y - 4) < 56;
    let loose = 0;
    if (edge && rng() < 0.16) {
      const d = 2 + 34 * Math.pow(rng(), 2.2), th = rng() * 6.2831853;
      x += Math.cos(th) * d; y += Math.sin(th) * d;
      loose = 0.15 + 0.85 * (d / 36);
    } else { x += (rng() - 0.5) * 1.6; y += (rng() - 0.5) * 1.6; }
    pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = loose;
    seed[n * 4] = rng(); seed[n * 4 + 1] = rng(); seed[n * 4 + 2] = rng(); seed[n * 4 + 3] = rng();
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    n++;
  }

  // centre on the box; the foot is where the object grows from (top of the jellyfish and shell, stem of the coral)
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, bw = x1 - x0, bh = y1 - y0;
  let fs = 0, fc = 0;
  for (let i = 0; i < n; i++) {
    pos[i * 3] -= cx; pos[i * 3 + 1] -= cy;
    const ny = pos[i * 3 + 1] / bh + 0.5;
    if (cfg.dir > 0 ? ny < 0.12 : ny > 0.88) { fs += pos[i * 3] / bw + 0.5; fc++; }
  }
  return { n, pos, seed, col, box: [bw, bh], foot: fc ? fs / fc : 0.5 };
}

export const GRAIN_VS = /* glsl */ `
attribute vec4 aSeed; attribute vec4 aCol;
uniform vec2 uCenter, uBox, uStage;
uniform float uScale, uU, uDpr, uTime, uForm, uLeave, uHazeL, uMode, uDir, uFoot, uTopY, uBand, uMotion;
uniform sampler2D uPush;
varying vec3 vCol; varying float vA, vHaze;
const vec3 HAZE = vec3(.498, .659, .639);

void main(){
  vec2 n = position.xy / uBox + .5;
  vec2 base = uCenter + position.xy * uScale;
  float r0 = aSeed.x, r1 = aSeed.y, r2 = aSeed.z, r3 = aSeed.w;
  float footX = uCenter.x + (uFoot - .5) * uBox.x * uScale;

  // forming: each grain starts when the growing front reaches it, then falls into place
  float ny = uDir > 0. ? n.y : 1. - n.y;
  float key = .78 * ny + .72 * (n.x - uFoot) * (n.x - uFoot) + (r1 - .5) * .2 + .03 * sin(n.x * 9. + n.y * 6.);
  float age = clamp((uForm * 1.46 - key) / .34, 0., 1.);
  float inv = (1. - age) * (1. - age);
  float ang = r2 * 6.2831853;
  vec2 away = vec2(cos(ang), sin(ang)) * (18. + 70. * r0);
  away.y += uDir > 0. ? -46. : 46.;
  vec2 pos = base + inv * (away * uU + vec2((footX - base.x) * .35, 0.));
  float born = smoothstep(0., .12, age);

  // life at rest: every grain circles its place, loose ones more
  float amp = mix(.45, 6., position.z) * uU * uMotion;
  float ph = uTime * (.4 + r1 * .9) + r2 * 40.;
  pos += amp * vec2(cos(ph), sin(ph * 1.13));

  // cursor: a soft magnetic push, a different amount for every grain
  vec4 pt = texture2D(uPush, base / uStage);
  float bend = (r0 - .5) * .8;
  vec2 off = mat2(cos(bend), sin(bend), -sin(bend), cos(bend)) * pt.xy * (.3 + 1.3 * r3);
  pos += off * uU;

  // leaving: sides and tip go first, the rest drains out through the top
  float order = 1. - (2.2 * (n.x - .5) * (n.x - .5) + .45 * n.y) + (r1 - .5) * .36 + .06 * sin(n.x * 11. + n.y * 7.);
  float t = clamp((uLeave * 2. - (order + .2)) / .55, 0., 1.);
  float p3 = t * t * t;
  vec2 gone = vec2(mix(pos.x, uCenter.x, .62), uTopY - 40. * uU);
  pos = mix(pos, gone, vec2(.62, 1.) * p3);
  pos += sin(3.14159265 * t) * vec2((r2 - .5) * 2. * 22., (r0 - .5) * 2. * 15.) * uU;
  float fade = 1. - smoothstep(.82, 1., t);

  // look: grain, or a soft haze that sharpens as it lands (later arrivals) or that forms before it leaves
  float haze = uMode > .5 ? 1. - smoothstep(.15, .9, age) : 0.;
  float hl = smoothstep(0., 1., clamp((uHazeL * 1.7 - n.y) / .35, 0., 1.));
  haze = max(haze, hl);
  float shade = uMode > .5 ? 1. : mix(.42, 1., age);               // first jellyfish: dark, loose grains at the growing edge
  float flick = 1. + .13 * sin(uTime * (1.5 + r3 * 2.) + r0 * 40.) * uMotion;
  float spark = step(.985, r2) * step(.9, sin(uTime * 2. + r1 * 30.)) * uMotion;
  float bandv = uBand >= 0. ? exp(-pow((n.y - uBand) / .045, 2.)) : 0.;
  vec3 c = aCol.rgb * flick * shade * (1. + pt.z * .55);
  c = mix(c, vec3(.96, .95, .86), clamp(spark * .9 + bandv * .75, 0., 1.));
  vCol = mix(c, HAZE, haze);
  vA = mix(.96, .13, haze) * born * fade;
  vHaze = haze;
  gl_PointSize = max(1., (1.2 + 1.3 * r0) * uU * uDpr) * mix(1., 5., haze);
  gl_Position = projectionMatrix * vec4(pos, 0., 1.);
}`;

export const GRAIN_FS = /* glsl */ `
varying vec3 vCol; varying float vA, vHaze;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float hard = 1. - smoothstep(.8, 1., d);
  float soft = exp(-3.2 * d * d) * (1. - smoothstep(.85, 1., d));
  float a = vA * mix(hard, soft, vHaze);
  gl_FragColor = vec4(vCol * a, a);
}`;

export const THREAD_VS = /* glsl */ `
attribute float aS; attribute float aR;
uniform float uHead, uTail, uU, uDpr;
varying float vA;
void main(){
  float on = step(uTail, aS) * step(aS, uHead);
  float k = clamp((aS - uTail) / max(uHead - uTail, .001), 0., 1.);   // the tail is dim, the head bright
  vA = on * (.3 + .7 * k);
  gl_PointSize = max(1., (1.2 + aR * 1.2) * uU * uDpr);
  gl_Position = projectionMatrix * vec4(position, 1.);
}`;
export const THREAD_FS = /* glsl */ `
varying float vA;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float a = vA * (1. - smoothstep(.6, 1., d)) * .85;
  gl_FragColor = vec4(vec3(.82, .9, .8) * a, a);
}`;
