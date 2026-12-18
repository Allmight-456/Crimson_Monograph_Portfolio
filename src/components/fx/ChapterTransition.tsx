"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useSyncExternalStore, type ReactNode } from "react";

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedServer = () => false;

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedSnapshot,
    getReducedServer,
  );
}

/**
 * Symmetric Enter -> Dwell -> Exit 3D rising perspective reveal
 * (always visible at opacity 1 on enter & dwell, smoothly recedes on exit).
 */
export function PerspectiveStageReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.2, 0.78, 1], [6, 0, 0, -5.5]);
  const y = useTransform(scrollYProgress, [0, 0.2, 0.78, 1], [46, 0, 0, -38]);
  const scale = useTransform(scrollYProgress, [0, 0.2, 0.78, 1], [0.94, 1, 1, 0.93]);
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.82, 1], [1, 1, 1, 0.56]);

  return (
    <div ref={ref} style={{ perspective: "1400px" }} className={className}>
      <motion.div
        style={
          reduced
            ? undefined
            : { rotateX, y, scale, opacity, transformOrigin: "center top" }
        }
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Computes symmetric Enter -> Dwell -> Exit Renaissance arch-window frame.
 * Always keeps opacity at 1 during enter & dwell so content is never blank.
 */
export function computeRenaissanceArchFrame(
  enter: number,
  exit: number,
): { clipPath: string; scale: number; opacity: number } {
  const e = Math.max(0, Math.min(1, enter));
  const x = Math.max(0, Math.min(1, exit));

  let clipPath = "inset(0% 0% 0% 0% round 0px 0px 0px 0px)";
  if (e < 1) {
    const topInset = (1 - e) * 4;
    const sideInset = (1 - e) * 18;
    const topRadius = Math.round((1 - e) * 420);
    clipPath = `inset(${topInset.toFixed(2)}% ${sideInset.toFixed(2)}% 0% ${sideInset.toFixed(2)}% round ${topRadius}px ${topRadius}px 0px 0px)`;
  } else if (x > 0) {
    const sideInset = x * 12;
    const bottomInset = x * 4;
    const bottomRadius = Math.round(x * 260);
    clipPath = `inset(0% ${sideInset.toFixed(2)}% ${bottomInset.toFixed(2)}% ${sideInset.toFixed(2)}% round 0px 0px ${bottomRadius}px ${bottomRadius}px)`;
  }

  const scale = Number((0.86 + 0.14 * e - 0.08 * x).toFixed(4));
  const opacity = Number((1 - 0.35 * x).toFixed(4));

  return { clipPath, scale, opacity };
}

/**
 * Symmetric Enter -> Dwell -> Exit Renaissance arch veil reveal.
 */
export function RenaissanceArchReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress: enterProgress } = useScroll({
    target: ref,
    offset: ["start 0.98", "start 0.14"],
  });
  const { scrollYProgress: exitProgress } = useScroll({
    target: ref,
    offset: ["end 0.88", "end 0.05"],
  });

  const clipPath = useTransform(
    [enterProgress, exitProgress],
    ([enter, exit]: number[]) =>
      computeRenaissanceArchFrame(enter ?? 0, exit ?? 0).clipPath,
  );
  const scale = useTransform(
    [enterProgress, exitProgress],
    ([enter, exit]: number[]) =>
      computeRenaissanceArchFrame(enter ?? 0, exit ?? 0).scale,
  );
  const opacity = useTransform(
    [enterProgress, exitProgress],
    ([enter, exit]: number[]) =>
      computeRenaissanceArchFrame(enter ?? 0, exit ?? 0).opacity,
  );

  return (
    <div ref={ref} className="relative">
      <motion.div
        style={reduced ? undefined : { clipPath, scale, opacity }}
        className={`relative will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Symmetric scroll-scrubbed expanding/contracting 1px Antique Gold beam.
 */
export function GoldHorizonBeam({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const scaleX = useTransform(scrollYProgress, [0, 0.25, 0.78, 1], [0.05, 1, 1, 0.25]);
  const diamondScale = useTransform(scrollYProgress, [0.1, 0.28, 0.78, 1], [0.4, 1, 1, 0.5]);

  return (
    <div ref={ref} className={`relative flex items-center justify-center ${className}`}>
      <motion.div
        style={reduced ? undefined : { scaleX }}
        className="h-px w-full origin-center bg-gold/55"
      />
      <motion.span
        aria-hidden="true"
        style={reduced ? undefined : { scale: diamondScale }}
        className="absolute h-2 w-2 rotate-45 border border-gold bg-crimson"
      />
    </div>
  );
}
