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

  return (
    <nav
      aria-label="Chapter index"
      className="group/rail fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 py-12 pl-16 pr-3 xl:flex"
    >
      <div className="relative flex flex-col items-end gap-1.5 border border-gold/45 bg-ink/90 p-2 text-cream shadow-xl backdrop-blur-md">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 border-t border-l border-gold"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-1.5 w-1.5 border-r border-b border-gold"
        />
        <ul className="flex flex-col items-end gap-1.5">
          {CHAPTERS.map((chap) => {
            const active = activeId === chap.id;
            return (
              <li key={chap.id} className="flex justify-end">
                <a
                  href={`#${chap.id}`}
                  aria-label={`Chapter ${chap.numeral}: ${chap.label} — ${chap.tag}`}
                  aria-current={active ? "location" : undefined}
                  className={`group flex items-center justify-end border px-3 py-2.5 font-mono text-[10.5px] whitespace-nowrap transition-colors ${
                    active
                      ? "border-gold/75 bg-crimson font-bold text-ivory"
                      : "border-transparent text-cream/75 hover:border-gold/45 hover:bg-charcoal hover:text-cream"
                  }`}
                >
                  <span className="flex max-w-0 flex-col items-end overflow-hidden text-right opacity-0 transition-[max-width,opacity,margin] duration-200 ease-out group-hover/rail:mr-2.5 group-hover/rail:max-w-[200px] group-hover/rail:opacity-100 group-hover:mr-2.5 group-hover:max-w-[200px] group-hover:opacity-100 group-focus-visible:mr-2.5 group-focus-visible:max-w-[200px] group-focus-visible:opacity-100">
                    <span className="text-[10px] leading-tight font-bold tracking-[0.08em] text-ivory uppercase">
                      {chap.label}
                    </span>
                    <span className="text-[9px] leading-tight font-medium tracking-[0.05em] text-gold/90">
                      {chap.tag}
                    </span>
                  </span>
                  <span className="inline-flex min-w-[1.25rem] justify-center font-serif text-xs font-bold italic text-gold">
                    {chap.numeral}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`ml-1.5 h-1.5 w-1.5 shrink-0 transition-colors ${
                      active ? "bg-gold" : "bg-cream/25 group-hover:bg-vermilion"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
