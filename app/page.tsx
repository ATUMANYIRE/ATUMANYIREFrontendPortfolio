import Image from "next/image";
import Link from "next/link";
import Bands from "@/components/Bands";
import Fit from "@/components/Fit";
import Rise from "@/components/Rise";
import WorkList from "@/components/WorkList";
import { ALL_PROJECTS, EXPERIENCE, HIGHLIGHTS, PROFILE, SKILLS, TOOLS } from "@/data/projects";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap flex flex-1 flex-col">
          <h1 aria-label={`${PROFILE.name}, frontend developer`}>
            <Fit text="DARLEN" className="hero-name" />
          </h1>

          <div className="hero-grid">
            <p className="hero-role display">
              Frontend
              <br />
              developer
            </p>
            <p>I build websites and web apps with React, Next.js and TypeScript: from a 3D mine you scroll through to most of the server layer of a team-built marketplace.</p>
            <p>
              {PROFILE.city}
              <br />
              {PROFILE.timezone}
            </p>
            <a href="#contact" className="hero-open">
              Open to work
              <span aria-hidden>↘</span>
            </a>
          </div>

          <Link href="/work/jd-mining" className="hero-card">
            <span className="relative block aspect-[16/10]">
              <Image src="/img/jd-mining/rock-face.jpg" alt="A miner drilling in the 3D scene on the JD Mining Consulting website" fill sizes="(max-width: 639px) 92vw, 560px" quality={90} loading="eager" className="object-cover" />
            </span>
            <em>Client work · JD Mining · scroll-driven 3D</em>
          </Link>
        </div>

        <a href="#contact" className="stamp" aria-label="Open to work: get in touch">
          <svg viewBox="0 0 200 200" aria-hidden>
            <path id="stamp-ring" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1 -152 0" fill="none" />
            <text>
              <textPath href="#stamp-ring" textLength="474">
                OPEN TO WORK ● OPEN TO WORK ●
              </textPath>
            </text>
          </svg>
          <b aria-hidden>↗</b>
        </a>
      </section>

      <Bands />

      <section id="work" className="section">
        <div className="wrap">
          <h2 className="title display">
            Selected
            <br />
            work <sup>({ALL_PROJECTS.length})</sup>
          </h2>
          <WorkList />
        </div>
      </section>

      <section aria-label="In numbers" className="numbers">
        <div className="wrap">
          <dl>
            {HIGHLIGHTS.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="display">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="about" className="section">
        <div className="wrap">
          <h2 className="kicker">About me</h2>
          <Rise>
            <p className="statement display">
              I work where the <mark>interface</mark> meets <mark>real data</mark>.
            </p>
          </Rise>
          <div className="about-more">
            <div className="space-y-5 text-xl leading-relaxed font-medium md:text-2xl md:leading-relaxed">
              <p>
                I&apos;m a frontend developer in Kigali. I&apos;ve studied {PROFILE.course} at {PROFILE.school} since 2024, and I take on freelance work alongside it.
              </p>
              <p>My recent work covers signing in, forms, business rules and several languages. I also build visual front ends, from photo-led websites to 3D scenes.</p>
            </div>
            <dl className="facts self-start">
              {[
                ["Based in", PROFILE.city],
                ["Focus", "Frontend development"],
                ["Main tools", "React, Next.js, TypeScript"],
                ["Time zone", PROFILE.timezone],
                ["Right now", "Open to work"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="experience" className="section red-block">
        <div className="wrap">
          <h2 className="title display">Experience</h2>
          <ol className="jobs">
            {EXPERIENCE.map((job) => (
              <li key={job.title} className="job">
                <p className="job-when">{job.dates || job.place}</p>
                <div>
                  <h3 className="display">{job.title}</h3>
                  <ul className="ruled mt-5">
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li className="job">
              <p className="job-when">{PROFILE.schoolDates}</p>
              <div>
                <h3 className="display">{PROFILE.school}</h3>
                <p className="mt-3 text-lg font-semibold">{PROFILE.course}</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="skills" className="section">
        <div className="wrap">
          <h2 className="title display">Skills</h2>
          <div className="skills">
            {SKILLS.map(([group, items]) => (
              <div key={group}>
                <h3>{group}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-7 font-semibold">
            <span className="kicker mr-3">Also in my toolkit</span>
            {TOOLS.join(", ")}
          </p>
        </div>
      </section>
    </>
  );
}
