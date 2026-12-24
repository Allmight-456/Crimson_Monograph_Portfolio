"use client";

import { ArrowUpRight, Layers, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArchButton } from "@/components/ui/ArchButton";
import { SITE_META } from "@/content/facts";

type MastheadProps = {
  viewMode: "exhibition" | "index";
  onToggleView: (mode: "exhibition" | "index") => void;
  onIndexHoverStart?: () => void;
  onIndexHoverEnd?: () => void;
  rolesOpen: boolean;
  onToggleRoles: () => void;
  onRolesHoverStart?: () => void;
  onRolesHoverEnd?: () => void;
  blueprintOpen: boolean;
  blueprintPinned?: boolean;
  onToggleBlueprint: () => void;
  onBlueprintHoverStart?: () => void;
  onBlueprintHoverEnd?: () => void;
  syncedSource: "github-live" | "fallback";
};

export function Masthead({
  viewMode,
  onToggleView,
  onIndexHoverStart,
  onIndexHoverEnd,
  rolesOpen,
  onToggleRoles,
  onRolesHoverStart,
  onRolesHoverEnd,
  blueprintOpen,
  blueprintPinned,
  onToggleBlueprint,
  onBlueprintHoverStart,
  onBlueprintHoverEnd,
  syncedSource,
}: MastheadProps) {
  const isBlueprintPinned = blueprintPinned ?? blueprintOpen;

  const overFilm = useOverFilm();

  return (
    <header
      className={`sticky top-0 z-[60] h-12 border-b text-cream transition-[background-color,border-color] duration-500 sm:h-14 ${
        overFilm ? "border-transparent bg-transparent" : "border-gold/30 bg-ink/94 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1680px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center py-2 font-mono text-[10.5px] font-bold tracking-[0.08em] whitespace-nowrap text-cream uppercase transition-colors hover:text-gold sm:text-xs sm:tracking-[0.14em]"
          >
            {SITE_META.name}
          </a>
          <span className="hidden h-3.5 w-px bg-gold/30 lg:inline-block" />
          <span className="hidden font-mono text-[11px] whitespace-nowrap text-cream/70 lg:inline-block">
            AI ENGINEER · BENGALURU
          </span>
        </div>

        <div className="flex h-full shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Sharp 0px Architectural Switcher: EXHIBITION | TL;DR */}
          <div
            role="group"
            aria-label="View mode"
            className="relative inline-flex h-8 items-center border border-gold/45 bg-charcoal p-0.5 font-mono text-[10px] sm:h-9 sm:text-[11px]"
          >
            <button
              type="button"
              onClick={() => onToggleView("exhibition")}
              aria-pressed={viewMode === "exhibition"}
              className={`relative inline-flex h-full items-center gap-1.5 px-2 whitespace-nowrap transition-colors sm:px-3.5 lg:after:absolute lg:after:-inset-x-1 lg:after:-top-2.5 lg:after:-bottom-5 lg:after:content-[''] ${
                viewMode === "exhibition"
                  ? "font-bold text-ink"
                  : "text-cream/75 hover:text-cream"
              }`}
            >
              {viewMode === "exhibition" && (
                <motion.span
                  layoutId="masthead-view-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-cream"
                />
              )}
              <Layers className="relative z-10 hidden h-3.5 w-3.5 sm:inline-block" />
              <span className="relative z-10">EXHIBITION</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleView("index")}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") onIndexHoverStart?.();
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") onIndexHoverEnd?.();
              }}
              aria-pressed={viewMode === "index"}
              className={`relative inline-flex h-full items-center gap-1.5 px-2 whitespace-nowrap transition-colors sm:px-3.5 lg:after:absolute lg:after:-inset-x-1.5 lg:after:-top-2.5 lg:after:-bottom-5 lg:after:content-[''] ${
                viewMode === "index"
                  ? "font-bold text-ivory"
                  : "text-cream/75 hover:text-cream"
              }`}
            >
              {viewMode === "index" && (
                <motion.span
                  layoutId="masthead-view-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-vermilion"
                />
              )}
              <Zap className="relative z-10 hidden h-3.5 w-3.5 sm:inline-block" />
              <span className="relative z-10">TL;DR</span>
            </button>
          </div>

          <span
            className="relative inline-flex h-full shrink-0 items-center lg:after:absolute lg:after:-inset-x-2 lg:after:top-0 lg:after:-bottom-4 lg:after:content-['']"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") onRolesHoverStart?.();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") onRolesHoverEnd?.();
            }}
          >
            <ArchButton
              onClick={onToggleRoles}
              active={rolesOpen}
              variant={rolesOpen ? "crimson" : "ghost"}
              size="sm"
              ariaExpanded={rolesOpen}
              title="Open Roles & Credentials folio drawer"
              className="!h-8 !px-2 sm:!h-9 sm:!px-4"
            >
              ROLES
            </ArchButton>
          </span>

          <div className="relative hidden h-full items-center md:inline-flex lg:after:absolute lg:after:-inset-x-1.5 lg:after:top-0 lg:after:-bottom-4 lg:after:content-['']">
            <ArchButton
              href={SITE_META.links.github}
              target="_blank"
              rel="noreferrer"
              variant="ghost"
              size="sm"
              className="!h-9"
            >
              <span>GitHub</span>
              <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
            </ArchButton>
          </div>

          <div className="relative hidden h-full items-center sm:inline-flex lg:after:absolute lg:after:-inset-x-1.5 lg:after:top-0 lg:after:-bottom-4 lg:after:content-['']">
            <ArchButton
              href={SITE_META.links.email}
              variant="crimson"
              size="sm"
              className="!h-9"
            >
              <span
                className={`h-1.5 w-1.5 ${
                  syncedSource === "github-live" ? "bg-ivory" : "bg-gold"
                }`}
                aria-hidden="true"
              />
              <span>CONTACT</span>
            </ArchButton>
          </div>

          {/* Crimson Hanko Editorial Stamp -> Architectural Blueprint Grid */}
          <button
            type="button"
            onClick={onToggleBlueprint}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") onBlueprintHoverStart?.();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") onBlueprintHoverEnd?.();
            }}
            aria-pressed={isBlueprintPinned}
            title="Toggle Architectural Blueprint Grid"
            aria-label="Toggle Architectural Blueprint Grid"
            className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 border font-serif text-xs font-bold transition-all sm:h-9 sm:w-auto sm:px-3 lg:after:absolute lg:after:-inset-x-2 lg:after:-top-2.5 lg:after:-bottom-5 lg:after:content-[''] ${
              isBlueprintPinned
                ? "border-gold bg-vermilion text-ivory ring-1 ring-gold"
                : blueprintOpen
                  ? "border-gold bg-vermilion text-ivory"
                  : "border-vermilion/80 bg-crimson/90 text-gold hover:-rotate-3 hover:border-gold hover:bg-vermilion hover:text-ivory"
            }`}
          >
            <span>印</span>
            <span className="hidden font-mono text-[10px] tracking-[0.12em] uppercase xl:inline">
              GRID
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

/** True while the opening film is still behind the bar, so the bar can stay clear. */
function useOverFilm() {
  const [over, setOver] = useState(true);
  useEffect(() => {
    const film = document.getElementById("top");
    if (!film) return;
    const observer = new IntersectionObserver(([entry]) => setOver(entry?.isIntersecting ?? false), {
      rootMargin: "-60% 0px 0px 0px",
    });
    observer.observe(film);
    return () => observer.disconnect();
  }, []);
  return over;
}
