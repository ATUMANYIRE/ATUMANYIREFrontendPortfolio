// Run with `npm test`. Catches the mistakes that are easy to make when editing data/projects.ts.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { ALL_PROJECTS, CASE_STUDIES, HIGHLIGHTS, PROFILE } from "../data/projects.ts";

test("every project has a unique slug, real picture files and a secure link", () => {
  assert.equal(new Set(ALL_PROJECTS.map((p) => p.slug)).size, ALL_PROJECTS.length, "two projects share a slug");
  for (const p of ALL_PROJECTS) {
    for (const file of [p.image, p.phone]) if (file) assert.ok(existsSync(`public${file}`), `${p.slug}: missing public${file}`);
    if (p.live) assert.match(p.live, /^https:\/\/\S+$/, `${p.slug}: live link must start with https://`);
    if (p.embed) assert.ok(p.live, `${p.slug}: only a site that is online can be shown live`);
  }
});

test("every case study has its screenshots and enough to say", () => {
  for (const p of CASE_STUDIES) {
    for (const shot of p.shots) assert.ok(existsSync(`public${shot.src}`), `${p.slug}: missing public${shot.src}`);
    assert.ok(p.overview && p.built.length >= 3 && p.points.length >= 2 && p.notes.length >= 1, `${p.slug}: case study is thin`);
  }
});

test("the résumé file exists and the 'websites online' figure matches the live links", () => {
  assert.ok(existsSync(`public${PROFILE.resume}`), "run `npm run resume` to make the PDF");
  const online = HIGHLIGHTS.find(([, label]) => label === "websites online")?.[0];
  assert.equal(Number(online), ALL_PROJECTS.filter((p) => p.live).length);
});
