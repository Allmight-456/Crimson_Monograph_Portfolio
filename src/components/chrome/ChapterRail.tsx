"use client";

import { useEffect, useState } from "react";
import { CHAPTERS, resolveActiveChapterId } from "@/lib/chapters";

export { CHAPTERS };

export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>("top");

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const entries = CHAPTERS.flatMap((c) => {
        const el = document.getElementById(c.id);
        return el ? [{ id: c.id, top: el.getBoundingClientRect().top }] : [];
      });

      if (entries.length === 0) return;
      const next = resolveActiveChapterId(entries, window.innerHeight);
      setActiveId((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // The rail floats over both dark and paper chapters, so its ink follows the page.
  const onPaper = activeId === "work" || activeId === "mind";

  return (
    <nav
      aria-label="Chapter index"
      className={`group/rail fixed top-1/2 right-0 z-30 hidden -translate-y-1/2 transition-colors duration-500 xl:block ${
        onPaper ? "text-crimson" : "text-cream"
      }`}
    >
      <ul className="flex flex-col items-end">
        {CHAPTERS.map((chap) => {
          const active = activeId === chap.id;
          return (
            <li key={chap.id}>
              <a
                href={`#${chap.id}`}
                aria-label={`Chapter ${chap.numeral}: ${chap.label}`}
                aria-current={active ? "location" : undefined}
                className="group flex h-9 items-center justify-end gap-2.5 pr-2 pl-6"
              >
                <span className="pointer-events-none translate-x-2 bg-ink px-2.5 py-1 text-xs font-medium whitespace-nowrap text-cream opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                  {chap.label}
                </span>
                <span
                  className={`font-serif text-sm font-bold italic transition-opacity duration-300 ${
                    active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {chap.numeral}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-px bg-current transition-[width,opacity] duration-300 ${
                    active ? "w-6 opacity-100" : "w-3 opacity-55 group-hover:w-6 group-hover:opacity-100"
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
