"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import {
  GoldHorizonBeam,
  PerspectiveStageReveal,
  usePrefersReducedMotion,
} from "@/components/fx/ChapterTransition";
import { BookSpineShelf } from "@/components/shelf/BookSpineShelf";
import type { GitHubSnapshot } from "@/content/fallback-snapshot";

export function VolumesMonograph({ github }: { github: GitHubSnapshot }) {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress: headerProgress } = useScroll({
    target: headerRef,
    offset: ["start 0.95", "start 0.48"],
  });

  const leftHeadX = useTransform(headerProgress, [0, 1], [-36, 0]);
  const rightSubX = useTransform(headerProgress, [0, 1], [36, 0]);

  return (
    <section
      id="work"
      className="diagonal-axis relative overflow-x-clip bg-crimson py-20 text-cream sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Scroll-Scrubbed Opposing Split Horizon Header */}
        <div
          ref={headerRef}
          className="flex flex-wrap items-end justify-between gap-6 pb-2"
        >
          <motion.div style={reduced ? undefined : { x: leftHeadX }}>
            <p className="font-mono text-xs font-bold tracking-[0.16em] text-gold uppercase">
              CHAPTER III // SHIPPED CODEBASE ARCHIVE
            </p>
            <h2 className="mt-2 font-serif text-4xl font-bold tracking-tight text-cream sm:text-5xl lg:text-6xl">
              Shipped Codebase{" "}
              <span className="italic font-normal text-gold">Spine</span>
            </h2>
          </motion.div>

          <motion.p
            style={reduced ? undefined : { x: rightSubX }}
            className="max-w-md font-mono text-xs leading-relaxed text-cream/80"
          >
            Glide across or select any volume on the rack to turn its architecture spread
            in place — zero layout shift across volumes.
          </motion.p>
        </div>

        <GoldHorizonBeam className="mt-4 mb-2" />

        {/* Crimson-Gold Framed Book Spine Shelf wrapped in PerspectiveStageReveal */}
        <PerspectiveStageReveal className="mt-8">
          <div className="relative border border-gold/60 bg-oxblood p-1.5 text-ink shadow-[0_24px_60px_rgba(18,16,16,0.5)] sm:p-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-20 h-2 w-2 border-t border-l border-gold"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 z-20 h-2 w-2 border-t border-r border-gold"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 z-20 h-2 w-2 border-b border-l border-gold"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 z-20 h-2 w-2 border-r border-b border-gold"
            />
            <div className="border border-gold/40 bg-parchment">
              <BookSpineShelf github={github} embedded />
            </div>
          </div>
        </PerspectiveStageReveal>
      </div>
    </section>
  );
}
