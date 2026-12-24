"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import {
  ARCHIVE_VOLUMES,
  formatMonth,
  timelinePosition,
  type ArchiveVolume,
} from "@/content/archive";
import type { GitHubSnapshot } from "@/content/fallback-snapshot";
import type { BookArc } from "@/three/books/arc";

const START_INDEX = Math.max(
  0,
  ARCHIVE_VOLUMES.findIndex((v) => v.id === "rasputin-loop"),
);
const YEARS = ["2024-07", "2025-01", "2025-07", "2026-01", "2026-07"];

export function BookArchive({ github }: { github: GitHubSnapshot }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const arcRef = useRef<BookArc | null>(null);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [index, setIndex] = useState(START_INDEX);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "ready" | "unavailable">("idle");
  const reduced = usePrefersReducedMotion();
  const volume = ARCHIVE_VOLUMES[index];

  const openVolume = useCallback(() => {
    setOpen(true);
    arcRef.current?.setOpen(true);
  }, []);
  const closeVolume = useCallback(() => {
    setOpen(false);
    arcRef.current?.setOpen(false);
    openButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const host = stageRef.current;
    if (!section || !host) return;
    const controller = new AbortController();
    let arc: BookArc | null = null;

    // Three.js and thirteen printed covers load only as the shelf approaches.
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        approach.disconnect();
        import("@/three/books/arc")
          .then(({ mountBookArc }) =>
            mountBookArc(
              host,
              ARCHIVE_VOLUMES,
              START_INDEX,
              {
                onSelect: setIndex,
                onActivate: openVolume,
                onReady: () => setStatus("ready"),
              },
              controller.signal,
            ),
          )
          .then((mounted) => {
            if (controller.signal.aborted) mounted?.dispose();
            else arcRef.current = arc = mounted;
          })
          .catch(() => {
            if (!controller.signal.aborted) setStatus("unavailable");
          });
      },
      { rootMargin: "1000px" },
    );
    approach.observe(section);

    return () => {
      controller.abort();
      approach.disconnect();
      arc?.dispose();
      arcRef.current = null;
    };
  }, [openVolume]);

  useEffect(() => {
    if (open) closeButtonRef.current?.focus({ preventScroll: true });
  }, [open]);

  const step = (delta: number) => {
    if (arcRef.current) arcRef.current.step(delta);
    else setIndex((i) => (i + delta + ARCHIVE_VOLUMES.length) % ARCHIVE_VOLUMES.length);
  };
  const goTo = (next: number) => {
    if (open) closeVolume();
    if (arcRef.current) arcRef.current.goTo(next);
    else setIndex(next);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      closeVolume();
    } else if (!open && e.key === "ArrowRight") step(1);
    else if (!open && e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      onKeyDown={onKeyDown}
      aria-label="Shipped codebase archive"
      className="relative isolate overflow-hidden bg-parchment text-crimson"
    >
      <span aria-hidden="true" className={`shelf-glyphs left-[1.5vw] ${open ? "opacity-25" : ""}`}>
        書庫
      </span>
      <span aria-hidden="true" className={`shelf-glyphs right-[1.5vw] ${open ? "opacity-0" : ""}`}>
        の記録
      </span>

      <div className="relative mx-auto flex h-[max(660px,100svh)] max-h-[1080px] w-full max-w-[1680px] flex-col px-5 pt-[76px] pb-6 sm:px-10 sm:pt-[88px]">
        <header
          className={`relative z-10 flex items-start justify-between gap-6 transition-opacity duration-500 ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
        >
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.16em] uppercase">Chapter III</p>
            <h2 className="mt-1 font-serif text-3xl leading-none font-bold text-ink sm:text-5xl">
              The Shipped <span className="font-semibold text-crimson italic">Archive</span>
            </h2>
          </div>
          <p className="hidden max-w-[270px] text-right text-sm leading-relaxed text-ink/75 sm:block">
            {ARCHIVE_VOLUMES.length} repositories, each in its own binding. Drag the shelf, pull a spine, then open the cover.
          </p>
        </header>

        <div ref={stageRef} className="absolute inset-x-0 top-0 bottom-[92px] sm:bottom-[104px]" />
        {status === "unavailable" && <FlatCover volume={volume} />}

        <AnimatePresence>
          {open && (
            <OpenVolume
              key={volume.id}
              volume={volume}
              github={github}
              reduced={reduced}
              onClose={closeVolume}
              closeRef={closeButtonRef}
            />
          )}
        </AnimatePresence>

        <div
          className={`relative z-10 mt-auto flex flex-col items-center text-center transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
          inert={open}
        >
          <div className="flex w-full max-w-xl items-center justify-between gap-3">
            <button type="button" onClick={() => step(-1)} aria-label="Previous volume" className="shelf-arrow">
              <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <div className="relative h-[44px] min-w-0 flex-1 overflow-hidden sm:h-[56px]" aria-live="polite">
              <AnimatePresence initial={false}>
                <motion.p
                  key={volume.id}
                  initial={reduced ? { opacity: 0 } : { y: "105%" }}
                  animate={reduced ? { opacity: 1 } : { y: "0%" }}
                  exit={reduced ? { opacity: 0 } : { y: "-105%" }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 truncate font-serif text-[2rem] leading-[1.25] font-bold sm:text-[2.75rem]"
                >
                  {volume.title}
                </motion.p>
              </AnimatePresence>
            </div>
            <button type="button" onClick={() => step(1)} aria-label="Next volume" className="shelf-arrow">
              <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
          <p className="mt-0.5 max-w-md text-sm text-ink/80">{volume.headline}</p>
          <button
            ref={openButtonRef}
            type="button"
            onClick={openVolume}
            className="mt-2.5 border-b border-crimson pb-0.5 font-mono text-xs font-bold text-crimson transition-colors hover:border-vermilion hover:text-vermilion"
          >
            Open this volume
          </button>
        </div>

        <Timeline index={index} onSelect={goTo} dimmed={open} />
      </div>
    </section>
  );
}

function Timeline({ index, onSelect, dimmed }: { index: number; onSelect: (i: number) => void; dimmed: boolean }) {
  const current = ARCHIVE_VOLUMES[index];
  // Repositories started in the same month share a tick; fan them out so each stays clickable.
  const siblings = (i: number) =>
    ARCHIVE_VOLUMES.slice(0, i).filter((v) => v.started === ARCHIVE_VOLUMES[i].started).length;

  return (
    <div
      className={`relative z-10 mt-5 h-[52px] w-full transition-opacity duration-500 ${dimmed ? "opacity-35" : ""}`}
      inert={dimmed}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-[13px] h-px bg-crimson/60" />
      <div aria-hidden="true" className="absolute inset-x-0 top-[9px] flex justify-between">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className={`w-px bg-crimson/60 ${i % 6 === 0 ? "h-[9px]" : "mt-[2px] h-[5px]"}`} />
        ))}
      </div>
      {YEARS.map((month) => (
        <span
          key={month}
          aria-hidden="true"
          className="absolute top-[28px] font-mono text-[11px] text-crimson first-of-type:translate-x-0"
          style={{ left: `${timelinePosition(month) * 100}%`, transform: month === YEARS[0] ? "none" : "translateX(-50%)" }}
        >
          {month.endsWith("01") ? month.slice(0, 4) : formatMonth(month)}
        </span>
      ))}
      {ARCHIVE_VOLUMES.map((v, i) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`${v.title}, ${formatMonth(v.started)}`}
          aria-current={i === index}
          className="group absolute top-0 flex h-[26px] w-[18px] -translate-x-1/2 items-center justify-center"
          style={{ left: `calc(${timelinePosition(v.started) * 100}% + ${siblings(i) * 14}px)` }}
        >
          <span
            className={`block rounded-full transition-all duration-300 ${
              i === index ? "h-3 w-3 bg-vermilion" : "h-[7px] w-[7px] bg-crimson group-hover:scale-150"
            }`}
          />
        </button>
      ))}
      <span className="sr-only">
        Selected: {current.title}, started {formatMonth(current.started)}
      </span>
    </div>
  );
}

function OpenVolume({
  volume,
  github,
  reduced,
  onClose,
  closeRef,
}: {
  volume: ArchiveVolume;
  github: GitHubSnapshot;
  reduced: boolean;
  onClose: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const repo = github.repoMap[volume.repoName];
  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <motion.article
      role="dialog"
      aria-label={volume.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.18 } }}
      transition={{ duration: 0.3, delay: reduced ? 0 : 0.25 }}
      data-lenis-prevent
      className="absolute inset-x-5 top-[50%] sm:max-lg:inset-x-16 bottom-[84px] z-20 overflow-y-auto text-ink lg:landscape:inset-x-auto lg:landscape:top-[84px] lg:landscape:right-[6vw] lg:landscape:bottom-[104px] lg:landscape:flex lg:landscape:w-[42%] lg:landscape:max-w-[560px] lg:landscape:flex-col lg:landscape:justify-center"
    >
      <motion.p {...rise(0.3)} className="font-mono text-[11px] font-bold tracking-[0.12em] text-crimson uppercase">
        {volume.domain} · {formatMonth(volume.started)}
      </motion.p>
      <motion.h3 {...rise(0.36)} className="mt-2 pr-10 font-serif text-4xl leading-[1.02] font-bold sm:text-5xl xl:text-6xl">
        {volume.title}
      </motion.h3>
      <motion.p {...rise(0.42)} className="mt-2 font-serif text-xl font-semibold text-crimson italic sm:text-2xl">
        {volume.headline}
      </motion.p>
      <motion.p {...rise(0.48)} className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink/85">
        {volume.summary}
      </motion.p>
      <motion.ul {...rise(0.54)} className="mt-4 divide-y divide-ink/15 border-y border-ink/15 text-sm leading-snug text-ink/85">
        {volume.points.map((point) => (
          <li key={point} className="py-2.5">
            {point}
          </li>
        ))}
      </motion.ul>
      <motion.p {...rise(0.6)} className="mt-3 font-mono text-xs leading-relaxed text-ink/75">
        {volume.stack.join(", ")}
      </motion.p>
      <motion.div {...rise(0.66)} className="mt-5 flex flex-wrap items-center gap-3 pb-2">
        <ArchButton href={volume.repoUrl} target="_blank" rel="noreferrer" variant="crimson" size="md">
          <span>Read the source</span>
          <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
        </ArchButton>
        {volume.liveUrl && (
          <ArchButton href={volume.liveUrl} target="_blank" rel="noreferrer" variant="outline-ink" size="md">
            <span>Visit the site</span>
            <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
          </ArchButton>
        )}
        {repo && (
          <span className="inline-flex items-center gap-2 font-mono text-xs text-ink/70">
            {repo.stars > 0 && (
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-bronze" aria-label="Stars" />
                {repo.stars}
              </span>
            )}
            <span>Last push {formatMonth(repo.pushedAt.slice(0, 7))}</span>
          </span>
        )}
      </motion.div>
      {volume.note && (
        <motion.p {...rise(0.7)} className="mt-1 font-serif text-base text-ink/70 italic">
          {volume.note}
        </motion.p>
      )}
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close volume"
        className="absolute top-0 right-0 inline-flex h-10 w-10 items-center justify-center border border-crimson bg-parchment text-crimson transition-colors hover:bg-crimson hover:text-ivory md:top-3"
      >
        <X className="h-5 w-5" strokeWidth={1.5} />
      </button>
    </motion.article>
  );
}

/** Shown when the browser has no WebGL: same content, no depth. */
function FlatCover({ volume }: { volume: ArchiveVolume }) {
  return (
    <div className="relative z-0 mx-auto mt-6 flex min-h-0 flex-1 items-center justify-center">
      <div
        className="flex aspect-[2/3] h-full max-h-[420px] flex-col justify-between p-6 shadow-2xl"
        style={{ backgroundColor: volume.cover.paper, color: volume.cover.ink }}
      >
        <p className="font-serif text-4xl font-bold">{volume.title}</p>
        <p className="font-mono text-xs">{formatMonth(volume.started)}</p>
      </div>
    </div>
  );
}
