"use client";

import {
  ArrowUpRight,
  Award,
  Building2,
  ChevronDown,
  GraduationCap,
  Mail,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import { CAREER_LEDGER, CERTIFICATIONS, SITE_META } from "@/content/facts";

type CareerDrawerProps = {
  open: boolean;
  onClose: () => void;
  onPanelEnter?: () => void;
  onPanelLeave?: () => void;
};

type FolioFilter = "all" | "emergent" | "rayvector" | "credentials";

const FILTER_TABS: Array<{ id: FolioFilter; label: string }> = [
  { id: "all", label: "All Records" },
  { id: "emergent", label: "Emergent" },
  { id: "rayvector", label: "Rayvector" },
  { id: "credentials", label: "Timeline & Certs" },
];

function GoldCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-2 w-2 border-t-2 border-l-2 border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-2 w-2 border-t-2 border-r-2 border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-2 w-2 border-r-2 border-b-2 border-gold"
      />
    </>
  );
}

function RubricBullet({
  bullet,
  accentClass = "text-crimson",
}: {
  bullet: string;
  accentClass?: string;
}) {
  const sepIdx = bullet.indexOf(" — ");
  if (sepIdx === -1) {
    return (
      <span className="font-serif text-[16px] leading-[1.36] text-ink/90">
        {bullet}
      </span>
    );
  }
  const rubric = bullet.slice(0, sepIdx);
  const body = bullet.slice(sepIdx + 3);
  return (
    <span className="block">
      <span
        className={`mr-2 inline-block font-mono text-[10.5px] font-bold tracking-[0.12em] uppercase ${accentClass}`}
      >
        {rubric}
      </span>
      <span className="font-serif text-[16px] leading-[1.36] text-ink/92">
        {body}
      </span>
    </span>
  );
}

export function CareerDrawer({
  open,
  onClose,
  onPanelEnter,
  onPanelLeave,
}: CareerDrawerProps) {
  const reduced = usePrefersReducedMotion();
  const [filter, setFilter] = useState<FolioFilter>("all");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    emergent: true,
    rayvector: true,
  });

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const emergentRole = CAREER_LEDGER.find((r) => r.id === "emergent");
  const rayvectorFtRole = CAREER_LEDGER.find((r) => r.id === "rayvector-ft");
  const rayvectorInternRole = CAREER_LEDGER.find(
    (r) => r.id === "rayvector-intern",
  );
  const timelineRows = CAREER_LEDGER.filter((r) => r.timelineOnly);

  const showEmergent = filter === "all" || filter === "emergent";
  const showRayvector = filter === "all" || filter === "rayvector";
  const showCredentials = filter === "all" || filter === "credentials";

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="career-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Roles, Career Chronicle and Credentials Folio"
          onClick={onClose}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.24, ease: "easeOut" }}
          style={{ perspective: "1200px" }}
          className="fixed inset-x-0 top-12 bottom-0 z-50 flex justify-end bg-ink/82 backdrop-blur-sm sm:top-14"
        >
          <motion.aside
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={onPanelEnter}
            onMouseLeave={onPanelLeave}
            initial={reduced ? { opacity: 0 } : { x: "100%", rotateY: -8 }}
            animate={reduced ? { opacity: 1 } : { x: 0, rotateY: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%", rotateY: -6 }}
            transition={
              reduced
                ? { duration: 0.01 }
                : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
            }
            style={{ perspective: "1200px", transformOrigin: "right center" }}
            className="relative flex h-full w-full max-w-2xl flex-col border-l-2 border-gold bg-cream text-ink shadow-[-24px_0_70px_rgba(0,0,0,0.6)] will-change-transform"
          >
            {/* Crimson Renaissance Folio Header */}
            <div className="relative shrink-0 border-b-2 border-ink bg-crimson px-5 py-5 text-cream sm:px-7">
              <GoldCorners />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-gold uppercase">
                    ROLES FOLIO // EXPERIENCE &amp; CREDENTIALS
                  </p>
                  <h2 className="mt-1 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                    Roles, Systems &amp;{" "}
                    <span className="italic font-normal text-gold">
                      Credentials
                    </span>
                  </h2>
                  <p className="mt-1.5 font-mono text-[11px] text-cream/80">
                    {SITE_META.positioning} · {SITE_META.location}
                  </p>
                </div>

                <ArchButton
                  onClick={onClose}
                  variant="ink"
                  size="xs"
                  ariaLabel="Close Roles Folio"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>CLOSE</span>
                </ArchButton>
              </div>

              {/* Interactive Folio Ledger Filter Tabs */}
              <div
                className="mt-4 flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="Filter career ledger"
              >
                {FILTER_TABS.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <ArchButton
                      key={tab.id}
                      role="tab"
                      ariaSelected={active}
                      onClick={() => setFilter(tab.id)}
                      variant={active ? "gold" : "ghost"}
                      size="xs"
                      active={active}
                    >
                      <span>{tab.label}</span>
                    </ArchButton>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Archival Ledger Body */}
            <div className="paper-grain wagara-subtle flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {/* Employer Group 1: Emergent */}
              {showEmergent && emergentRole && (
                <article className="relative overflow-hidden border-2 border-ink bg-ivory p-5 shadow-[4px_4px_0_0_#7C1D1A]">
                  <div
                    aria-hidden="true"
                    className="pattern-manuscript pointer-events-none absolute inset-0 opacity-45"
                  />
                  <GoldCorners />
                  <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 border-b border-ink/15 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold text-crimson uppercase">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>{emergentRole.employer}</span>
                        <span className="text-ink/35">·</span>
                        <span className="text-ink/70">
                          {emergentRole.location}
                        </span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-bold tracking-tight text-ink sm:text-[1.65rem]">
                        {emergentRole.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="border border-crimson/40 bg-parchment px-2.5 py-1 font-mono text-[10.5px] font-semibold text-crimson">
                        {emergentRole.period}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleGroup("emergent")}
                        aria-expanded={expandedGroups.emergent}
                        aria-label="Toggle Emergent role details"
                        className="inline-flex h-7 w-7 items-center justify-center border border-ink/35 bg-cream text-ink transition-colors hover:border-crimson hover:bg-crimson hover:text-ivory"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            expandedGroups.emergent ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {emergentRole.hook && (
                    <p className="relative z-10 mt-3.5 border-l-2 border-vermilion pl-3 font-serif text-[17px] italic leading-snug text-crimson">
                      “{emergentRole.hook}”
                    </p>
                  )}

                  {emergentRole.domains && emergentRole.domains.length > 0 && (
                    <div className="relative z-10 mt-3 flex flex-wrap gap-1.5">
                      {emergentRole.domains.map((tag) => (
                        <span
                          key={tag}
                          className="border border-crimson/35 bg-parchment/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-crimson uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {expandedGroups.emergent && (
                    <ul className="relative z-10 mt-3.5 space-y-2.5">
                      {emergentRole.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 border border-gold bg-vermilion" />
                          <RubricBullet bullet={bullet} accentClass="text-vermilion" />
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              )}

              {/* Employer Group 2: Rayvector Technologies (Grouped Strictly by Employer) */}
              {showRayvector && (rayvectorFtRole || rayvectorInternRole) && (
                <article className="relative overflow-hidden border-2 border-ink bg-ivory p-5 shadow-[4px_4px_0_0_#121010]">
                  <div
                    aria-hidden="true"
                    className="pattern-manuscript pointer-events-none absolute inset-0 opacity-45"
                  />
                  <GoldCorners />
                  <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 border-b border-ink/15 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold text-vermilion uppercase">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>Rayvector Technologies</span>
                        <span className="text-ink/35">·</span>
                        <span className="text-ink/70">Bengaluru</span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-bold tracking-tight text-ink sm:text-[1.65rem]">
                        Backend &amp; Migration Engineering
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="border border-ink/35 bg-parchment px-2.5 py-1 font-mono text-[10.5px] font-semibold text-ink">
                        May 2025 – Jul 2026
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleGroup("rayvector")}
                        aria-expanded={expandedGroups.rayvector}
                        aria-label="Toggle Rayvector role details"
                        className="inline-flex h-7 w-7 items-center justify-center border border-ink/35 bg-cream text-ink transition-colors hover:border-crimson hover:bg-crimson hover:text-ivory"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            expandedGroups.rayvector ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {rayvectorFtRole && (
                    <div className="relative z-10 mt-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-mono text-xs font-bold tracking-wider text-crimson uppercase">
                          {rayvectorFtRole.title}
                        </h4>
                        <span className="font-mono text-[10.5px] text-ink/70">
                          {rayvectorFtRole.period}
                        </span>
                      </div>

                      {rayvectorFtRole.hook && (
                        <p className="mt-2.5 border-l-2 border-gold pl-3 font-serif text-[17px] italic leading-snug text-crimson">
                          “{rayvectorFtRole.hook}”
                        </p>
                      )}

                      {rayvectorFtRole.domains && rayvectorFtRole.domains.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {rayvectorFtRole.domains.map((tag) => (
                            <span
                              key={tag}
                              className="border border-bronze/40 bg-parchment/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-bronze uppercase"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {expandedGroups.rayvector && (
                        <ul className="mt-3.5 space-y-2.5">
                          {rayvectorFtRole.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 border border-gold bg-ink" />
                              <RubricBullet bullet={bullet} accentClass="text-crimson" />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {rayvectorInternRole && (
                    <div className="relative z-10 mt-4 border-t border-ink/15 pt-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-mono text-xs font-bold tracking-wider text-ink uppercase">
                          {rayvectorInternRole.title}
                        </h4>
                        <span className="font-mono text-[10.5px] text-ink/70">
                          {rayvectorInternRole.period}
                        </span>
                      </div>

                      {expandedGroups.rayvector && (
                        <ul className="mt-2.5 space-y-2">
                          {rayvectorInternRole.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 border border-gold bg-ink" />
                              <RubricBullet bullet={bullet} accentClass="text-bronze" />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              )}

              {/* Prior Timeline (Sambin strictly timeline-only, zero bullets) + Education */}
              {showCredentials && (
                <>
                  <div className="relative border-2 border-ink bg-ivory p-5">
                    <GoldCorners />
                    <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] text-crimson uppercase">
                      <GraduationCap className="h-4 w-4" />
                      <span>Prior Timeline &amp; Education</span>
                    </div>

                    <div className="mt-3.5 space-y-3">
                      {timelineRows.map((row) => (
                        <div
                          key={row.id}
                          className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/15 pb-3 last:border-b-0 last:pb-0"
                        >
                          <div>
                            <p className="font-serif text-base font-bold text-ink">
                              {row.employer}
                            </p>
                            <p className="font-serif text-sm italic text-ink/80">{row.title}</p>
                          </div>
                          <span className="font-mono text-[11px] font-medium text-crimson">
                            {row.period}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verified 2026 Certifications */}
                  <div className="relative border-2 border-ink bg-ivory p-5">
                    <GoldCorners />
                    <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] text-vermilion uppercase">
                      <Award className="h-4 w-4" />
                      <span>Verified 2026 Certifications</span>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      {CERTIFICATIONS.map((cert) => (
                        <a
                          key={cert.id}
                          href={cert.verifyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-start justify-between gap-3 border border-ink/25 bg-cream p-3.5 transition-colors hover:border-vermilion"
                        >
                          <div>
                            <p className="font-serif text-base font-bold text-ink group-hover:text-vermilion">
                              {cert.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-ink/70">
                              {cert.issuer} · {cert.badge} · {cert.date}
                            </p>
                          </div>
                          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-ink/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion" />
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Carbon Ink Drawer Footer with Corner-Bracket Social Plates */}
            <div className="shrink-0 border-t-2 border-gold/45 bg-ink px-5 py-4 text-cream sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <ArchButton
                  href={SITE_META.links.email}
                  variant="crimson"
                  size="xs"
                >
                  <Mail className="h-3 w-3" />
                  <span>Email</span>
                </ArchButton>

                <div className="flex flex-wrap items-center gap-2">
                  <ArchButton
                    href={SITE_META.links.github}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                    size="xs"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="arch-arrow h-3 w-3" />
                  </ArchButton>

                  <ArchButton
                    href={SITE_META.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                    size="xs"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="arch-arrow h-3 w-3" />
                  </ArchButton>

                  <ArchButton
                    href={SITE_META.links.x}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                    size="xs"
                  >
                    <span>X</span>
                    <ArrowUpRight className="arch-arrow h-3 w-3" />
                  </ArchButton>
                </div>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
