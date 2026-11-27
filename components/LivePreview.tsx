"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { openPreview, usePreview } from "@/lib/preview";
import { domain } from "./Frames";

const DEVICES = {
  desktop: { label: "Desktop", width: 1440, height: 900 },
  tablet: { label: "Tablet", width: 820, height: 1180 },
  phone: { label: "Phone", width: 390, height: 844 },
};
type Device = keyof typeof DEVICES;

function Viewer({ project }: { project: Project }) {
  const area = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>(() => (window.innerWidth < 768 && (project.embed || project.phone) ? "phone" : "desktop"));
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSpace({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  const options: Device[] = project.embed ? ["desktop", "tablet", "phone"] : project.phone ? ["desktop", "phone"] : ["desktop"];
  const size = DEVICES[device];
  // the page is laid out at the real device size, then shrunk to fit this window
  const edge = device === "desktop" ? 2 : 16;
  const scale = Math.min((space.width - edge) / size.width, (space.height - edge) / size.height, 1);
  const still = device === "phone" && project.phone ? project.phone : project.image;

  return (
    <>
      <header className="viewer-head">
        <div className="min-w-0">
          <h2 className="truncate font-black uppercase">{project.name}</h2>
          <p className="truncate text-xs font-semibold">{domain(project)}</p>
        </div>
        <div role="group" aria-label="Screen size" className="segmented">
          {options.map((key) => (
            <button key={key} type="button" aria-pressed={device === key} onClick={() => setDevice(key)}>
              {DEVICES[key].label}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-small max-sm:!hidden">
              Open site ↗
            </a>
          )}
          <button type="button" autoFocus className="btn btn-solid btn-small" onClick={() => openPreview(null)}>
            Close
          </button>
        </div>
      </header>

      <div ref={area} className="viewer-area">
        {scale > 0 && (
          <div className={`device device-${device}`} style={{ width: size.width * scale + edge, height: size.height * scale + edge }}>
            <div className="device-screen">
              {/* the screenshot shows through until the real site has painted over it */}
              {(!project.embed || !loaded) && <Image src={still} alt={project.embed ? "" : `${project.name} screenshot`} fill sizes="(max-width: 767px) 100vw, 1200px" quality={90} className="object-cover object-top" />}
              {project.embed && (
                <>
                  <iframe
                    src={project.live}
                    title={`${project.name} live preview`}
                    // enough for the site to work, without letting it steer this page
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                    onLoad={() => setLoaded(true)}
                    style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}
                  />
                  {!loaded && (
                    <span className="loading-note" role="status">
                      <i /> Loading the live site
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="viewer-note">
        {project.embed
          ? "This is the real site. Scroll and click inside it."
          : project.live
            ? "This site doesn't allow being shown inside other pages, so these are screenshots."
            : "This project isn't online yet, so these are screenshots."}
        {project.live && (
          <a href={project.live} target="_blank" rel="noreferrer" className="ml-2 underline sm:hidden">
            Open site ↗
          </a>
        )}
      </p>
    </>
  );
}

export default function LivePreview() {
  const project = usePreview();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!project) {
      dialog.current?.close();
      return;
    }
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [project]);

  return (
    <dialog ref={dialog} className="viewer" aria-label={project ? `${project.name} preview` : undefined} onClose={() => openPreview(null)}>
      {project && <Viewer key={project.slug} project={project} />}
    </dialog>
  );
}
