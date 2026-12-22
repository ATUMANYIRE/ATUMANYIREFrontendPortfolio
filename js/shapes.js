// The three particle objects, drawn in code: an idea (lightbulb), a build (code brackets), a launch (paper plane).
// Each is painted on a transparent canvas in blues and whites: brightness decides the grain colour, so a dark
// core and a frosted rim come from the shading, and the speckle at the end gives the stipple its texture.
import { mulberry32 } from "./util.js";

const rgb = (r, g, b, a = 1) => `rgba(${r},${g},${b},${a})`;

/** frosted speckle, only where something is already painted */
function speckle(c, W, H, seed) {
  const rng = mulberry32(seed);
  const styles = [];
  for (let i = 0; i < 8; i++) styles.push(i < 4 ? rgb(255, 255, 255, 0.05 + i * 0.05) : rgb(8, 16, 40, 0.06 + (i - 4) * 0.06));
  c.save();
  c.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 70000; i++) { c.fillStyle = styles[(rng() * 8) | 0]; c.fillRect(rng() * W, rng() * H, 1 + rng() * 3, 1 + rng() * 3); }
  c.restore();
}

/** a stroke built from five, each thinner and lighter and nudged up and left: reads as a glossy tube */
function tube(c, pts, w) {
  const cols = [rgb(190, 220, 255, 0.16), rgb(26, 44, 92), rgb(58, 92, 150), rgb(112, 154, 212), rgb(204, 226, 250), rgb(255, 255, 255)];
  const ws = [1.5, 1, 0.74, 0.5, 0.28, 0.09];
  c.lineCap = c.lineJoin = "round";
  cols.forEach((col, i) => {
    c.strokeStyle = col; c.lineWidth = w * ws[i];
    c.beginPath();
    pts.forEach((p, j) => (j ? c.lineTo(p[0] - i * 3, p[1] - i * 4) : c.moveTo(p[0] - i * 3, p[1] - i * 4)));
    c.stroke();
  });
}

/** an idea: a glass bulb with a glowing filament, rays around the top */
export function drawBulb(c, W, H) {
  const cx = W / 2, cy = 560, r = 360;
  // rays first, so the glass sits over them
  c.lineCap = "round";
  for (let i = 0, a = -165; a <= -15; a += 15, i++) {
    const t = (a * Math.PI) / 180, len = i % 2 ? 70 : 110;
    c.strokeStyle = rgb(236, 246, 255, i % 2 ? 0.7 : 0.95); c.lineWidth = i % 2 ? 12 : 17;
    c.beginPath(); c.moveTo(cx + Math.cos(t) * (r + 55), cy + Math.sin(t) * (r + 55)); c.lineTo(cx + Math.cos(t) * (r + 55 + len), cy + Math.sin(t) * (r + 55 + len)); c.stroke();
  }
  // neck, then glass
  const ng = c.createLinearGradient(cx - 170, 0, cx + 170, 0);
  [[0, [190, 214, 242]], [0.25, [84, 122, 180]], [0.7, [40, 66, 118]], [1, [170, 200, 238]]].forEach(([s, k]) => ng.addColorStop(s, rgb(...k)));
  c.fillStyle = ng; c.beginPath();
  c.moveTo(cx - 235, cy + 270); c.quadraticCurveTo(cx - 170, cy + 400, cx - 165, cy + 470); c.lineTo(cx + 165, cy + 470); c.quadraticCurveTo(cx + 170, cy + 400, cx + 235, cy + 270); c.closePath(); c.fill();
  const g = c.createRadialGradient(cx - 60, cy - 50, 20, cx, cy, r);
  [[0, [34, 58, 108]], [0.6, [74, 112, 170]], [0.9, [160, 192, 232]], [1, [236, 246, 255]]].forEach(([s, k]) => g.addColorStop(s, rgb(...k)));
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  // frosted rim and a shine
  c.strokeStyle = rgb(200, 225, 255, 0.22); c.lineWidth = 70; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = rgb(235, 246, 255, 0.95); c.lineWidth = 20; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = rgb(255, 255, 255, 0.8); c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.arc(cx - 40, cy - 30, r - 70, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  // the filament and its glow
  const glow = c.createRadialGradient(cx, cy + 110, 0, cx, cy + 110, 150);
  glow.addColorStop(0, rgb(255, 255, 255, 1)); glow.addColorStop(1, rgb(200, 225, 255, 0));
  c.fillStyle = glow; c.beginPath(); c.arc(cx, cy + 110, 150, 0, Math.PI * 2); c.fill();
  c.strokeStyle = rgb(245, 250, 255); c.lineWidth = 12; c.lineJoin = "round";
  c.beginPath(); c.moveTo(cx - 60, cy + 470); c.lineTo(cx - 60, cy + 150);
  for (let x = -60; x <= 60; x += 6) c.lineTo(cx + x, cy + 110 + Math.sin(x * 0.36) * 28);
  c.lineTo(cx + 60, cy + 150); c.lineTo(cx + 60, cy + 470); c.stroke();
  // the screw cap
  [[1030, 340], [1070, 320], [1110, 280]].forEach(([y, w], i) => {
    const bg = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    [[0, [210, 228, 250]], [0.3, [110, 146, 198]], [0.75, [48, 74, 126]], [1, [160, 190, 230]]].forEach(([s, k]) => bg.addColorStop(s, rgb(...k)));
    c.fillStyle = bg; c.beginPath(); c.roundRect(cx - w / 2, y, w, 44, 16); c.fill();
    c.strokeStyle = rgb(236, 246, 255, 0.85); c.lineWidth = 6; c.beginPath(); c.moveTo(cx - w / 2 + 14, y + 4); c.lineTo(cx + w / 2 - 14, y + 4); c.stroke();
    if (i === 2) { c.fillStyle = rgb(60, 94, 150); c.beginPath(); c.arc(cx, y + 44, 70, 0, Math.PI); c.fill(); }
  });
  speckle(c, W, H, 101);
}

/** a build: glowing </> and a few loose pixels of code */
export function drawCode(c, W, H) {
  const rng = mulberry32(202);
  for (let i = 0; i < 26; i++) {
    const x = 380 + rng() * 1320, y = 200 + rng() * 1000, s = 14 + rng() * 32;
    c.fillStyle = rgb(160 + rng() * 90, 200 + rng() * 50, 245, 0.55 + rng() * 0.4);
    if (i % 3) { c.beginPath(); c.roundRect(x, y, s, s, 5); c.fill(); } else { c.strokeStyle = c.fillStyle; c.lineWidth = 7; c.strokeRect(x, y, s, s); }
  }
  tube(c, [[790, 390], [500, 680], [790, 970]], 150);
  tube(c, [[1270, 390], [1560, 680], [1270, 970]], 150);
  tube(c, [[1160, 300], [890, 1060]], 130);
  // a terminal cursor
  c.fillStyle = rgb(236, 246, 255, 0.95); c.beginPath(); c.roundRect(940, 1110, 190, 32, 8); c.fill();
  speckle(c, W, H, 202);
}

/** a launch: a folded paper plane with a dashed trail */
export function drawPlane(c, W, H) {
  const N = [1560, 340], T1 = [500, 640], T2 = [800, 1060], M = [900, 760], K = [1013, 858];
  const poly = (...p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); };
  c.lineJoin = c.lineCap = "round";
  // trail and sparkles first
  c.setLineDash([60, 46]); c.strokeStyle = rgb(236, 246, 255, 0.85); c.lineWidth = 14;
  c.beginPath(); c.moveTo(470, 790); c.bezierCurveTo(260, 830, 160, 1000, 330, 1130); c.stroke();
  c.strokeStyle = rgb(200, 225, 255, 0.5); c.lineWidth = 10;
  c.beginPath(); c.moveTo(560, 720); c.bezierCurveTo(330, 700, 190, 560, 300, 430); c.stroke();
  c.setLineDash([]);
  c.strokeStyle = rgb(240, 248, 255, 0.9); c.lineWidth = 9;
  [[1380, 190, 44], [1720, 560, 34], [320, 330, 30], [1180, 1130, 38]].forEach(([x, y, s]) => { c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); });
  // halo, then the three faces
  poly(N, T1, M, T2); c.strokeStyle = rgb(190, 220, 255, 0.2); c.lineWidth = 64; c.stroke();
  let g = c.createLinearGradient(...T1, ...N);
  g.addColorStop(0, rgb(96, 134, 196)); g.addColorStop(0.5, rgb(176, 204, 240)); g.addColorStop(1, rgb(255, 255, 255));
  c.fillStyle = g; poly(N, T1, M); c.fill();
  g = c.createLinearGradient(...N, ...T2);
  g.addColorStop(0, rgb(120, 160, 214)); g.addColorStop(1, rgb(24, 40, 84));
  c.fillStyle = g; poly(N, M, T2); c.fill();
  c.fillStyle = rgb(18, 30, 64); poly(M, T2, K); c.fill();
  // edges and the centre fold
  c.strokeStyle = rgb(255, 255, 255, 0.95); c.lineWidth = 14; poly(N, T1, M, T2); c.stroke();
  c.lineWidth = 10; c.beginPath(); c.moveTo(...N); c.lineTo(...M); c.stroke();
  c.strokeStyle = rgb(200, 225, 255, 0.7); c.lineWidth = 8; c.beginPath(); c.moveTo(...M); c.lineTo(...K); c.stroke();
  speckle(c, W, H, 303);
}
