import type { Metadata } from "next";
import { CASE_STUDIES, EXPERIENCE, MORE_PROJECTS, PROFILE, SKILLS } from "@/data/projects";

export const metadata: Metadata = { title: `Résumé · ${PROFILE.name}`, description: `Résumé of ${PROFILE.name}, ${PROFILE.role.toLowerCase()} in ${PROFILE.city}.` };

const short = (url: string) => url.replace(/^https:\/\//, "").replace(/\/$/, "");

/** what the résumé says about each project. Keep it to what the case studies can back up. */
const PROJECT_LINES: [string, string[]][] = [
  [
    "coffer",
    [
      "Sole developer of the web front end: 37 pages covering marketing, account security, a merchant dashboard, an admin console and payment pages.",
      "In development; payment providers run on simulators.",
    ],
  ],
  [
    "nisecart",
    [
      "Team marketplace with shopper, seller and admin areas in English, French and Kinyarwanda.",
      "By git history, wrote 97% of the committed API route-handler code, 88% of the data-mapping and rules code and 92% of the test code; 152 unit tests pass.",
    ],
  ],
  ["isaac", ["One-page real estate website with a photo slideshow and a scroll-driven sideways gallery written without a library."]],
  ["yobrand", ["Multi-page agency website generated from structured content, including 13 case studies and 20 articles."]],
];

export default function Resume() {
  const projects = [...CASE_STUDIES, ...MORE_PROJECTS];
  return (
    <div className="resume-page">
      <div className="resume-tools">
        <p className="display" aria-hidden>
          Résumé
        </p>
        <a href={PROFILE.resume} download className="btn btn-solid">
          Download PDF
        </a>
      </div>
      <article className="sheet">
        <header>
          <h1>{PROFILE.name}</h1>
          <p className="sheet-role">{PROFILE.role}</p>
          <p className="sheet-contact">
            {PROFILE.city} · <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> · <a href={PROFILE.github}>{PROFILE.githubLabel}</a>
          </p>
        </header>

        <section>
          <h2>Profile</h2>
          <p>
            Frontend developer working with React, Next.js and TypeScript. Built a client website with a scroll-driven 3D scene, the 37-page front end of a payments product, and most of the server layer of a team-built marketplace. {PROFILE.availability}.
          </p>
        </section>

        <section>
          <h2>Skills</h2>
          {SKILLS.map(([group, items]) => (
            <p key={group}>
              <strong>{group}:</strong> {items.join(", ")}
            </p>
          ))}
        </section>

        <section>
          <h2>Experience</h2>
          {EXPERIENCE.map((job) => (
            <div key={job.title} className="sheet-item">
              <h3>
                {job.title} <span>{job.dates || job.place}</span>
              </h3>
              <ul>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section>
          <h2>Selected projects</h2>
          {PROJECT_LINES.map(([slug, lines]) => {
            const project = projects.find((p) => p.slug === slug)!;
            return (
              <div key={slug} className="sheet-item">
                <h3>
                  {project.name} <span>{project.live ? <a href={project.live}>{short(project.live)}</a> : project.status}</span>
                </h3>
                <ul>
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <section>
          <h2>Education</h2>
          <div className="sheet-item">
            <h3>
              {PROFILE.school} <span>{PROFILE.schoolDates}</span>
            </h3>
            <p>{PROFILE.course}</p>
          </div>
        </section>
      </article>
    </div>
  );
}
