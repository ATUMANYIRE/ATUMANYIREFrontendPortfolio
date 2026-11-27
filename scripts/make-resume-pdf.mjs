// Turns the /resume page into the PDF people download.
// 1. start the site (npm run dev, or npm start)   2. npm run resume
// Set URL if the site isn't on http://localhost:3000, and CHROME if Chrome is installed somewhere else.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PROFILE } from "../data/projects.ts";

const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const url = `${process.env.URL ?? "http://localhost:3000"}/resume`;
const out = `public${PROFILE.resume}`;

const page = await fetch(url).catch(() => null);
if (!page?.ok) throw new Error(`The site is not answering at ${url}. Start it first.`);
if (!existsSync(chrome)) throw new Error("Google Chrome not found. Set CHROME to its path.");

execFileSync(
  chrome,
  ["--headless=new", `--user-data-dir=${mkdtempSync(join(tmpdir(), "resume-"))}`, "--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${out}`, url],
  { stdio: "ignore", timeout: 90000 },
);

const pages = (readFileSync(out, "latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
console.log(`wrote ${out} (${pages} page${pages === 1 ? "" : "s"})`);
if (pages !== 1) process.exitCode = 1;
