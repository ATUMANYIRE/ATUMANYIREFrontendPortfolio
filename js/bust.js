// The portrait: 66,000 soft dots sampled from a 3D bust, with a leaf sprig and a visor drawn as their own dots.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { clamp, mulberry32, voxelCap } from "./util.js";

export const DOTS = 66000;

/** streams the file so the loader shows real bytes; without a length it assumes about 1.5 MB */
export async function fetchModel(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`model ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(total ? Math.min(0.99, got / total) : Math.min(0.95, got / 1.5e6));
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  return buf.buffer;
}

export const parseModel = (buf) => new Promise((ok, no) => new GLTFLoader().parse(buf, "", ok, no));

const SPARSE = 330000;       // candidates: 5 x the dots
const VOXEL = 0.022;
const R = 0.03;              // radius of the neighbourhood that decides ridge and thin

/** shared by dust and bust so the Gaussian falloff matches */
export function buildBust(gltf) {
  let mesh;
  gltf.scene.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
  if (!mesh) throw new Error("no mesh in model");
  mesh.updateWorldMatrix(true, false);
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const rng = mulberry32(66000);
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).setRandomGenerator(rng).build();

  // 1. candidates
  const P = new Float32Array(SPARSE * 3), N = new Float32Array(SPARSE * 3);
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < SPARSE; i++) {
    sampler.sample(v, n);
    P.set([v.x, v.y, v.z], i * 3);
    N.set([n.x, n.y, n.z], i * 3);
  }

  // 2. the leaf sprig skips the voxel cap: keep the first 60% of its candidates
  const isLeaf = (i) => {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    return x > 0.13 && y > 0.6 && (x - 0.02) ** 2 + (z + 0.06) ** 2 > 0.035;
  };
  const leafAll = [];
  for (let i = 0; i < SPARSE; i++) if (isLeaf(i)) leafAll.push(i);
  const leaf = leafAll.slice(0, Math.floor(leafAll.length * 0.6));

  // 3. the visor
  const visor = makeVisor(P, N, SPARSE, rng);

  // 4. even density for the rest: the smallest per-voxel cap that keeps 1.8x what is needed
  const need = DOTS - visor.count - leaf.length;
  const vox = new Map();
  const vkey = (i) => ((Math.floor(P[i * 3] / VOXEL) + 512) * 1024 + (Math.floor(P[i * 3 + 1] / VOXEL) + 512)) * 1024 + (Math.floor(P[i * 3 + 2] / VOXEL) + 512);
  const leafSet = new Set(leafAll);
  for (let i = 0; i < SPARSE; i++) if (!leafSet.has(i)) { const k = vkey(i); vox.set(k, (vox.get(k) || 0) + 1); }
  const cap = voxelCap([...vox.values()], need);
  const used = new Map(), pool = [];
  for (let i = 0; i < SPARSE; i++) {
    if (leafSet.has(i)) continue;
    const k = vkey(i), c = used.get(k) || 0;
    if (c < cap) { used.set(k, c + 1); pool.push(i); }
  }
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const bust = pool.slice(0, need);

  // 5. gather the 66,000 dots (model units), then place them in the world
  const total = bust.length + leaf.length + visor.count;
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), part = new Float32Array(total);
  let k = 0;
  const put = (x, y, z, nx, ny, nz, p) => { pos.set([x, y, z], k * 3); nor.set([nx, ny, nz], k * 3); part[k++] = p; };
  for (const i of bust) put(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], 0);
  for (const i of leaf) put(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], 2);
  for (let i = 0; i < visor.count; i++) put(visor.pos[i * 3], visor.pos[i * 3 + 1], visor.pos[i * 3 + 2], visor.nor[i * 3], visor.nor[i * 3 + 1], visor.nor[i * 3 + 2], visor.part[i]);

  // 6. depth values from the neighbourhood of every dot, measured on half of the candidates
  const shade = depthValues(pos, nor, total, P, N, SPARSE >> 1);

  // 7. world space, and the x range of the leaf and visor dots (the glint sweeps across it)
  let gMin = Infinity, gMax = -Infinity;
  for (let i = 0; i < total; i++) {
    if (part[i] > 0) { gMin = Math.min(gMin, pos[i * 3]); gMax = Math.max(gMax, pos[i * 3]); }
    pos[i * 3] *= 2.8; pos[i * 3 + 1] = pos[i * 3 + 1] * 2.8 - 0.68; pos[i * 3 + 2] *= 2.8;
  }
  const rand = new Float32Array(total);
  for (let i = 0; i < total; i++) rand[i] = rng();
  return { count: total, pos, nor, rand, part, shade, glintMin: gMin * 2.8, glintMax: gMax * 2.8 };
}

function makeVisor(P, N, count, rng) {
  const W = 0.215, CLR = 0.028, CELL = 0.01;
  const top = (x) => 0.378 - 0.022 * (x / W) ** 2;
  const low = (x) => 0.282 + 0.032 * Math.exp(-((x / 0.034) ** 2)) + 0.026 * (x / W) ** 4;
  // front height map of the face
  const nx = 64, ny = 25, h = new Float32Array(nx * ny).fill(-Infinity);
  for (let i = 0; i < count; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (N[i * 3 + 2] < 0.2 || x < -0.32 || x > 0.32 || y < 0.2 || y > 0.45) continue;
    const c = Math.min(nx - 1, Math.floor((x + 0.32) / CELL)) + Math.min(ny - 1, Math.floor((y - 0.2) / CELL)) * nx;
    if (z > h[c]) h[c] = z;
  }
  const face = (x, y) => {
    const cx = Math.floor((x + 0.32) / CELL), cy = Math.floor((y - 0.2) / CELL);
    let m = -Infinity;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const X = cx + a, Y = cy + b;
      if (X >= 0 && X < nx && Y >= 0 && Y < ny && h[X + Y * nx] > m) m = h[X + Y * nx];
    }
    return m;
  };
  let front = -Infinity;
  for (let x = -0.06; x <= 0.0601; x += CELL) for (let y = 0.3; y <= 0.3601; y += CELL) front = Math.max(front, face(x, y));
  front += CLR;
  let wrap = Infinity;
  for (let x = -W; x <= W + 1e-9; x += CELL) {
    if (Math.abs(x) < 0.05) continue;
    let need = -Infinity;
    for (let y = low(x); y <= top(x) + 1e-9; y += CELL) need = Math.max(need, face(x, y));
    if (Number.isFinite(need)) wrap = Math.min(wrap, (front - need - 0.7 * CLR) / (x * x));
  }
  if (!Number.isFinite(wrap) || wrap <= 0 || !Number.isFinite(front)) { wrap = 2.4; if (!Number.isFinite(front)) front = 0.42; }
  const lens = (x) => front - wrap * x * x;

  const out = { pos: [], nor: [], part: [] };
  const J = () => (rng() - 0.5) * 0.004;
  const add = (x, y, z, part) => {
    const l = Math.hypot(2 * wrap * x, 1);
    out.pos.push(x + J(), y + J(), z + J()); out.nor.push((2 * wrap * x) / l, 0, 1 / l); out.part.push(part);
  };
  for (let i = 0; i < 950; i++) { const x = (rng() * 2 - 1) * W; add(x, top(x) - rng() * rng() * 0.016, lens(x) + 0.004, 3); }
  for (let i = 0; i < 380; i++) { const x = (rng() * 2 - 1) * W; add(x, low(x), lens(x) + 0.002, 3); }
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) { const x = s * W; add(x, low(x) + rng() * (top(x) - low(x)), lens(x), 3); }
  for (let i = 0; i < 1500; i++) { const x = (rng() * 2 - 1) * W; add(x, low(x) + rng() * (top(x) - low(x)), lens(x), 4); }
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) { const t = rng(); add(s * (W + t * 0.03), top(W) - 0.008, lens(W) - t * 0.15, 3); }
  return { count: out.part.length, pos: Float32Array.from(out.pos), nor: Float32Array.from(out.nor), part: Float32Array.from(out.part) };
}

/** ridge: positive stands proud of its neighbours, negative sits in a crease. thin: loose strands and leaf tips. */
function depthValues(pos, nor, total, P, N, half) {
  const cell = new Map();
  const key = (x, y, z) => ((Math.floor(x / R) + 256) * 512 + (Math.floor(y / R) + 256)) * 512 + (Math.floor(z / R) + 256);
  for (let i = 0; i < half; i++) {
    const k = key(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    const a = cell.get(k);
    if (a) a.push(i); else cell.set(k, [i]);
  }
  const ridge = new Float32Array(total), cnt = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const cx = Math.floor(x / R), cy = Math.floor(y / R), cz = Math.floor(z / R);
    let c = 0, ox = 0, oy = 0, oz = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) {
      const list = cell.get(((cx + a + 256) * 512 + (cy + b + 256)) * 512 + (cz + d + 256));
      if (!list) continue;
      for (const j of list) {
        const dx = P[j * 3] - x, dy = P[j * 3 + 1] - y, dz = P[j * 3 + 2] - z;
        if (dx * dx + dy * dy + dz * dz > R * R) continue;
        c++; ox += dx; oy += dy; oz += dz;
      }
    }
    cnt[i] = c;
    if (c) ridge[i] = -((ox * nor[i * 3] + oy * nor[i * 3 + 1] + oz * nor[i * 3 + 2]) / c) / R;
  }
  const sortedAbs = Float32Array.from(ridge, Math.abs).sort();
  const p90 = sortedAbs[Math.floor(total * 0.9)] || 1;
  const median = Float32Array.from(cnt).sort()[total >> 1] || 1;
  const shade = new Float32Array(total * 2);
  for (let i = 0; i < total; i++) {
    shade[i * 2] = clamp(ridge[i] / p90, -1, 1);
    shade[i * 2 + 1] = clamp(1 - cnt[i] / (0.55 * median));
  }
  return shade;
}

export const BUST_VS = /* glsl */ `
attribute vec3 aNormal; attribute float aRand; attribute float aPart; attribute vec2 aShade;
uniform float uTime, uAssemble, uSize, uGlint, uShine, uFade, uRingRadius;
uniform vec2 uHead; uniform vec3 uLight, uRingCenter;
varying float vBright, vAlpha, vLens, vGlint, vShine;
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  vec3 home = position;
  // the head turns fully, the shoulders follow at a quarter
  float head = smoothstep(-1.3, -.6, home.y);
  mat3 R = rotY(uHead.x * (.25 + .75 * head)) * rotX(uHead.y * head);
  vec3 pivot = vec3(0., -1., 0.);
  vec3 p = pivot + R * (home - pivot);
  vec3 n = normalize(R * aNormal);
  p += n * sin(uTime * 1.4 + aRand * 60.) * .006;                      // breathing

  float r2 = fract(sin(aRand * 91.7) * 43758.5453);
  float t = clamp((uAssemble - aRand * .45) / .55, 0., 1.);
  float e = t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  float ang = aRand * 6.2831853;                                       // clockwise from 12 o'clock, like the SVG ring
  vec3 start = uRingCenter + vec3(sin(ang), cos(ang), 0.) * uRingRadius * (1. + (r2 - .5) * .06);
  vec3 pos = mix(start, p, e);
  pos += vec3(sin(aRand * 40. + uTime * .3), cos(aRand * 31.), .9 + r2 * 1.4) * sin(e * 3.14159265) * .45;

  vec3 toL = uLight - pos;
  float lit = max(dot(n, normalize(toL)), 0.) / (1. + dot(toL, toL) * .32);
  float key = max(dot(n, normalize(vec3(-.5, .6, .7))), 0.);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  float facing = normalize(normalMatrix * n).z;
  float rim = pow(1. - abs(facing), 3.);

  float b = .3 + key * .22 + lit * 1.5 + rim * .14;
  b *= mix(.55, 1., smoothstep(-.3, .25, facing));
  float ridge = aShade.x;
  b *= ridge > 0. ? 1. + ridge * .7 : 1. + ridge * .5;
  b += aShade.y * (.26 + key * .3);

  float leaf = step(1.5, aPart) * step(aPart, 2.5);
  float frame = step(2.5, aPart) * step(aPart, 3.5);
  float lens = step(3.5, aPart);
  b *= mix(1., .9, leaf);
  b *= mix(1., .78, max(frame, lens));
  b *= mix(1., .7, lens);
  b *= .7 + r2 * .5;
  float glint = (leaf + frame + lens > .5) ? 1. - smoothstep(0., .09, abs(home.x - uGlint)) : 0.;
  b += glint * 1.2;
  float band = p.y - p.x * .5 - uShine;
  float shine = exp(-band * band * 4.);
  b += shine * 1.3;

  vBright = b; vAlpha = mix(.75, 1., e) * uFade; vLens = lens; vGlint = glint; vShine = shine;
  gl_PointSize = uSize * (.45 + r2 * r2 * 1.3) * (1. + shine * .6) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

export const BUST_FS = /* glsl */ `
uniform vec3 uInk, uBlue, uCream;
varying float vBright, vAlpha, vLens, vGlint, vShine;
void main(){
  float r = length(gl_PointCoord - .5);
  if (r > .5) discard;
  float a = exp(-16. * r * r) * vAlpha;
  vec3 ink = mix(uInk, uCream, vShine * .6);
  ink = mix(ink, uBlue, vLens * .6);
  ink = mix(ink, uBlue, vGlint * .7);
  gl_FragColor = vec4(ink * vBright * a, 1.);
}`;
