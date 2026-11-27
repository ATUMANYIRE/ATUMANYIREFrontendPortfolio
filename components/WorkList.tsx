"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ALL_PROJECTS, CASE_STUDIES } from "@/data/projects";
import { PreviewButton } from "./Actions";
import { Shot } from "./Frames";

/** giant rows. A preview swings along behind the mouse; click a row to open it. */
export default function WorkList() {
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(0);
  const float = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0, cx: 0, cy: 0 });

  // the preview only needs animating while the mouse is over a closed row
  const floating = hover !== null && hover !== open;
  useEffect(() => {
    if (!floating) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = mouse.current;
    Object.assign(m, { cx: m.x, cy: m.y });
    let frame = 0;
    const loop = () => {
      const dx = m.x - m.cx;
      m.cx += dx * 0.14;
      m.cy += (m.y - m.cy) * 0.14;
      if (float.current) float.current.style.transform = `translate(${m.cx}px, ${m.cy}px) translate(-50%, -50%) rotate(${still ? 0 : Math.max(-14, Math.min(14, dx * 0.06))}deg)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [floating]);

  return (
    <div
      className="rows"
      onPointerMove={(e) => {
        // kept inside the window, to the right of the mouse when there is room
        mouse.current.x = Math.min(e.clientX + 230, window.innerWidth - 230);
        mouse.current.y = e.clientY;
      }}
      onPointerLeave={() => setHover(null)}
    >
      {ALL_PROJECTS.map((project, i) => {
        const study = CASE_STUDIES.find((c) => c.slug === project.slug);
        return (
          <article key={project.slug} className="row" data-open={open === i}>
            <h3>
              <button
                type="button"
                className="row-head"
                aria-expanded={open === i}
                aria-controls={`row-${project.slug}`}
                onClick={() => setOpen(open === i ? null : i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="row-number">{String(i + 1).padStart(2, "0")}</span>
                <span className="row-name display">{project.name}</span>
                <span className="row-type">
                  {project.type} · {project.status}
                </span>
                <span aria-hidden className="row-sign">
                  +
                </span>
              </button>
            </h3>
            <div id={`row-${project.slug}`} className="fold" inert={open !== i}>
              <div>
                <div className="detail">
                  <Shot src={project.image} alt={`${project.name} screenshot`} sizes="(max-width: 959px) 92vw, 57vw" priority={i === 0} />
                  <div>
                    <p className="detail-summary">{project.summary}</p>
                    {study && (
                      <>
                        <p className="kicker mt-4">My role: {study.role}</p>
                        <ul className="ruled mt-4">
                          {study.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    <ul className="tags mt-5">
                      {project.stack.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-3">
                      {study && (
                        <Link href={`/work/${project.slug}`} className="btn btn-solid btn-small">
                          Case study →
                        </Link>
                      )}
                      {project.live && (
                        <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-small">
                          Live site ↗
                        </a>
                      )}
                      <PreviewButton slug={project.slug} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      <div ref={float} aria-hidden className="float" data-on={floating}>
        {ALL_PROJECTS.map((project, i) => (
          <Image key={project.slug} src={project.image} alt="" fill sizes="420px" quality={90} className="object-cover object-top" style={{ opacity: hover === i ? 1 : 0 }} />
        ))}
      </div>
    </div>
  );
}
