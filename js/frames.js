// The 21 frames on the sphere and in the grid: every project cover, plus the screenshots that show how a site works.
import { ALL_PROJECTS, CASE_STUDIES } from "./content.js";

// Mixed on purpose: neighbours on the sphere come from different projects.
const ORDER = [
  ["jd-mining", "cover"], ["coffer", "cover"], ["nisecart", "cover"], ["isaac", "cover"], ["yobrand", "cover"],
  ["norfish", "cover"], ["prove-human", "cover"], ["jd-mining", "rock-face"], ["coffer", "dashboard"],
  ["nisecart", "kinyarwanda"], ["isaac", "intro"], ["jd-mining", "haulage"], ["coffer", "developers"],
  ["nisecart", "seller"], ["isaac", "figures"], ["jd-mining", "deeper"], ["coffer", "how-it-works"],
  ["nisecart", "categories"], ["isaac", "services"], ["jd-mining", "mission"], ["isaac", "recent-work"],
];

const base = (src) => src.split("/").pop().replace(/\.jpg$/, "");

export const FRAMES = ORDER.map(([slug, key]) => {
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  const study = CASE_STUDIES.find((x) => x.slug === slug);
  const shot = key === "cover" ? null : study.shots.find((s) => base(s.src) === key);
  return {
    slug,
    thumb: `img/t/${slug}-${key}.jpg`,
    full: shot ? shot.src : p.image,
    title: shot ? shot.caption : p.name,
    where: `${p.name} · ${p.type}`,
    note: [p.summary, shot && study.shotsNote].filter(Boolean).join(" "),
    role: p.role,
    stack: p.stack,
    live: p.live,
    status: p.status,
  };
});
