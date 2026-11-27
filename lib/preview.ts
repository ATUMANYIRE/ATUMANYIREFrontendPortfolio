"use client";

import { useSyncExternalStore } from "react";
import type { Project } from "@/data/projects";

// any section can open the live preview window without passing props through the page
let current: Project | null = null;
const listeners = new Set<() => void>();

export function openPreview(project: Project | null) {
  current = project;
  listeners.forEach((notify) => notify());
}

export function usePreview() {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => current,
    () => null,
  );
}
