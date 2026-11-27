"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** lifts its children into view the first time they are scrolled to */
export default function Rise({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    // hidden only once JavaScript runs, so the content never depends on it
    el.dataset.in = "false";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.in = "true";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`rise ${className}`}>
      {children}
    </div>
  );
}
