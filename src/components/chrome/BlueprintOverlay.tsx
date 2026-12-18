"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";
import { CHAPTERS, resolveActiveChapterId } from "@/lib/chapters";

type ViewportInfo = {
  tier: "PHONE" | "IPAD" | "LAPTOP";
  cols: number;
  width: number;
  height: number;
};

type BlueprintOverlayProps = {
  open: boolean;
  pinned: boolean;
  onClose: () => void;
};

function resolveViewport(w: number, h: number): ViewportInfo {
  if (w < 768) return { tier: "PHONE", cols: 4, width: w, height: h };
  if (w < 1024) return { tier: "IPAD", cols: 8, width: w, height: h };
  return { tier: "LAPTOP", cols: 12, width: w, height: h };
}

const subscribeWindowSize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const getWindowSizeSnapshot = () =>
  `${window.innerWidth}x${window.innerHeight}`;
const getWindowSizeServer = () => "1440x900";

export function BlueprintOverlay({
  open,
  pinned,
  onClose,
}: BlueprintOverlayProps) {
  const sizeKey = useSyncExternalStore(
    subscribeWindowSize,
    getWindowSizeSnapshot,
    getWindowSizeServer,
  );
  const [widthStr, heightStr] = sizeKey.split("x");
  const viewport = resolveViewport(Number(widthStr), Number(heightStr));
  const reduced = usePrefersReducedMotion();

  const [velocity, setVelocity] = useState(0);
  const [activeNumeral, setActiveNumeral] = useState("I");
  const [pulseActive, setPulseActive] = useState(false);
  const [hudHovered, setHudHovered] = useState(false);

  const lastChapterIdRef = useRef<string | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const openRef = useRef(open);
  const reducedRef = useRef(reduced);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  // Passive scroll-triggered Blueprint drafting pulse across #top, #systems, #work, #mind
  useEffect(() => {
    let rafId = 0;

    const checkChapter = () => {
      rafId = 0;
      const entries = CHAPTERS.flatMap((c) => {
        const el = document.getElementById(c.id);
        return el ? [{ id: c.id, top: el.getBoundingClientRect().top }] : [];
      });

      if (entries.length === 0) return;

      const nextId = resolveActiveChapterId(entries, window.innerHeight);
      const found = CHAPTERS.find((c) => c.id === nextId);
      if (found) {
        setActiveNumeral((prev) =>
          prev === found.numeral ? prev : found.numeral,
        );
      }

      const prevId = lastChapterIdRef.current;
      if (prevId === null) {
        lastChapterIdRef.current = nextId;
        return;
      }

      if (prevId !== nextId) {
        lastChapterIdRef.current = nextId;
        if (!reducedRef.current && !openRef.current) {
          if (pulseTimerRef.current !== null) {
            window.clearTimeout(pulseTimerRef.current);
          }
          setPulseActive(true);
          pulseTimerRef.current = window.setTimeout(() => {
            pulseTimerRef.current = null;
            setPulseActive(false);
          }, 500);
        }
      }
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(checkChapter);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = null;
      }
    };
  }, []);

  // Scroll velocity telemetry while Blueprint Overlay is open
  useEffect(() => {
    if (!open) return;

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let decayTimer = 0;

    const onScroll = () => {
      const now = performance.now();
      const dt = Math.max(16, now - lastTime);
      const dy = Math.abs(window.scrollY - lastY);
      setVelocity(Math.round((dy / dt) * 1000));
      lastY = window.scrollY;
      lastTime = now;

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => setVelocity(0), 140);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(decayTimer);
    };
  }, [open]);

  if (!open && !pulseActive) return null;

  if (!open && pulseActive) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-35 opacity-35 transition-opacity duration-300"
      >
        <div className="mx-auto grid h-full max-w-7xl grid-cols-4 gap-4 px-4 md:grid-cols-8 lg:grid-cols-12 lg:px-10">
          {Array.from({ length: viewport.cols }).map((_, idx) => (
            <div
              key={idx}
              className="h-full border-x border-gold/65 bg-gold/[0.04]"
            />
          ))}
        </div>
        <div className="fixed inset-x-0 top-1/2 border-t border-dashed border-gold/45" />
      </div>
    );
  }

  return (
    <div
      aria-label="Architectural Blueprint X-Ray Overlay"
      className="pointer-events-none fixed inset-0 z-35"
    >
      {/* 4 / 8 / 12-Column Responsive Drafting Grid */}
      <div className="mx-auto grid h-full max-w-7xl grid-cols-4 gap-4 px-4 md:grid-cols-8 lg:grid-cols-12 lg:px-10">
        {Array.from({ length: viewport.cols }).map((_, idx) => (
          <div
            key={idx}
            className="h-full border-x border-gold/18 bg-vermilion/[0.025]"
          />
        ))}
      </div>

      {/* Subtle Horizontal Center Baseline */}
      <div className="fixed inset-x-0 top-1/2 border-t border-dashed border-gold/25" />

      {/* Live Telemetry & Swatch Strip */}
      <div
        onMouseEnter={() => setHudHovered(true)}
        onMouseLeave={() => setHudHovered(false)}
        className="pointer-events-auto fixed right-4 bottom-4 flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-3 border border-gold/60 bg-ink/94 px-3.5 py-2 font-mono text-[10.5px] text-cream shadow-2xl backdrop-blur-md sm:right-6 sm:bottom-6"
      >
        <span className="inline-flex items-center gap-1.5 font-bold text-vermilion">
          <span className="h-2 w-2 bg-vermilion" />
          印 BLUEPRINT X-RAY
        </span>
        <span className="h-3 w-px bg-cream/20" />
        <span>
          {viewport.tier} ({viewport.cols} COL) · {viewport.width}×{viewport.height}
        </span>
        <span className="hidden h-3 w-px bg-cream/20 sm:inline-block" />
        <span className="hidden sm:inline">CH {activeNumeral}</span>
        <span className="h-3 w-px bg-cream/20" />
        <span className="text-gold">{velocity} px/s</span>

        <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
          <span className="h-3 w-3 border border-cream/30 bg-crimson" title="Venetian Crimson #7C1D1A" />
          <span className="h-3 w-3 border border-cream/30 bg-vermilion" title="Signal Vermilion #C8281E" />
          <span className="h-3 w-3 border border-cream/30 bg-cream" title="Archival Cream #F5EFE4" />
          <span className="h-3 w-3 border border-cream/30 bg-gold" title="Antique Gold #D4AF5A" />
        </div>

        {(pinned || hudHovered) && (
          <button
            type="button"
            onClick={() => {
              setHudHovered(false);
              setVelocity(0);
              onClose();
            }}
            aria-label="Close Blueprint Overlay"
            className="ml-1 inline-flex items-center gap-1 border border-gold/45 px-1.5 py-0.5 text-gold transition-colors hover:bg-gold hover:text-ink"
          >
            <X className="h-3 w-3" />
            <span>CLOSE</span>
          </button>
        )}
      </div>
    </div>
  );
}
