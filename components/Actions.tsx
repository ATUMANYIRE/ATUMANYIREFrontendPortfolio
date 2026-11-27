"use client";

import { useEffect, useState } from "react";
import { ALL_PROJECTS, PROFILE } from "@/data/projects";
import { openPreview } from "@/lib/preview";

/** opens a project in the on-page preview window */
export function PreviewButton({ slug, className = "btn btn-small" }: { slug: string; className?: string }) {
  const project = ALL_PROJECTS.find((p) => p.slug === slug)!;
  return (
    <button type="button" className={className} onClick={() => openPreview(project)}>
      {project.embed ? "Try on phone & tablet" : "View screens"}
    </button>
  );
}

export function CopyEmail({ className = "btn" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(id);
  }, [state]);

  const copy = () => {
    if (!navigator.clipboard) return setState("failed");
    navigator.clipboard.writeText(PROFILE.email).then(
      () => setState("copied"),
      () => setState("failed"),
    );
  };

  return (
    <button type="button" className={`copy-email ${className}`} onClick={copy}>
      <span aria-live="polite">{state === "copied" ? "Copied ✓" : state === "failed" ? "Select the address above" : "Copy email"}</span>
    </button>
  );
}

/** the time in Kigali, so an employer knows when you're awake */
export function KigaliClock() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kigali", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return <time>{time}</time>;
}
