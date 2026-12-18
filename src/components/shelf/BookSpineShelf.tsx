"use client";

import { ArrowUpRight, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import { FLAGSHIP_VOLUMES } from "@/content/facts";
import type { GitHubSnapshot } from "@/content/fallback-snapshot";

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso.slice(0, 7);
  }
}

export function BookSpineShelf({
  github,
  embedded = false,
}: {
  github: GitHubSnapshot;
  embedded?: boolean;
}) {
  const [selectedId, setSelectedId] = useState(FLAGSHIP_VOLUMES[0].id);
  const reduced = usePrefersReducedMotion();
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => clearHoverTimer, []);

  const handleSpinePointerEnter = (
    e: ReactPointerEvent<HTMLButtonElement>,
    volId: string,
  ) => {
    if (e.pointerType !== "mouse") return;
    clearHoverTimer();
    if (volId === selectedId) return;
    hoverTimerRef.current = setTimeout(() => {
      setSelectedId(volId);
      hoverTimerRef.current = null;
    }, 110);
  };

  const handleSpinePointerLeave = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    clearHoverTimer();
  };

  const handleSpineClick = (volId: string) => {
    clearHoverTimer();
    setSelectedId(volId);
  };

  const current =
    FLAGSHIP_VOLUMES.find((v) => v.id === selectedId) ?? FLAGSHIP_VOLUMES[0];
  const liveRepo = github.repoMap[current.repoName];

  return (
    <div
      className={
        embedded
          ? "p-2 sm:p-4"
          : "relative border-b border-ink/15 bg-parchment py-16 text-ink sm:py-24"
      }
    >
      <div className={embedded ? "" : "mx-auto max-w-7xl px-6 lg:px-10"}>
        <div className="grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left: Equal-Width Non-Jittering Book Spines inside Fixed Height */}
          <div className="flex flex-col justify-between border-2 border-ink bg-cream p-4 sm:p-5 md:h-[340px] lg:h-[520px]">
            <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] text-ink/65">
              <span>HOVER OR TAP · FIXED-FRAME ARCHIVE</span>
              <span>01 — 06</span>
            </div>

            <div className="flex min-h-[250px] flex-1 items-end gap-2 overflow-x-auto border-b-4 border-ink px-1.5 pt-8 pb-0 sm:gap-2.5">
              {FLAGSHIP_VOLUMES.map((vol) => {
                const isSelected = vol.id === current.id;
                return (
                  <button
                    key={vol.id}
                    type="button"
                    onPointerEnter={(e) => handleSpinePointerEnter(e, vol.id)}
                    onPointerLeave={handleSpinePointerLeave}
                    onClick={() => handleSpineClick(vol.id)}
                    aria-pressed={isSelected}
                    className={`group relative flex h-[220px] min-w-[44px] flex-1 flex-col items-center justify-between border-2 border-ink px-1 py-3 text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[275px] lg:h-[310px] ${
                      isSelected
                        ? "-translate-y-5 shadow-[6px_14px_0_0_rgba(18,16,16,0.38)] ring-2 ring-gold"
                        : "opacity-85 hover:-translate-y-2 hover:opacity-100"
                    }`}
                    style={{
                      backgroundColor: vol.spineBg,
                      color: vol.spineInk,
                    }}
                  >
                    <span
                      className="h-2 w-full"
                      style={{ backgroundColor: vol.barColor }}
                    />
                    <span
                      className="font-mono text-[10.5px] font-bold tracking-wider uppercase"
                      style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                      {vol.repoName}
                    </span>
                    <span className="font-mono text-[9.5px] opacity-85">
                      {vol.number.replace("VOL. ", "")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-ink/75">
              <span>Zero-jump container · 3D page turn</span>
              <span className="font-bold text-crimson">
                {github.source === "github-live"
                  ? `Synced ${formatShortDate(github.syncedAt)}`
                  : "Curated Registry"}
              </span>
            </div>
          </div>

          {/* Right: Fixed-Height 3D Renaissance Page-Turn Spread (0px Outer Page Jump) */}
          <article
            style={{ perspective: "1200px" }}
            className="relative h-[645px] overflow-hidden border-2 border-ink bg-ivory p-5 sm:h-[600px] sm:p-6 md:h-[510px] lg:h-[520px]"
          >
            {/* Subtle left gutter spine shadow along binding hinge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-ink/12 via-ink/[0.04] to-transparent sm:w-6"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                style={{ transformOrigin: "left center" }}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, rotateY: -10, x: 18 }
                }
                animate={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: 1, rotateY: 0, x: 0 }
                }
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, rotateY: 8, x: -16 }
                }
                transition={
                  reduced
                    ? { duration: 0.01 }
                    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                }
                className="flex h-full flex-col justify-between overflow-y-auto pr-0.5 will-change-transform"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-vermilion uppercase">
                      {current.number} · {current.domain} · {current.year}
                    </span>
                    {liveRepo && (
                      <span className="inline-flex items-center gap-2 border border-ink/20 bg-cream px-2 py-0.5 font-mono text-[10px]">
                        {liveRepo.primaryLanguage && <span>{liveRepo.primaryLanguage}</span>}
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="h-3 w-3 text-bronze" />
                          {liveRepo.stars}
                        </span>
                        <span className="text-ink/60">
                          pushed {formatShortDate(liveRepo.pushedAt)}
                        </span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-[2.15rem]">
                    {current.title}
                  </h3>

                  <p className="mt-1.5 inline-block bg-crimson/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-crimson">
                    {current.headlineStat}
                  </p>

                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink/85 sm:text-sm">
                    {current.summary}
                  </p>

                  <div className="mt-4 border-t border-ink/15 pt-3">
                    <p className="font-mono text-[10px] font-bold tracking-wider text-ink/60 uppercase">
                      Engineering Invariants
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-snug text-ink/85">
                      {current.invariants.map((inv) => (
                        <li key={inv} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-vermilion" />
                          <span>{inv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-ink/15 pt-3">
                  {current.provenanceNote && (
                    <p className="font-mono text-[10.5px] text-ink/65 italic">
                      Provenance: {current.provenanceNote}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {current.stack.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="border border-ink/25 bg-cream px-2 py-0.5 font-mono text-[10px] font-medium text-ink"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <ArchButton
                      href={current.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      variant="outline-ink"
                      size="sm"
                    >
                      <span>Inspect GitHub Repo</span>
                      <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
                    </ArchButton>

                    {current.liveUrl && (
                      <ArchButton
                        href={current.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        variant="crimson"
                        size="sm"
                      >
                        <span>Live Deployment</span>
                        <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
                      </ArchButton>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </article>
        </div>
      </div>
    </div>
  );
}
