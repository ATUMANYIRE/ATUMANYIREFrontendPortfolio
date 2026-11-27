import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PreviewButton } from "@/components/Actions";
import { domain, Phone, Shot } from "@/components/Frames";
import Rise from "@/components/Rise";
import { CASE_STUDIES, PROFILE } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CASE_STUDIES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = CASE_STUDIES.find((p) => p.slug === slug);
  if (!project) return {};
  return { title: `${project.name} · ${PROFILE.name}`, description: project.summary };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const index = CASE_STUDIES.findIndex((p) => p.slug === slug);
  const project = CASE_STUDIES[index];
  if (!project) notFound();
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];

  const blocks = [
    { title: "The project", body: <p className="max-w-3xl text-xl leading-relaxed font-semibold md:text-2xl md:leading-relaxed">{project.overview}</p> },
    {
      title: project.builtTitle,
      body: (
        <>
          <ol className="steps max-w-3xl">
            {project.built.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <ul className="tags mt-8">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: "How it works",
      body: (
        <div className="notes">
          {project.notes.map((note) => (
            <div key={note.title} className="note">
              <h3>{note.title}</h3>
              <p>{note.text}</p>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <article>
      <header className="case-head">
        <div className="wrap">
          <Link href="/#work" className="link">
            ← All work
          </Link>
          <p className="kicker mt-10">
            {project.type} · {project.status}
          </p>
          <h1 className="case-title display">{project.name}</h1>
          <p className="case-summary">{project.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-solid">
                Visit live site ↗
              </a>
            )}
            <PreviewButton slug={project.slug} className="btn" />
          </div>
          <dl className="case-facts">
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{domain(project)}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="wrap case-cover">
        <Shot src={project.image} alt={`${project.name} on a computer`} sizes="(max-width: 1220px) 92vw, 1180px" priority />
        {project.phone && <Phone project={project} />}
      </div>

      <div className="wrap mt-24">
        {blocks.map((block, i) => (
          <Rise key={block.title}>
            <section className="case-block">
              <h2 className="case-block-title display">
                <small>0{i + 1}</small>
                {block.title}
              </h2>
              <div>{block.body}</div>
            </section>
          </Rise>
        ))}

        {project.shots.length > 0 && (
          <section className="case-block">
            <h2 className="case-block-title display">
              <small>0{blocks.length + 1}</small>
              Screens
            </h2>
            <div className="screens">
              {project.shots.map((shot) => (
                <Rise key={shot.src}>
                  <figure>
                    <Shot src={shot.src} alt={shot.caption} sizes="(max-width: 959px) 92vw, 1180px" />
                    <figcaption>{shot.caption}</figcaption>
                  </figure>
                </Rise>
              ))}
              {project.shotsNote && <p className="font-semibold">{project.shotsNote}</p>}
            </div>
          </section>
        )}
      </div>

      <Link href={`/work/${next.slug}`} className="next mt-10">
        <span className="wrap block">
          <span className="kicker">Next project · {next.type}</span>
          <strong className="display">{next.name} →</strong>
        </span>
      </Link>
    </article>
  );
}
