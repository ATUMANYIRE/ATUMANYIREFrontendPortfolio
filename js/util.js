// Pure helpers: maths, layout rules, the wheel gate and the block outline. No DOM, so `npm test` can run them.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const linear = (t) => t;

/** small seeded generator, so every visit builds the same objects */
export function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** wide (default), tall (phones, upright tablets) or short (phone on its side), plus the design unit in px */
export function layoutFor(W, H) {
  const tall = W < 1.05 * H;
  const short = H < 520 && !tall;
  return {
    mode: tall ? "tall" : short ? "short" : "wide",
    u: tall ? Math.min(W / 384, H / 838, 1.7) : short ? H / 600 : Math.min(W / 1434, H / 894),
  };
}

/** block steps: widths from the side edge, heights from the bottom, in design units (Infinity = full width) */
export const STEPS = {
  wide: { w: [292, 540, 789], h: [354, 281, 119], r: 27 },
  tall: { w: [162, 318, Infinity], h: [286, 226, 90], r: 20 },
};
STEPS.short = STEPS.wide;

/**
 * A closed polygon with every corner rounded. Corner radius is capped at half of each neighbouring edge, so a
 * block that is still growing never draws a broken arc. Works for outer and inner corners alike.
 */
export function roundedPolygon(P, R) {
  const n = P.length;
  let d = "";
  P.forEach((p, i) => {
    const a = P[(i + n - 1) % n];
    const b = P[(i + 1) % n];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.max(0, Math.min(R[i], l1 / 2, l2 / 2));
    if (r < 0.01) {
      d += `${i ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
      return;
    }
    const u1 = [(a[0] - p[0]) / l1, (a[1] - p[1]) / l1];
    const u2 = [(b[0] - p[0]) / l2, (b[1] - p[1]) / l2];
    const sx = p[0] + u1[0] * r, sy = p[1] + u1[1] * r;
    const ex = p[0] + u2[0] * r, ey = p[1] + u2[1] * r;
    const turn = -u1[0] * u2[1] + u1[1] * u2[0]; // heading in, heading out; screen y points down
    d += `${i ? "L" : "M"}${sx.toFixed(2)} ${sy.toFixed(2)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${turn > 0 ? 1 : 0} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
  });
  return d + "Z";
}

/** outline of the three-step block anchored to the right edge; progress p multiplies every width */
export function blockPath(W, H, steps, u, p) {
  const w = steps.w.map((x) => (x === Infinity ? W : x * u) * p);
  const h = steps.h.map((x) => x * u);
  const r = steps.r * u;
  const E = 40; // runs past the stage so the fillets on the stage edges close cleanly
  const P = [
    [W, -E], [W, H - h[0]], [W - w[0], H - h[0]], [W - w[0], H - h[1]], [W - w[1], H - h[1]], [W - w[1], H - h[2]],
    [W - w[2], H - h[2]], [W - w[2], H], [-E, H], [-E, H + E], [W + E, H + E], [W + E, -E],
  ];
  return roundedPolygon(P, [0, r, r, r, r, r, r, r, 0, 0, 0, 0]);
}

/** points on a Fibonacci sphere, with the angles a CSS card needs to face outwards */
export function fibonacci(n) {
  const ga = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * ga;
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
    return { x, y, z, lat: (Math.asin(y) * 180) / Math.PI, lon: (Math.atan2(x, z) * 180) / Math.PI };
  });
}

/** sphere radius, card width and perspective from the stage size */
export function sphereDims(w, h) {
  const s = w <= 380 ? 0 : w <= 640 ? 1 : 2;
  const R = Math.max([108, 120, 155][s], Math.min(480, h * [0.38, 0.42, 0.46][s], w * [0.48, 0.52, 0.58][s]));
  const cw = Math.round(Math.max(72, R * [0.44, 0.46, 0.47][s]));
  const persp = w <= 380 ? 620 : w <= 640 ? 760 : w <= 900 ? 920 : 1150;
  return { R, cw, persp };
}

/** smallest per-voxel cap that keeps at least `headroom` x need points; `counts` is points per voxel */
export function voxelCap(counts, need, headroom = 1.8) {
  const total = (cap) => { let s = 0; for (const c of counts) s += c < cap ? c : cap; return s; };
  let hi = 1;
  for (const c of counts) if (c > hi) hi = c;
  if (total(hi) < need * headroom) return hi;
  let lo = 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (total(mid) >= need * headroom) hi = mid; else lo = mid + 1;
  }
  return lo;
}

/**
 * One scroll gesture moves one section. The first event of a scroll decides; the rest of it (inertia included) is
 * ignored. A new scroll is a pause over 320 ms, a change of direction, or a clear new push after the old one had
 * been fading. Nothing is accepted before `lockUntil`. A wheel that never stops may still move on every 3.4 s.
 */
export class WheelGate {
  constructor() {
    this.lastT = -1e9; this.dir = 0; this.prev = 0; this.avg = 0; this.fade = 0; this.lastAct = -1e9;
  }
  /** returns +1, -1 or 0 */
  feed(t, delta, lockUntil = 0) {
    const dir = Math.sign(delta);
    if (!dir) return 0;
    const mag = Math.abs(delta);
    let fresh = t - this.lastT > 320 || dir !== this.dir;
    if (!fresh && this.fade >= 3 && mag > 1.35 * this.avg) fresh = true;
    if (fresh) { this.avg = mag; this.fade = 0; } else {
      this.fade = mag < this.prev ? this.fade + 1 : 0;
      this.avg = this.avg * 0.75 + mag * 0.25;
    }
    this.prev = mag; this.lastT = t; this.dir = dir;
    const free = t >= lockUntil;
    if (fresh) { this.lastAct = t; return free ? dir : 0; }
    if (free && t - this.lastAct >= 3400) { this.lastAct = t; return dir; }
    return 0;
  }
}
