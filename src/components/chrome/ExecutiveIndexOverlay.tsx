"use client";

import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import {
  CAREER_LEDGER,
  CERTIFICATIONS,
  FLAGSHIP_VOLUMES,
  LIVE_DEPLOYMENTS,
  SITE_META,
  TECH_STACK_GROUPS,
} from "@/content/facts";

type ExecutiveIndexOverlayProps = {
  open: boolean;
  onClose: () => void;
  onPanelEnter?: () => void;
  onPanelLeave?: () => void;
};

export function ExecutiveIndexOverlay({
  open,
  onClose,
  onPanelEnter,
  onPanelLeave,
}: ExecutiveIndexOverlayProps) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="executive-index-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="TL;DR Executive Brief"
          data-lenis-prevent
          onClick={onClose}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.22, ease: "easeOut" }}
          style={{ perspective: "1400px" }}
          className="fixed inset-x-0 top-12 bottom-0 z-50 overflow-y-auto bg-ink/86 px-4 pt-3 pb-6 backdrop-blur-sm sm:top-14 sm:px-6 sm:pt-4 sm:pb-6"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={onPanelEnter}
            onMouseLeave={onPanelLeave}
            initial={
              reduced
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.97, rotateX: 3 }
            }
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98, rotateX: 2 }
            }
            transition={{
              duration: reduced ? 0.01 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative mx-auto max-w-5xl border-2 border-gold/65 bg-cream text-ink shadow-2xl"
          >
        {/* Crimson Editorial Header Banner */}
        <div className="border-b-2 border-ink bg-crimson p-5 text-cream sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-gold uppercase">
                TL;DR // 30-SECOND EXECUTIVE BRIEF
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold sm:text-4xl">
                {SITE_META.name} —{" "}
                <span className="italic font-normal text-gold">{SITE_META.positioning}</span>
              </h2>
              <p className="mt-1.5 font-mono text-xs text-cream/80">
                {SITE_META.location} · Click empty backdrop or Esc to return
              </p>
            </div>

            <ArchButton onClick={onClose} variant="ink" size="sm">
              <X className="h-3.5 w-3.5" />
              <span>Back to Exhibition</span>
            </ArchButton>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Career Summary */}
            <div className="border border-ink/25 bg-ivory p-4">
              <h3 className="font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
                Experience &amp; Education
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                {CAREER_LEDGER.map((role) => (
                  <li
                    key={role.id}
                    className="flex flex-col border-b border-ink/10 pb-2 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-ink">{role.employer}</span>
                      <span className="font-mono text-[11px] text-ink/65">{role.period}</span>
                    </div>
                    <span className="text-xs text-ink/80">{role.title}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Verified Live Deployments */}
            <div className="border border-ink/25 bg-ivory p-4">
              <h3 className="font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
                Live Deployed Applications
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {LIVE_DEPLOYMENTS.map((app) => (
                  <li
                    key={app.id}
                    className="flex items-center justify-between gap-2 border-b border-ink/10 pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <span className="font-semibold text-ink">{app.name}</span>
                      <p className="text-xs text-ink/70">{app.tagline}</p>
                    </div>
                    <ArchButton
                      href={app.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      variant="outline-ink"
                      size="xs"
                      className="shrink-0"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="arch-arrow h-3 w-3" />
                    </ArchButton>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Flagship Repos */}
          <div className="mt-6 border border-ink/25 bg-ivory p-4">
            <h3 className="font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
              Flagship Codebases
            </h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {FLAGSHIP_VOLUMES.map((vol) => (
                <a
                  key={vol.id}
                  href={vol.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="riso-card border border-ink/25 bg-cream p-3"
                >
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-vermilion">
                    <span>{vol.domain}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </div>
                  <p className="mt-1 font-serif text-lg font-bold text-ink">{vol.title}</p>
                  <p className="mt-0.5 text-xs text-ink/75">{vol.headlineStat}</p>
                </a>
              ))}
            </div>
          </div>

          {/* Stack + Certs */}
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="border border-ink/25 bg-ivory p-4 md:col-span-2">
              <h3 className="font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
                Core Technical Stack
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {TECH_STACK_GROUPS.map((g) => (
                  <div key={g.id}>
                    <p className="font-mono text-[10.5px] font-bold text-ink/70 uppercase">
                      {g.label}
                    </p>
                    <p className="mt-0.5 text-xs text-ink/90">
                      {g.items.map((i) => i.name).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-ink/25 bg-ivory p-4">
              <h3 className="font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
                2026 Certifications
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.id}>
                    <a
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold underline decoration-gold/80 underline-offset-2 hover:text-vermilion"
                    >
                      {c.name}
                    </a>
                    <p className="font-mono text-[10.5px] text-ink/65">
                      {c.issuer} · {c.date}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-ink/15 pt-3 font-mono text-[11px]">
                <a href={SITE_META.links.github} target="_blank" rel="noreferrer" className="underline hover:text-vermilion">
                  GitHub
                </a>
                <a href={SITE_META.links.linkedin} target="_blank" rel="noreferrer" className="underline hover:text-vermilion">
                  LinkedIn
                </a>
                <a href={SITE_META.links.x} target="_blank" rel="noreferrer" className="underline hover:text-vermilion">
                  X
                </a>
                <a href={SITE_META.links.email} className="underline hover:text-vermilion">
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
