"use client";

import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import { SITE_META } from "@/content/facts";
import type { GitHubSnapshot } from "@/content/fallback-snapshot";

export function ColophonFooter({
  github,
  onOpenRoles,
}: {
  github: GitHubSnapshot;
  onOpenRoles: () => void;
}) {
  const [syncDrawerOpen, setSyncDrawerOpen] = useState(false);
  const reduced = usePrefersReducedMotion();

  return (
    <footer
      id="colophon"
      className="border-t-2 border-gold/40 bg-ink px-6 py-16 text-cream lg:px-10"
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-gold uppercase">
            COLOPHON // {SITE_META.location}
          </p>
          <p className="mt-2 font-serif text-4xl font-bold italic text-cream sm:text-5xl">
            “{SITE_META.motto}”
          </p>

          {/* Self-Drawing Antique Gold SVG Brush Underline */}
          <svg
            viewBox="0 0 340 16"
            className="mt-2 h-3.5 w-64 sm:w-80"
            aria-hidden="true"
          >
            <motion.path
              d="M 4 10 C 86 3, 198 13, 334 6"
              fill="none"
              stroke="#D4AF5A"
              strokeWidth="2.4"
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 font-mono text-xs text-cream/75">
            <span>{SITE_META.positioning}</span>

            <ArchButton onClick={onOpenRoles} variant="crimson" size="xs">
              <FileText className="h-3 w-3" />
              <span>ROLES &amp; CREDENTIALS</span>
            </ArchButton>

            <ArchButton
              onClick={() => setSyncDrawerOpen((o) => !o)}
              ariaExpanded={syncDrawerOpen}
              variant="ink"
              size="xs"
            >
              <span>FOLIO SYNC</span>
            </ArchButton>
          </div>

          {syncDrawerOpen && (
            <div className="mt-3 max-w-xl border border-gold/35 bg-charcoal px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-cream/85">
              Next.js 16 App Router · React 19 · Motion + GSAP + Lenis · Hourly
              GitHub ISR · Synced {github.syncedAt.slice(0, 10)} ({github.source})
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 font-mono text-xs">
          <ArchButton
            href={SITE_META.links.email}
            variant="crimson"
            size="sm"
            ariaLabel={`Email ${SITE_META.name}`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{SITE_META.links.emailDisplay}</span>
          </ArchButton>
          <ArchButton
            href={SITE_META.links.github}
            target="_blank"
            rel="noreferrer"
            variant="ghost"
            size="sm"
          >
            <span>GitHub</span>
            <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
          </ArchButton>
          <ArchButton
            href={SITE_META.links.linkedin}
            target="_blank"
            rel="noreferrer"
            variant="ghost"
            size="sm"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
          </ArchButton>
          <ArchButton
            href={SITE_META.links.x}
            target="_blank"
            rel="noreferrer"
            variant="ghost"
            size="sm"
          >
            <span>X</span>
            <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
          </ArchButton>
        </div>
      </div>
    </footer>
  );
}
