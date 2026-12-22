// Run with `npm test`. Content mistakes and the logic that is easy to break: gestures, geometry, loading.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { ALL_PROJECTS, HIGHLIGHTS, PROFILE } from "../js/content.js";
import { FRAMES } from "../js/frames.js";
import { WheelGate, blockPath, fibonacci, layoutFor, mulberry32, sphereDims, STEPS, voxelCap } from "../js/util.js";

test("every project has a unique slug, real pictures and a secure link", () => {
  assert.equal(new Set(ALL_PROJECTS.map((p) => p.slug)).size, ALL_PROJECTS.length);
  for (const p of ALL_PROJECTS) {
    for (const f of [p.image, p.phone]) if (f) assert.ok(existsSync(f), `${p.slug}: missing ${f}`);
    if (p.live) assert.match(p.live, /^https:\/\/\S+$/, `${p.slug}: live link must be https`);
  }
});

test("the résumé exists and 'websites online' matches the live links", () => {
  assert.ok(existsSync(PROFILE.resume));
  assert.equal(Number(HIGHLIGHTS.find(([, l]) => l === "websites online")[0]), ALL_PROJECTS.filter((p) => p.live).length);
});

test("21 frames, each with a thumbnail and a full picture, and NiseCart stays labelled as a team project", () => {
  assert.equal(FRAMES.length, 21);
  assert.equal(new Set(FRAMES.map((f) => f.thumb)).size, 21);
  for (const f of FRAMES) assert.ok(existsSync(f.thumb) && existsSync(f.full), f.thumb);
  assert.match(FRAMES.find((f) => f.slug === "nisecart").role, /^Team project/);
});

test("the assets the page needs are in the repo", () => {
  for (const f of ["assets/bust.glb", "assets/jellyfish.webp", "assets/nautilus.webp", "assets/coral.webp"]) assert.ok(existsSync(f), f);
  const html = readFileSync("index.html", "utf8");
  for (const id of ["stage", "gl", "blk", "c0", "c1", "c2", "c3", "c4", "menu", "grid", "lit", "loader"]) assert.match(html, new RegExp(`id="${id}"`), id);
});

test("layout picks wide, tall and short, and the design unit follows the stage", () => {
  assert.equal(layoutFor(1434, 894).mode, "wide");
  assert.ok(Math.abs(layoutFor(1434, 894).u - 1) < 1e-9);
  assert.equal(layoutFor(390, 800).mode, "tall");
  assert.ok(layoutFor(390, 800).u <= 1.7);
  assert.equal(layoutFor(800, 380).mode, "short");
});

test("fibonacci points are unit vectors, spread over the whole sphere", () => {
  const pts = fibonacci(21);
  for (const p of pts) assert.ok(Math.abs(Math.hypot(p.x, p.y, p.z) - 1) < 1e-9);
  assert.equal(pts[0].lat, 90); assert.equal(pts[20].lat, -90);
  const d = sphereDims(1440, 900);
  assert.ok(d.R <= 480 && d.cw > 72 && d.persp === 1150);
});

test("voxel cap is the smallest cap that keeps 1.8x the points needed", () => {
  const rng = mulberry32(3);
  const counts = Array.from({ length: 500 }, () => 1 + Math.floor(rng() * rng() * 40));
  const sum = (cap) => counts.reduce((s, c) => s + Math.min(c, cap), 0);
  const need = 2000, cap = voxelCap(counts, need);
  assert.ok(sum(cap) >= need * 1.8 && (cap === 1 || sum(cap - 1) < need * 1.8));
  assert.equal(voxelCap([1, 2, 3], 1000), 3); // not enough points: keep them all
});

test("one scroll gesture moves exactly one section", () => {
  const g = new WheelGate();
  const inertia = Array.from({ length: 30 }, (_, i) => 100 - i * 3);
  let t = 0, steps = 0;
  for (const d of inertia) { steps += Math.abs(g.feed(t, d)); t += 16; }
  assert.equal(steps, 1);
  assert.equal(g.feed(t + 400, 100), 1, "a pause starts a new scroll");
  assert.equal(g.feed(t + 440, -100), -1, "so does a change of direction");
});

test("a scroll during the lock is ignored, and so is its inertia", () => {
  const g = new WheelGate();
  let steps = 0;
  for (let t = 0; t < 600; t += 16) steps += Math.abs(g.feed(t, 80, 2000));
  assert.equal(steps, 0);
  assert.equal(g.feed(2500, 80, 2000), 1);
});

test("a wheel that never stops still moves on, but only every 3.4 s", () => {
  const g = new WheelGate();
  const moves = [];
  for (let t = 0; t < 7200; t += 100) if (g.feed(t, 60)) moves.push(t);
  assert.deepEqual(moves, [0, 3400, 6800]);
});

test("the block outline is valid at every progress and uses arcs once it has room", () => {
  for (const [W, H, mode] of [[1434, 894, "wide"], [384, 838, "tall"]]) {
    const u = layoutFor(W, H).u;
    for (const p of [0, 0.01, 0.3, 0.75, 1]) {
      const d = blockPath(W, H, STEPS[mode], u, p);
      assert.ok(!d.includes("NaN") && d.startsWith("M") && d.endsWith("Z"), `${mode} ${p}`);
    }
    assert.ok(blockPath(W, H, STEPS[mode], u, 1).includes("A"));
  }
});
