// Work chapter: 21 frames on a Fibonacci sphere you drag, the title in the middle of the ring, a flat grid and a FLIP lightbox.
import { FRAMES } from "./frames.js";
import { clamp, fibonacci, sphereDims } from "./util.js";

const $ = (s, r = document) => r.querySelector(s);
const rad = Math.PI / 180;

export function createSphere() {
  const stage = $("#c4"), sphereEl = $("#sphere"), world = $("#world"), orb = $("#orb"), headline = $("#headline");
  const grid = $("#grid"), rows = $(".rows", grid), lit = $("#lit"), plate = $(".plate", lit), litImg = $("#litImg");
  const body = document.body;
  const pts = fibonacci(FRAMES.length);

  // ----- cards (sphere) and figures (grid) share one thumbnail per frame -----
  const cards = FRAMES.map((f, i) => {
    const el = document.createElement("div");
    el.className = "card"; el.dataset.i = i;
    const fig = document.createElement("figure"), img = document.createElement("img");
    img.alt = ""; img.draggable = false; img.decoding = "async";
    fig.append(img); el.append(fig); orb.append(el);
    return { el, img, p: pts[i], dim: -1, fade: -1 };
  });
  const figs = FRAMES.map((f, i) => {
    const fig = document.createElement("figure"), btn = document.createElement("button"), img = document.createElement("img"), cap = document.createElement("figcaption");
    btn.type = "button"; btn.dataset.i = i; btn.setAttribute("aria-label", `${f.title}, ${f.where}`);
    img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    cap.textContent = f.title;
    btn.append(img, cap); fig.append(btn); rows.append(fig);
    return { fig, img };
  });
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    [...cards, ...figs].forEach((c, n) => {
      const f = FRAMES[n % FRAMES.length];
      c.img.onload = () => c.img.classList.add("in");
      c.img.src = f.thumb;
    });
  };

  // ----- layout -----
  let R = 300, persp = 1150, active = false;
  function layout(W, H) {
    const d = sphereDims(W, H);
    R = d.R; persp = d.persp;
    stage.style.setProperty("--persp", `${d.persp}px`);
    stage.style.setProperty("--cw", `${d.cw}px`);
    cards.forEach((c) => { c.el.style.transform = `translate3d(${c.p.x * R}px,${-c.p.y * R}px,${c.p.z * R}px) rotateY(${c.p.lon}deg) rotateX(${c.p.lat}deg)`; });
  }

  // ----- camera: no auto-rotation, only the momentum of your drag -----
  const tilt = -4, spin = 0, pitchLimit = 32;
  let dragX = 0, dragY = 0, velX = 0, velY = 0, dragging = false, focused = -1, drag = null;

  function frame() {
    if (!active) return;
    if (!dragging && !body.classList.contains("lit")) {
      dragX += velX; dragY += velY; velX *= 0.94; velY *= 0.94;
      if (Math.abs(velX) < 0.002) velX = 0;
      if (Math.abs(velY) < 0.002) velY = 0;
    }
    dragY = clamp(dragY, -pitchLimit - tilt, pitchLimit - tilt);
    const sx = tilt + dragY, sy = spin + dragX;
    world.style.transform = `translateZ(0px) rotateY(${sy}deg) rotateX(${sx}deg)`;
    // cancels the world's rotation, then moves toward the camera: the words stay square and dead-centre in the ring
    headline.style.transform = `rotateX(${-sx}deg) rotateY(${-sy}deg) translateZ(${R * 0.62}px)`;
    const a = sx * rad, b = sy * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const open = body.classList.contains("lit"), near = persp * 0.66;
    cards.forEach((c, i) => {
      const x = c.p.x, y = -c.p.y, z = c.p.z;
      const z1 = y * sa + z * ca, zf = -x * sb + z1 * cb;                       // depth in -1..1
      const base = 0.14 + 0.86 * Math.pow((zf + 1) / 2, 0.85);
      let dim = 1 - base, fade = 1;
      const absZ = zf * R;
      if (absZ > near) fade = Math.max(0, 1 - (absZ - near) / 190);
      if (open) { dim = Math.min(1, dim + 0.78); if (i === focused) fade = 0; }
      dim = Math.round(dim * 200) / 200; fade = Math.round(fade * 100) / 100;
      if (dim !== c.dim) { c.dim = dim; c.el.style.setProperty("--d", dim); }
      if (fade !== c.fade) { c.fade = fade; c.el.style.opacity = fade; }
    });
  }

  // ----- drag: mouse, pen and touch rotate; a still click opens the frame under the pointer -----
  sphereEl.addEventListener("pointerdown", (e) => {
    if (body.classList.contains("lit") || body.classList.contains("gridview") || e.button > 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, card: e.target.closest(".card"), touch: e.pointerType === "touch" };
    sphereEl.setPointerCapture(e.pointerId);
    dragging = true; velX = velY = 0;
    sphereEl.style.cursor = "grabbing";
  });
  sphereEl.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const slop = drag.touch ? 14 : 6;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > slop) drag.moved = true;
    if (!drag.moved) return;
    const dx = (e.clientX - drag.lx) * 0.13, dy = (e.clientY - drag.ly) * 0.13;
    drag.lx = e.clientX; drag.ly = e.clientY;
    dragX += dx; dragY -= dy;
    velX = velX * 0.5 + dx * 0.5; velY = velY * 0.5 - dy * 0.5;
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; dragging = false; sphereEl.style.cursor = "";
    if (e.type === "pointerup" && !d.moved && d.card) openLit(+d.card.dataset.i, d.card);
  };
  sphereEl.addEventListener("pointerup", end);
  sphereEl.addEventListener("pointercancel", end);

  // ----- grid -----
  const gridBtn = $("#gridBtn");
  function setGrid(on) {
    body.classList.toggle("gridview", on);
    grid.inert = !on;
    gridBtn.setAttribute("aria-pressed", String(on));
    if (on) { load(); grid.scrollTop = 0; }
  }
  rows.addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) openLit(+b.dataset.i, b.parentElement); });

  // ----- lightbox: the plate flies from the frame you clicked to the centre, and back -----
  let token = 0, srcEl = null, closeTimer = 0, lastFocus = null;
  function openLit(i, from) {
    const f = FRAMES[i], t = ++token;
    clearTimeout(closeTimer);
    srcEl = from; focused = i; lastFocus = document.activeElement;
    litImg.src = f.thumb; litImg.alt = `${f.title}, ${f.where}`;
    $("#litTitle").textContent = f.title; $("#litWhere").textContent = `${f.where} · ${f.status}`;
    $("#litNote").textContent = f.note; $("#litRole").textContent = `My role: ${f.role}`;
    const ul = $("#litStack"); ul.replaceChildren(...f.stack.map((s) => Object.assign(document.createElement("li"), { textContent: s })));
    const a = $("#litLink"); a.hidden = !f.live; if (f.live) a.href = f.live;
    body.classList.add("lit"); lit.inert = false;
    flip(from, true);
    const im = new Image();
    im.onload = () => { if (t === token) litImg.src = f.full; };
    im.src = f.full;
    $(".close", lit).focus({ preventScroll: true });
  }
  function flip(from, entering) {
    plate.style.transition = "none";
    plate.style.transform = ""; plate.style.opacity = "";
    const pr = plate.getBoundingClientRect(), sr = from.getBoundingClientRect();
    const to = `translate(${sr.left + sr.width / 2 - (pr.left + pr.width / 2)}px,${sr.top + sr.height / 2 - (pr.top + pr.height / 2)}px) scale(${Math.max(0.04, sr.width / pr.width)})`;
    if (entering) {
      plate.style.transform = to; plate.style.opacity = "0";
      plate.getBoundingClientRect();
      plate.style.transition = ""; plate.style.transform = ""; plate.style.opacity = "";
    } else {
      plate.getBoundingClientRect();
      plate.style.transition = ""; plate.style.transform = to; plate.style.opacity = "0";
    }
  }
  function closeLit() {
    if (!body.classList.contains("lit")) return;
    token++; focused = -1;
    body.classList.remove("lit"); lit.inert = true;
    if (srcEl && srcEl.isConnected) flip(srcEl, false);
    closeTimer = setTimeout(() => { plate.style.transition = "none"; plate.style.transform = ""; plate.style.opacity = ""; }, 640);
    lastFocus?.focus?.({ preventScroll: true });
  }
  lit.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeLit(); });

  return {
    layout, frame, load, closeLit,
    setActive(on) { active = on; if (!on) { dragging = false; drag = null; } },
    toggleGrid: () => setGrid(!body.classList.contains("gridview")),
    setGrid,
    isLit: () => body.classList.contains("lit"),
    isGrid: () => body.classList.contains("gridview"),
  };
}
