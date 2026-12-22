// One renderer, two scenes drawn on one canvas: the perspective scene (dot portrait, cursor light, dust)
// and the screen-space scene (particle objects, the thread). main.js owns the clock and writes into G.S each frame.
import * as THREE from "three";
import { BUST_VS, BUST_FS, DOTS, buildBust, fetchModel, parseModel } from "./bust.js";
import { GRAIN_FS, GRAIN_VS, OBJECTS, THREAD_FS, THREAD_VS, buildGrains } from "./grains.js";
import { clamp, lerp, mulberry32, smooth } from "./util.js";

const rgb = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
const T15 = Math.tan(Math.PI / 12);
const GX = 112, GY = 72;       // the cursor field: one cell per 12 x 12 design units

export function createGL(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x0f110d, 1);
  renderer.autoClear = false;

  /** written by main.js every frame */
  const S = { asm: 0, o: [null, ...[1, 2, 3].map(() => ({ form: 0, leave: 0, hazeL: 0, mode: 1, band: -1 }))], thread: { head: 0, tail: 0 }, hero: false };
  const L = { W: 1, H: 1, u: 1, mode: "wide" };
  let time = 0, tb0 = 0, started = false;

  // ---------------- perspective scene ----------------
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const target = new THREE.Vector3(0, -0.15, 0);
  const U = {
    uTime: { value: 0 }, uAssemble: { value: 0 }, uSize: { value: 26 * dpr }, uGlint: { value: -9 }, uShine: { value: 99 }, uFade: { value: 0 },
    uHead: { value: new THREE.Vector2() }, uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
    uRingCenter: { value: target.clone() }, uRingRadius: { value: 0.9 },
    uInk: { value: rgb("#c9d4b8") }, uBlue: { value: rgb("#7fa8a3") }, uCream: { value: rgb("#f0e5c8") },
  };
  const add = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending };
  let bust = null, glint = [0, 0];

  const light = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3)),
    new THREE.ShaderMaterial({
      ...add, uniforms: { uOn: { value: 0 }, uDpr: { value: dpr } },
      vertexShader: `uniform float uOn, uDpr; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = 240. * uDpr * uOn / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uOn; void main(){ float r = length(gl_PointCoord - .5) * 2.; float core = 1. - smoothstep(.08, .14, r);
        float glow = exp(-4. * r) * .45 + exp(-12. * r) * .7; float v = (core + glow) * .6 * (1. - smoothstep(.85, 1., r)); gl_FragColor = vec4(vec3(.94, .9, .78) * v * uOn, 1.); }`,
    }));
  light.frustumCulled = false;
  scene.add(light);

  const rd = mulberry32(900);
  const dp = new Float32Array(900 * 3), dr = new Float32Array(900);
  for (let i = 0; i < 900; i++) { dp[i * 3] = (rd() - 0.5) * 18; dp[i * 3 + 1] = (rd() - 0.5) * 12; dp[i * 3 + 2] = -6 + rd() * 8; dr[i] = rd(); }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  dustGeo.setAttribute("aRand", new THREE.BufferAttribute(dr, 1));
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    ...add, uniforms: { uTime: U.uTime, uOn: { value: 0 }, uDpr: { value: dpr }, uInk: U.uInk },
    vertexShader: `attribute float aRand; uniform float uTime, uOn, uDpr; varying float vB;
      void main(){ vec3 p = position; p.y = mod(position.y + uTime * (.03 + aRand * .05) + 6., 12.) - 6.; p.x += sin(uTime * .2 + aRand * 40.) * .15;
        vec4 mv = modelViewMatrix * vec4(p, 1.); vB = (.1 + aRand * .18) * uOn; gl_PointSize = 22. * uDpr * (.5 + aRand) / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uInk; varying float vB; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(uInk * exp(-16. * r * r) * vB, 1.); }`,
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  // ---------------- screen-space scene ----------------
  const ortho = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
  const gscene = new THREE.Scene();
  const pushData = new Uint16Array(GX * GY * 4);
  const pushTex = new THREE.DataTexture(pushData, GX, GY, THREE.RGBAFormat, THREE.HalfFloatType);
  pushTex.minFilter = pushTex.magFilter = THREE.LinearFilter;
  pushTex.generateMipmaps = false;
  pushTex.needsUpdate = true;
  const field = new Float32Array(GX * GY * 3);
  const shared = { uStage: { value: new THREE.Vector2(1, 1) }, uU: { value: 1 }, uDpr: { value: dpr }, uTime: { value: 0 }, uPush: { value: pushTex }, uMotion: { value: reduced ? 0 : 1 } };
  const objs = OBJECTS.map((c) => (c ? { cfg: c, built: false, promise: null, points: null, u: null, warm: false, place: null } : null));
  let thread = null;
  const phone = Math.min(screen.width, screen.height) < 600;
  const baseCount = phone ? 120000 : 230000;

  // object boxes per layout: centre x, centre y, and the largest width and height it must fit (design units from main's u)
  function boxFor(k) {
    const { W, H, u, mode } = L;
    if (mode === "tall") { const top = 66 * u, bot = H - 412 * u; return [W / 2, (top + bot) / 2, W - 30 * u, bot - top]; }
    if (mode === "short") return [[0, 0, 0, 0], [0.29 * W, 318 * u, 0.52 * W, 470 * u], [0.7 * W, 235 * u, 0.52 * W, 330 * u], [0.29 * W, 300 * u, 0.52 * W, 460 * u]][k];
    return [[0, 0, 0, 0], [0.318 * W, 484 * u, 812 * u, 800 * u], [W - 432 * u - 0.2 * (W - 1440 * u), 412 * u, 780 * u, 634 * u], [0.335 * W, 432 * u, 790 * u, 660 * u]][k];
  }
  function place(k) {
    const o = objs[k];
    if (!o || !o.built) return;
    const [cx, cy, mw, mh] = boxFor(k), [bw, bh] = o.data.box;
    const sc = Math.min(mw / bw, mh / bh);
    o.place = { cx, cy, sc, bw, bh };
    const v = o.u;
    v.uCenter.value.set(cx, cy); v.uScale.value = sc; v.uBox.value.set(bw, bh); v.uTopY.value = cy - (bh * sc) / 2; v.uDir.value = o.cfg.dir; v.uFoot.value = o.data.foot;
    if (k === 3) placeThread();
  }
  function bez(p0, p1, p2, p3, t) { const a = 1 - t; return a * a * a * p0 + 3 * a * a * t * p1 + 3 * a * t * t * p2 + t * t * t * p3; }
  /** a thin curved line of 5,200 particles from the top edge at 27% of the width down to the third object's foot */
  function placeThread() {
    const o = objs[3];
    if (!o || !o.place) return;
    if (thread) { gscene.remove(thread); thread.geometry.dispose(); }
    const { cx, cy, sc, bw, bh } = o.place, { W, u } = L;
    const x0 = 0.27 * W, fx = cx + (o.data.foot - 0.5) * bw * sc, fy = cy + (bh * sc) / 2;
    const rng = mulberry32(27), n = 5200, p = new Float32Array(n * 3), s = new Float32Array(n), r = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = rng(), th = rng() * Math.PI * 2, j = rng() * 1.2 * u;
      p[i * 3] = bez(x0, x0 - 0.09 * W, fx + 0.12 * W, fx, t) + Math.cos(th) * j;
      p[i * 3 + 1] = bez(-10, 0.3 * fy, 0.62 * fy, fy, t) + Math.sin(th) * j;
      s[i] = t; r[i] = rng();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aS", new THREE.BufferAttribute(s, 1));
    g.setAttribute("aR", new THREE.BufferAttribute(r, 1));
    thread = new THREE.Points(g, new THREE.ShaderMaterial({
      vertexShader: THREAD_VS, fragmentShader: THREAD_FS, uniforms: { uHead: { value: 0 }, uTail: { value: 0 }, uU: shared.uU, uDpr: shared.uDpr },
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    thread.frustumCulled = false; thread.renderOrder = -1; thread.visible = false;
    gscene.add(thread);
  }

  // ---------------- pointer: light, head and the magnetic push ----------------
  const ptr = { x: 0, y: 0, ndc: new THREE.Vector2(), active: false, kind: "mouse", t: -9, px: 0, py: 0, pt: 0, speed: 0, move: -9 };
  let energy = 0, activeField = false;
  const light3 = new THREE.Vector3(-1.4, 1.2, 1.6), head = new THREE.Vector2();
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6), hit = new THREE.Vector3();

  function pointer(cx, cy, kind) {
    const r = canvas.getBoundingClientRect();
    const x = cx - r.left, y = cy - r.top, now = performance.now() / 1000;
    ptr.kind = kind; ptr.active = true; ptr.t = now;
    ptr.ndc.set((x / r.width) * 2 - 1, -(y / r.height) * 2 + 1);
    if (kind === "mouse") {
      const dt = Math.max(now - ptr.pt, 1 / 240);
      ptr.speed = Math.hypot(x - ptr.px, y - ptr.py) / L.u / dt;       // design units per second
      ptr.move = now;
    }
    ptr.x = x; ptr.y = y; ptr.px = x; ptr.py = y; ptr.pt = now;
  }
  const pointerOut = () => { ptr.active = false; ptr.move = -9; };

  function stepField(dt, real) {
    // only movement pushes: a cursor that stops on the particles lets them settle back
    const want = !reduced && ptr.kind === "mouse" && ptr.active && real - ptr.move < 0.09 ? clamp(ptr.speed / 650) : 0;
    energy += (want - energy) * (1 - Math.exp(-dt * (want > energy ? 16 : 7)));
    if (energy < 0.002 && !activeField) return;
    const { W, H, u } = L, up = 1 - Math.exp(-dt * 13), down = Math.exp(-dt * 3.6);
    let any = false;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const c = (j * GX + i) * 3;
      let tx = 0, ty = 0, tg = 0;
      if (energy > 0.002) {
        const dx = ((i + 0.5) / GX) * W - ptr.x, dy = ((j + 0.5) / GY) * H - ptr.y, d = Math.hypot(dx, dy) / u;
        if (d < 105 && d > 0.001) {
          const q = d / 105, str = 20 * energy * 6.75 * q * (1 - q) * (1 - q);   // zero at the cursor, strongest a third of the way out
          tx = (dx / (d * u)) * str; ty = (dy / (d * u)) * str; tg = energy * (1 - q) * (1 - q);
        }
      }
      for (let a = 0; a < 3; a++) {
        const t = a === 0 ? tx : a === 1 ? ty : tg, cur = field[c + a];
        // eases towards a stronger push quickly and back to zero slowly
        field[c + a] = Math.abs(t) > Math.abs(cur) ? cur + (t - cur) * up : cur * down;
        if (Math.abs(field[c + a]) < 0.003) field[c + a] = 0; else any = true;
      }
    }
    activeField = any;
    for (let k = 0; k < GX * GY; k++) {
      pushData[k * 4] = THREE.DataUtils.toHalfFloat(field[k * 3]);
      pushData[k * 4 + 1] = THREE.DataUtils.toHalfFloat(field[k * 3 + 1]);
      pushData[k * 4 + 2] = THREE.DataUtils.toHalfFloat(field[k * 3 + 2]);
    }
    pushTex.needsUpdate = true;
  }

  // ---------------- public ----------------
  function layout(W, H, u, mode) {
    Object.assign(L, { W, H, u, mode });
    renderer.setSize(W, H, false);
    const aspect = W / H, dist = Math.max(2.35 / T15, 1.7 / (T15 * aspect));
    cam.aspect = aspect; cam.position.set(0, -0.15, dist); cam.lookAt(target); cam.updateProjectionMatrix();
    U.uRingRadius.value = 92 * ((2 * dist * T15) / H);              // the ring is 92 CSS px, the same as the SVG ring on the loader
    ortho.right = W; ortho.bottom = H; ortho.updateProjectionMatrix();
    shared.uStage.value.set(W, H); shared.uU.value = u;
    objs.forEach((o, k) => o && place(k));
  }

  async function loadBust(url, onProgress) {
    const buf = await fetchModel(url, onProgress);
    const gltf = await parseModel(buf);
    const d = buildBust(gltf);
    if (d.count !== DOTS) console.warn("dot count", d.count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute("aNormal", new THREE.BufferAttribute(d.nor, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(d.rand, 1));
    g.setAttribute("aPart", new THREE.BufferAttribute(d.part, 1));
    g.setAttribute("aShade", new THREE.BufferAttribute(d.shade, 2));
    bust = new THREE.Points(g, new THREE.ShaderMaterial({ ...add, uniforms: U, vertexShader: BUST_VS, fragmentShader: BUST_FS }));
    bust.frustumCulled = false;
    scene.add(bust);
    glint = [d.glintMin - 0.15, d.glintMax + 0.15];
    onProgress(1);
  }

  const build = (k, getBudget) => {
    const o = objs[k];
    o.promise ||= (async () => {
      const data = await buildGrains(o.cfg, baseCount, getBudget);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(data.pos, 3));
      g.setAttribute("aSeed", new THREE.BufferAttribute(data.seed, 4));
      g.setAttribute("aCol", new THREE.BufferAttribute(data.col, 4, true));
      g.setDrawRange(0, data.n);
      o.u = {
        ...shared, uCenter: { value: new THREE.Vector2() }, uBox: { value: new THREE.Vector2(1, 1) }, uScale: { value: 1 }, uForm: { value: 0 }, uLeave: { value: 0 }, uHazeL: { value: 0 },
        uMode: { value: 1 }, uDir: { value: 1 }, uFoot: { value: 0.5 }, uTopY: { value: 0 }, uBand: { value: -1 },
      };
      o.points = new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: o.u, vertexShader: GRAIN_VS, fragmentShader: GRAIN_FS, transparent: true, depthTest: false, depthWrite: false,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      }));
      o.points.frustumCulled = false; o.points.visible = false;
      gscene.add(o.points);
      o.data = data; o.built = true;
      place(k);
    })();
    return o.promise;
  };

  function render(dt) {
    const real = performance.now() / 1000;
    if (!reduced) time += dt;
    U.uTime.value = shared.uTime.value = time;
    const asm = reduced && started ? 1 : S.asm;

    if (bust) {
      U.uAssemble.value = asm; U.uFade.value = smooth(0, 0.2, asm);
      bust.visible = asm > 0.001;
      const useP = ptr.active && (ptr.kind === "mouse" || real - ptr.t < 1.5), k = reduced ? 1 : 1 - Math.exp(-dt * 5);
      let lt, hx, hy, hr;
      if (useP) {
        ray.setFromCamera(ptr.ndc, cam);
        lt = ray.ray.intersectPlane(plane, hit) ? hit : light3; hx = 0.5 * ptr.ndc.x; hy = 0.18 * ptr.ndc.y; hr = 3;
      } else {
        lt = hit.set(1.9 * Math.sin(0.45 * time), 0.5 + 0.8 * Math.cos(0.33 * time), 2.6); hx = 0.35 * Math.sin(0.45 * time); hy = 0.12 * Math.cos(0.33 * time); hr = 1.5;
      }
      light3.lerp(lt, k);
      if (!reduced) { const kh = 1 - Math.exp(-dt * hr); head.x += (hx - head.x) * kh; head.y += (hy - head.y) * kh; }
      U.uLight.value.copy(light3); U.uHead.value.set(head.x, -head.y);
      light.position.copy(light3);
      light.material.uniforms.uOn.value += (Math.min(1, 1.6 * asm) - light.material.uniforms.uOn.value) * (reduced ? 1 : 1 - Math.exp(-dt * 4));
      if (!reduced) {
        const tb = time - tb0, s = (tb - 2.34) / 2.2;
        U.uShine.value = s >= 0 && s <= 1 ? 2.8 - (1 - (1 - s) * (1 - s)) * 7.4 : 99;
        const ph = (tb - 4.6) % 4.2;
        U.uGlint.value = tb >= 4.6 && ph < 0.9 && asm > 0.99 ? lerp(glint[0], glint[1], ph / 0.9) : -9;
      }
    }
    dust.material.uniforms.uOn.value += ((started || reduced ? 1 : 0) - dust.material.uniforms.uOn.value) * (reduced ? 1 : 1 - Math.exp(-dt * 0.8));

    stepField(dt, real);
    objs.forEach((o, k) => {
      if (!o || !o.built) return;
      const s = S.o[k], vis = (s.form > 0 && s.leave < 1) || o.warm;
      o.points.visible = vis;
      if (!vis) return;
      o.u.uForm.value = s.form; o.u.uLeave.value = s.leave; o.u.uHazeL.value = s.hazeL; o.u.uMode.value = s.mode;
      o.u.uBand.value = s.band;
      o.warm = false;
    });
    if (thread) { thread.visible = S.thread.head > 0 && S.thread.tail < 1; thread.material.uniforms.uHead.value = S.thread.head; thread.material.uniforms.uTail.value = S.thread.tail; }

    renderer.clear();
    renderer.render(scene, cam);
    renderer.render(gscene, ortho);
  }

  return {
    S, objs, layout, loadBust, build, render, pointer, pointerOut,
    /** begins the dust and the shine/glint clock; call when the portrait starts to assemble */
    start() { started = true; tb0 = time; },
    prewarm(k) { if (objs[k]?.built) objs[k].warm = true; },
    place: (k) => place(k),
    foot: () => objs[3]?.place,
  };
}
