// The conductor. One clock drives every animation, so any change can start from whatever is on screen.
//   0 hello (dot portrait)  1 about (jellyfish)  2 stack (nautilus)  3 now (coral)  4 work (photo sphere)
import { WheelGate, STEPS, blockPath, clamp, easeInOut, easeOut, layoutFor, lerp, linear, smooth } from "./util.js";
import { createSphere } from "./sphere.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, body = document.body;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = 5, SIDE = { 1: "r", 2: "l", 3: "r" }, HAZE_LEAVE = { 1: false, 2: true, 3: true };
const els = $$(".ch");
const L = { W: 1, H: 1, u: 1, mode: "wide" };
let G = null;

// ------------------------------------------------------------ one clock
let clock = 0;
const V = {};                  // current value of every animated number
const A = new Map();           // running animations
const Q = [];                  // things to do at a time
const anim = (k, to, t0, t1, ease = easeOut) => {
  if (reduced) { V[k] = to; A.delete(k); return; }
  A.set(k, { from: V[k] || 0, to, t0: clock + t0, t1: clock + t1, ease });
};
const setNow = (k, v) => { A.delete(k); V[k] = v; };
const at = (d, fn) => { if (reduced || d <= 0) fn(); else Q.push({ t: clock + d, fn }); };
function step(dt) {
  clock += dt;
  for (const [k, a] of A) {
    const t = (clock - a.t0) / (a.t1 - a.t0);
    if (t <= 0) continue;
    if (t >= 1) { V[k] = a.to; A.delete(k); } else V[k] = a.from + (a.to - a.from) * a.ease(t);
  }
  for (let i = 0; i < Q.length; i++) if (Q[i].t <= clock) { const { fn } = Q.splice(i--, 1)[0]; fn(); }
}

// ------------------------------------------------------------ state
const S = { cur: -1, tok: 0, at: 0, lock: 0, play: false, playAt: 0, side: "r", mode: [0, 0, 1, 1], jelly: true, bandT0: 1e9, ready: false, built: false };
const sphere = createSphere();

// ------------------------------------------------------------ layout
function relayout() {
  const W = innerWidth - 6, H = innerHeight - 6;
  Object.assign(L, { W, H }, layoutFor(W, H));
  html.style.setProperty("--u", `${L.u}px`);
  html.className = L.mode;
  $("#blk").setAttribute("viewBox", `0 0 ${W} ${H}`);
  G?.layout(W, H, L.u, L.mode);
  sphere.layout(W, H);
  drawBlock(true);
}
let rz = 0;
addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout); });
addEventListener("orientationchange", () => setTimeout(relayout, 220));

// ------------------------------------------------------------ the white block
const blkPath = $("#blk path");
let lastBlock = -1;
function drawBlock(force) {
  const p = V.block || 0;
  if (!force && p === lastBlock) return;
  lastBlock = p;
  $("#blk").classList.toggle("flip", S.side === "l");
  blkPath.setAttribute("d", p < 0.0005 ? "" : blockPath(L.W, L.H, STEPS[L.mode], L.u, p));
}

// ------------------------------------------------------------ loader: the ring fills with the real download
const ring = $("#ring");
for (let i = 0; i < 96; i++) {
  const a = (i / 96) * Math.PI * 2 - Math.PI / 2, c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", (92 * Math.cos(a)).toFixed(2)); c.setAttribute("cy", (92 * Math.sin(a)).toFixed(2));
  ring.append(c);
}
const dotsEls = [...ring.children];
let shown = 0;
function progress(p) {
  p = Math.max(shown, p); shown = p;
  const pc = Math.round(p * 100);
  $("#count").textContent = String(pc).padStart(3, "0");
  $("#loader").setAttribute("aria-valuenow", pc);
  dotsEls.forEach((c, i) => c.toggleAttribute("data-on", i / 96 < p));
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------ chapters
const idle = () => !body.classList.contains("gridview") && !body.classList.contains("lit") && !body.classList.contains("menu-open");
const budget = () => (S.built ? 11 : 4);
const ensure = (k) => (G ? G.build(k, budget).then(() => G.prewarm(k)) : Promise.resolve());

function setCurrent(i) {
  $$(".links a, #menu nav a[data-go]").forEach((a) => (+a.dataset.go === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  body.dataset.ch = i;
}

function leave(from) {
  const el = els[from];
  el.classList.remove("on");
  at(0.35, () => { if (S.cur !== from) { el.classList.remove("show"); el.inert = true; } });
  if (from === 0) { anim("bust", 0, 0, 1.3, easeInOut); }
  if (from >= 1 && from <= 3) {
    anim("block", 0, 0.07, 0.32, easeInOut);
    if (HAZE_LEAVE[from]) { anim("hz" + from, 1, 0.1, 0.5, easeOut); anim("lv" + from, 1, 0.3, 0.74, linear); } else anim("lv" + from, 1, 0.1, 0.72, linear);
  }
  if (from === 4) {
    body.classList.remove("workon");
    sphere.setGrid(false); sphere.closeLit();
    at(0.9, () => { if (S.cur !== 4) sphere.setActive(false); });
  }
}

function enter(to, late) {
  const sh = Math.min(late, 0.66), rel = (x) => Math.max(0, x - sh);   // a slow build starts the new object's timeline late, never the old one's
  const el = els[to];
  if (to === 0) {
    G?.start();
    if (G) anim("bust", 1, rel(0.66), rel(0.66) + 2.2, easeInOut); else el.classList.add("on");   // with the dots, tick() shows the text once most of them are home
  } else if (to <= 3) {
    el.classList.add("on");
    at(rel(1), () => { if (S.cur === to) { S.side = SIDE[to]; drawBlock(true); } });
    anim("block", 1, rel(1.82), rel(2.76), easeInOut);
    setNow("lv" + to, 0); setNow("hz" + to, 0); setNow("fm" + to, 0);
    S.mode[to] = to === 1 && S.jelly ? 0 : 1;
    anim("fm" + to, 1, rel(0.66), rel(1.7), linear);
    if (to === 1) S.bandT0 = clock + rel(0) + (S.jelly ? 2.5 : 3.2);
    if (to === 3) { setNow("thread", 0); anim("thread", 1, rel(0.6), rel(1.06), linear); }
    if (to === 1) at(rel(1.7), () => { S.jelly = false; });
  } else {
    sphere.setActive(true); sphere.load();
    at(rel(0.66), () => { if (S.cur === 4) { el.classList.add("on"); body.classList.add("workon"); } });
  }
}

async function go(to) {
  if (S.cur < 0 || to === S.cur || to < 0 || to >= N) return;
  const from = S.cur, tk = ++S.tok;
  S.cur = to; S.at = clock; S.lock = performance.now() + 2000;
  if (S.play) S.playAt = clock + 7.6;
  setCurrent(to);
  leave(from);
  els[to].classList.add("show"); els[to].inert = false;
  if (G && to >= 1 && to <= 3) { await ensure(to); if (tk !== S.tok) return; }   // a section that is not built yet is built first
  enter(to, Math.max(0, clock - S.at));
}
const next = (d) => go((S.cur + d + N) % N);

// ------------------------------------------------------------ every frame: tick the clock, then hand numbers to the renderer
const blend = (x, k) => lerp(x, x * x * (3 - 2 * x), k);
let last = performance.now();
const dot = $("#dot"), dp = { x: -99, y: -99, tx: -99, ty: -99 };
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(dt);

  if (S.ready && V.bust > 0.55) {
    body.classList.add("ready");                                  // the loader fades, the pointer hides
    if (S.cur === 0) els[0].classList.add("on");
  }
  if (S.ready && !S.built && (V.bust >= 1 || S.cur > 0)) { S.built = true; buildInBackground(); }
  drawBlock(false);
  if (S.play && clock >= S.playAt && idle()) { S.playAt = clock + 7.6; next(1); }

  if (G) {
    const s = G.S;
    s.asm = V.bust || 0;
    for (let k = 1; k <= 3; k++) {
      const o = s.o[k];
      o.form = blend(V["fm" + k] || 0, k === 1 && S.jelly ? 0.65 : 0.5); o.leave = V["lv" + k] || 0; o.hazeL = V["hz" + k] || 0; o.mode = S.mode[k];
      // the icy band runs top to bottom in 1.35 s, every 2.4 s, on the jellyfish only
      const tt = (clock - S.bandT0) % 2.4;
      o.band = k === 1 && !reduced && S.cur === 1 && clock >= S.bandT0 && tt < 1.35 ? tt / 1.35 : -1;
    }
    const th = V.thread || 0;
    s.thread.head = clamp(th / 0.7); s.thread.tail = clamp((th - 0.3) / 0.7);
    G.render(dt);
  }
  sphere.frame();
  if (S.cur === 3) liveLines(clock);

  dp.x += (dp.tx - dp.x) * 0.2; dp.y += (dp.ty - dp.y) * 0.2;
  dot.style.transform = `translate3d(${dp.x}px,${dp.y}px,0)`;
  requestAnimationFrame(tick);
}

// ------------------------------------------------------------ the two live lines on the Now card
const lives = $$(".live");
function liveLines(t) {
  lives.forEach((cv, i) => {
    const c = cv.getContext("2d"), w = cv.width, h = cv.height;
    c.clearRect(0, 0, w, h);
    c.lineWidth = 3; c.lineJoin = c.lineCap = "round";
    c.strokeStyle = i ? "#7fa8a3" : "#f0e5c8";
    c.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const y = i ? h - 8 - Math.pow(Math.abs(Math.sin(x * 0.055 - t * 1.7)), 0.85) * (h - 24) : h / 2 + Math.sin(x * 0.03 - t * 0.9) * (h * 0.32);
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  });
}

// ------------------------------------------------------------ background building: the other objects, then the screenshots
async function buildInBackground() {
  if (!G) return;
  sphere.load();
  for (const k of [1, 2, 3]) { try { await ensure(k); } catch (e) { console.warn("object", k, e); } }
}

// ------------------------------------------------------------ input
const gate = new WheelGate();
const overlay = () => !idle();
const swallow = (t) => t.closest?.("#grid, #lit, #menu");
addEventListener("wheel", (e) => {
  if (e.ctrlKey || swallow(e.target)) return;
  e.preventDefault();
  if (overlay() || S.cur < 0) return;
  const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 16 : 1);
  const dir = gate.feed(e.timeStamp, d, S.lock);
  if (dir) next(dir);
}, { passive: false });

let swipe = null;
addEventListener("pointerdown", (e) => { swipe = e.pointerType === "touch" && !e.target.closest("#sphere, #grid, #lit, #menu, a, button") ? { x: e.clientX, y: e.clientY } : null; });
addEventListener("pointerup", (e) => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.hypot(dx, dy) < 36 || overlay() || performance.now() < S.lock) return;
  next((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1);
});

addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (sphere.isLit()) sphere.closeLit();
    else if (body.classList.contains("menu-open")) setMenu(false);
    else if (sphere.isGrid()) sphere.setGrid(false);
    else if (S.play) setPlay(false);
    return;
  }
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || overlay() || S.cur < 0 || performance.now() < S.lock) return;
  if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) { e.preventDefault(); next(1); }
  else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); next(-1); }
});

document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  if (g) { e.preventDefault(); setMenu(false); go(+g.dataset.go); return; }
  if (e.target.closest("[data-grid]")) { e.preventDefault(); setMenu(false); openGrid(); }
});
$("#gridBtn").addEventListener("click", () => sphere.toggleGrid());
async function openGrid() { if (S.cur !== 4) await go(4); sphere.setGrid(true); }

// menu
const menu = $("#menu"), menuBtn = $("#menuBtn");
function setMenu(on) {
  body.classList.toggle("menu-open", on);
  menu.inert = !on;
  menuBtn.setAttribute("aria-expanded", String(on)); menuBtn.setAttribute("aria-label", on ? "Close menu" : "Open menu");
  if (on) $("a", menu).focus({ preventScroll: true });
}
menuBtn.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));

// play: the sections one after another, every 7.6 s
function setPlay(on) { S.play = on; S.playAt = clock + 7.6; $$(".play").forEach((b) => b.setAttribute("aria-pressed", String(on))); }
$$(".play").forEach((b) => b.addEventListener("click", () => setPlay(!S.play)));

// pointer: the portrait's light, the particles' magnetic push and the cursor
addEventListener("pointermove", (e) => {
  dp.tx = e.clientX; dp.ty = e.clientY;
  if (dp.x < -50) { dp.x = dp.tx; dp.y = dp.ty; }
  dot.classList.add("on");
  dot.classList.toggle("wide", !!e.target.closest?.("a, button, .card, #grid figure"));
  G?.pointer(e.clientX, e.clientY, e.pointerType === "mouse" ? "mouse" : "touch");
});
document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { G?.pointerOut(); dot.classList.remove("on"); } });

// ------------------------------------------------------------ boot
function showHeroWithoutGL() { S.cur = 0; S.ready = true; body.classList.add("ready"); els[0].classList.add("on"); setCurrent(0); }

async function boot() {
  relayout();
  requestAnimationFrame((t) => { last = t; tick(t); });
  try {
    const { createGL } = await import("./gl.js");
    G = createGL($("#gl"), { reduced });
    G.layout(L.W, L.H, L.u, L.mode);
    await G.loadBust("assets/bust.glb", progress);
  } catch (err) {
    console.error(err);
    G = null;
    $("#count").textContent = "Could not load"; $("#lab").textContent = "Refresh to try again";
    $("#count").style.fontSize = "18px";
    await wait(1600);
    body.classList.add("nogl");
    showHeroWithoutGL();
    return;
  }
  progress(1);
  if (!reduced) await wait(380);
  S.cur = 0; S.lock = performance.now() + 1400;
  setCurrent(0);
  G.start();
  if (reduced) setNow("bust", 1); else anim("bust", 1, 0, 2.6, linear);
  S.ready = true;
  // the stills are small: fetch them while the portrait assembles, build them once it is complete
  ["jellyfish", "nautilus", "coral"].forEach((n) => fetch(`assets/${n}.webp`).catch(() => {}));
}
if (matchMedia("(pointer: coarse)").matches) $(".hero .hint").textContent = "Move the light · swipe to continue";
boot();
