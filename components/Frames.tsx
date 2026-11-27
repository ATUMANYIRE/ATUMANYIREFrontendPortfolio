import Image from "next/image";
import type { Project } from "@/data/projects";

export const domain = (project: Project) => (project.live ? new URL(project.live).hostname : "Not online yet");

/** a screenshot pasted up like a print, with a hard shadow */
export function Shot({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  return (
    <span className="shot">
      <Image src={src} alt={alt} fill sizes={sizes} quality={90} loading={priority ? "eager" : "lazy"} className="object-cover object-top" />
    </span>
  );
}

export function Phone({ project }: { project: Project }) {
  return (
    <div className="phone">
      <span>
        <Image src={project.phone!} alt={`${project.name} on a phone`} fill sizes="(max-width: 767px) 24vw, 240px" quality={90} className="object-cover object-top" />
      </span>
    </div>
  );
}
