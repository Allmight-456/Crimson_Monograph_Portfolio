"use client";

import Image from "next/image";
import {
  BookOpen,
  Compass,
  Crown,
  Film,
  Network,
  ScrollText,
  Sparkles,
  Stamp,
  Trophy,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  GoldHorizonBeam,
  RenaissanceArchReveal,
  usePrefersReducedMotion,
} from "@/components/fx/ChapterTransition";
import { InteractiveHalftone } from "@/components/fx/InteractiveHalftone";
import { ArchButton } from "@/components/ui/ArchButton";
import {
  AI_CRAFT_PANEL,
  CULTURAL_LENSES,
  HALFTONE_MODES,
  SITE_META,
  WORLD_HISTORY_ERAS,
  type CulturalLens,
} from "@/content/facts";
import type { ShelfData } from "@/content/fallback-snapshot";

const subscribeLaptop = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getLaptopSnapshot = () =>
  window.matchMedia("(min-width: 1024px)").matches;
const getLaptopServer = () => false;

const LENS_ICONS: Record<CulturalLens["sealKind"], typeof ScrollText> = {
  kafka: ScrollText,
  history: Crown,
  motion: Trophy,
};

const PLAQUE_PATTERNS: Record<CulturalLens["sealKind"], string> = {
  kafka: "pattern-manuscript",
  history: "pattern-byzantine",
  motion: "pattern-seigaiha",
};

function LiteratureFolioMotif({
  hovered,
  reduced,
}: {
  hovered: boolean;
  reduced: boolean;
}) {
  const leftAngle = reduced ? -10 : hovered ? -26 : -10;
  const rightAngle = reduced ? 10 : hovered ? 26 : 10;

  return (
    <div className="mt-3 border border-gold/30 bg-ink/75 px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-gold/85 uppercase">
        <span>FOLIO I // OPEN MANUSCRIPT</span>
        <span className="text-cream/65">BOUND SPREAD</span>
      </div>

      <div
        style={{ perspective: "760px" }}
        className="relative flex h-[74px] items-center justify-center overflow-hidden"
      >
        <div className="relative flex items-center justify-center">
          {/* Left curved folio page */}
          <motion.svg
            viewBox="0 0 88 64"
            aria-hidden="true"
            animate={{ rotateY: leftAngle }}
            transition={
              reduced
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 210, damping: 22 }
            }
            style={{ transformOrigin: "right center" }}
            className="h-14 w-[76px] will-change-transform"
          >
            <path
              d="M 4 10 Q 44 2, 86 12 L 86 56 Q 44 46, 4 54 Z"
              fill="#1C1818"
              stroke="#D4AF5A"
              strokeWidth="1.1"
              strokeOpacity="0.82"
            />
            <path
              d="M 8 14 Q 44 7, 82 15 L 82 52 Q 44 44, 8 50 Z"
              fill="none"
              stroke="#F5EFE4"
              strokeWidth="0.6"
              strokeOpacity="0.22"
            />
            <line x1="18" y1="22" x2="74" y2="20" stroke="#F5EFE4" strokeOpacity="0.35" strokeWidth="0.9" />
            <line x1="18" y1="29" x2="74" y2="27" stroke="#F5EFE4" strokeOpacity="0.28" strokeWidth="0.9" />
            <line x1="18" y1="36" x2="66" y2="34" stroke="#F5EFE4" strokeOpacity="0.25" strokeWidth="0.9" />
            <line x1="18" y1="43" x2="72" y2="41" stroke="#D4AF5A" strokeOpacity="0.45" strokeWidth="0.9" />
          </motion.svg>

          {/* Stitched central spine + bookmark ribbon */}
          <div className="relative z-10 flex h-14 w-3 flex-col items-center justify-center">
            <span className="h-12 w-0.5 bg-gold/80" />
            <motion.svg
              viewBox="0 0 14 38"
              aria-hidden="true"
              animate={
                reduced
                  ? undefined
                  : { y: hovered ? 3 : 0, rotate: hovered ? -4 : 0 }
              }
              transition={
                reduced
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 220, damping: 20 }
              }
              style={{ transformOrigin: "top center" }}
              className="absolute -bottom-1.5 h-8 w-3 will-change-transform"
            >
              <path
                d="M 3 0 L 11 0 L 11 35 L 7 29 L 3 35 Z"
                fill="#C8281E"
                stroke="#D4AF5A"
                strokeWidth="0.8"
              />
            </motion.svg>
          </div>

          {/* Right curved folio page */}
          <motion.svg
            viewBox="0 0 88 64"
            aria-hidden="true"
            animate={{ rotateY: rightAngle }}
            transition={
              reduced
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 210, damping: 22 }
            }
            style={{ transformOrigin: "left center" }}
            className="h-14 w-[76px] will-change-transform"
          >
            <path
              d="M 2 12 Q 44 2, 84 10 L 84 54 Q 44 46, 2 56 Z"
              fill="#1C1818"
              stroke="#D4AF5A"
              strokeWidth="1.1"
              strokeOpacity="0.82"
            />
            <path
              d="M 6 15 Q 44 7, 80 14 L 80 50 Q 44 44, 6 52 Z"
              fill="none"
              stroke="#F5EFE4"
              strokeWidth="0.6"
              strokeOpacity="0.22"
            />
            <rect
              x="14"
              y="18"
              width="6"
              height="6"
              fill="#96191D"
              stroke="#D4AF5A"
              strokeWidth="0.7"
            />
            <line x1="25" y1="21" x2="70" y2="22" stroke="#F5EFE4" strokeOpacity="0.38" strokeWidth="0.9" />
            <line x1="14" y1="29" x2="70" y2="30" stroke="#F5EFE4" strokeOpacity="0.3" strokeWidth="0.9" />
            <line x1="14" y1="36" x2="62" y2="37" stroke="#F5EFE4" strokeOpacity="0.25" strokeWidth="0.9" />
            <line x1="14" y1="43" x2="68" y2="44" stroke="#D4AF5A" strokeOpacity="0.45" strokeWidth="0.9" />
          </motion.svg>
        </div>
      </div>
    </div>
  );
}

function HistoryEmpiresMotif({
  hovered,
  reduced,
}: {
  hovered: boolean;
  reduced: boolean;
}) {
  return (
    <div className="mt-3 border border-gold/45 bg-ink/80 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center border border-gold bg-crimson/75 text-gold transition-transform duration-300 ${
              hovered && !reduced ? "scale-105" : ""
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-gold uppercase">
            IMPERIAL CONTINUITY RIBBON
          </span>
        </div>
        <span className="font-mono text-[9px] text-cream/65 uppercase">
          5 ERAS
        </span>
      </div>

      {/* Explicit WORLD_HISTORY_ERAS timeline ribbon directly below Hagia Sophia */}
      <div
        aria-label="World History Eras timeline"
        className="mt-2.5 flex flex-wrap items-center gap-1.5"
      >
        {WORLD_HISTORY_ERAS.map((era, index) => {
          const isByzantium = era === "BYZANTIUM";
          return (
            <div key={era} className="inline-flex items-center gap-1.5">
              <span
                className={`border px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.08em] uppercase transition-colors ${
                  isByzantium
                    ? "border-gold bg-crimson/85 text-ivory shadow-[0_0_0_1px_rgba(212,175,90,0.35)]"
                    : "border-gold/35 bg-charcoal/90 text-cream/90"
                }`}
              >
                {era}
              </span>
              {index < WORLD_HISTORY_ERAS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="font-mono text-[10px] font-bold text-gold"
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnimeFootballMotif({
  hovered,
  reduced,
}: {
  hovered: boolean;
  reduced: boolean;
}) {
  return (
    <div className="mt-3 border border-gold/30 bg-ink/75 px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[9.5px] font-bold tracking-[0.14em] text-gold uppercase">
        <span>UKIYO-E SUN · SLASH &amp; HALF-SPACE</span>
        <span className="text-cream/65">ANIME × 4-3-3</span>
      </div>

      <svg
        viewBox="0 0 260 80"
        aria-hidden="true"
        className="h-[70px] w-full select-none"
      >
        {/* Subtle tactical half-pitch frame */}
        <rect
          x="4"
          y="4"
          width="252"
          height="72"
          fill="none"
          stroke="#F5EFE4"
          strokeOpacity="0.16"
          strokeWidth="0.9"
        />
        <line
          x1="152"
          y1="4"
          x2="152"
          y2="76"
          stroke="#F5EFE4"
          strokeOpacity="0.14"
          strokeWidth="0.8"
        />
        <line
          x1="196"
          y1="4"
          x2="196"
          y2="76"
          stroke="#D4AF5A"
          strokeOpacity="0.22"
          strokeDasharray="3 3"
          strokeWidth="0.8"
        />
        <circle
          cx="152"
          cy="40"
          r="18"
          fill="none"
          stroke="#F5EFE4"
          strokeOpacity="0.14"
          strokeWidth="0.8"
        />

        {/* Bold Japanese Ukiyo-e Sun-Disc */}
        <circle
          cx="68"
          cy="41"
          r="25"
          fill="#C8281E"
          fillOpacity="0.88"
        />
        <circle
          cx="68"
          cy="41"
          r="29"
          fill="none"
          stroke="#D4AF5A"
          strokeOpacity="0.58"
          strokeWidth="0.9"
        />
        {/* Woodblock mist slats across the sun-disc */}
        <rect x="35" y="37" width="38" height="2.2" fill="#121010" fillOpacity="0.55" />
        <rect x="64" y="48" width="34" height="2" fill="#121010" fillOpacity="0.48" />

        {/* Kinetic Blade Slash across Sun-Disc */}
        <motion.g
          animate={
            reduced
              ? undefined
              : { x: hovered ? 4 : 0, y: hovered ? -2 : 0 }
          }
          transition={
            reduced
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 220, damping: 20 }
          }
        >
          <path
            d="M 20 65 Q 72 28, 146 12 Q 82 36, 26 69 Z"
            fill="#FAF7F0"
            stroke="#D4AF5A"
            strokeWidth="0.7"
          />
          <path
            d="M 28 71 Q 84 37, 152 17"
            fill="none"
            stroke="#D4AF5A"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
        </motion.g>

        {/* Half-Space Pitch Arc & Tactical Nodes */}
        <path
          d="M 126 66 C 158 18, 204 16, 244 30"
          fill="none"
          stroke="#D4AF5A"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <circle cx="126" cy="66" r="3" fill="#FAF7F0" />
        <circle cx="182" cy="24" r="3" fill="#C8281E" stroke="#D4AF5A" strokeWidth="1" />
        <polygon points="247,30 239,26 240,34" fill="#D4AF5A" />
      </svg>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] font-semibold">
        <span className="border border-vermilion/70 bg-crimson/70 px-1.5 py-0.5 text-ivory">
          Demon Slayer · Steins;Gate · Monster · Black Clover
        </span>
        <span className="border border-gold/45 bg-charcoal/90 px-1.5 py-0.5 text-gold">
          Messi · UCL
        </span>
      </div>
    </div>
  );
}

export function WorldviewSplit({ shelf }: { shelf: ShelfData }) {
  const domeStageRef = useRef<HTMLDivElement | null>(null);
  const triptychRef = useRef<HTMLDivElement | null>(null);
  const palaceScatterRef = useRef<number>(0);
  const hoverTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const reduced = usePrefersReducedMotion();
  const isLaptop = useSyncExternalStore(
    subscribeLaptop,
    getLaptopSnapshot,
    getLaptopServer,
  );

  const [shaderIdx, setShaderIdx] = useState(0);
  const [sealPinned, setSealPinned] = useState<Record<string, boolean>>({});
  const [sealHover, setSealHover] = useState<Record<string, boolean>>({});
  const [hoveredPlaqueId, setHoveredPlaqueId] = useState<string | null>(null);
  const [activeShoji, setActiveShoji] = useState<0 | 1 | 2>(0);

  const preset = HALFTONE_MODES[shaderIdx] ?? HALFTONE_MODES[0];

  useEffect(() => {
    const timers = hoverTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const clearHoverTimer = (id: string) => {
    const existing = hoverTimersRef.current[id];
    if (existing) {
      clearTimeout(existing);
      delete hoverTimersRef.current[id];
    }
  };

  const handlePlaqueEnter = (
    id: string,
    e: ReactPointerEvent<HTMLElement>,
  ) => {
    if (e.pointerType !== "mouse") return;
    setHoveredPlaqueId(id);
    clearHoverTimer(id);
    hoverTimersRef.current[id] = setTimeout(() => {
      setSealHover((prev) => ({ ...prev, [id]: true }));
      delete hoverTimersRef.current[id];
    }, 140);
  };

  const handlePlaqueLeave = (
    id: string,
    e: ReactPointerEvent<HTMLElement>,
  ) => {
    if (e.pointerType !== "mouse") return;
    setHoveredPlaqueId((curr) => (curr === id ? null : curr));
    clearHoverTimer(id);
    setSealHover((prev) => (prev[id] ? { ...prev, [id]: false } : prev));
  };

  const toggleSealPin = (id: string) => {
    clearHoverTimer(id);
    setSealPinned((prev) => {
      const nextPinned = !prev[id];
      if (!nextPinned) {
        setSealHover((hoverState) =>
          hoverState[id] ? { ...hoverState, [id]: false } : hoverState,
        );
      }
      return { ...prev, [id]: nextPinned };
    });
  };

  const cycleShader = () => {
    setShaderIdx((idx) => (idx + 1) % HALFTONE_MODES.length);
  };

  // Scroll-scrubbed Hagia Sophia dome elevation & halftone particle dispersion
  const { scrollYProgress: domeProgress } = useScroll({
    target: domeStageRef,
    offset: ["start end", "end start"],
  });

  const domeScale = useTransform(domeProgress, [0, 1], [0.94, 1.07]);
  const domeTiltX = useTransform(domeProgress, [0, 1], [4, -2]);

  useMotionValueEvent(domeProgress, "change", (latest) => {
    if (reduced) {
      palaceScatterRef.current = 0;
      return;
    }
    const distanceFromFocus = Math.max(0, Math.abs(latest - 0.5) - 0.24);
    palaceScatterRef.current = Math.min(0.28, distanceFromFocus * 1.05);
  });

  // Opposing Laptop 3-column scroll parallax for the 3 Royal / Renaissance plaques
  const { scrollYProgress: triptychProgress } = useScroll({
    target: triptychRef,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(triptychProgress, [0, 1], [48, -48]);
  const centerY = useTransform(triptychProgress, [0, 1], [-32, 32]);
  const rightY = useTransform(triptychProgress, [0, 1], [56, -48]);
  const colDrifts = [leftY, centerY, rightY];

  const parts = SITE_META.worldviewHeadline.split("infinite loops.");

  return (
    <section
      id="mind"
      className="wagara-subtle relative overflow-hidden border-y border-ink/15 bg-cream py-16 text-ink sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Opener: Brush-Rule Eyebrow + Monumental Headline + Gold Horizon Beam */}
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs font-bold tracking-[0.16em] text-crimson uppercase">
              CHAPTER IV // BEYOND CODE · HISTORY, FICTION &amp; CRAFT
            </span>
            <svg viewBox="0 0 180 12" className="h-3 w-36" aria-hidden="true">
              <motion.path
                d="M 2 7 Q 64 2, 118 8 T 178 5"
                fill="none"
                stroke="#96191D"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
          </div>

          <h2 className="mt-4 max-w-5xl font-serif text-4xl leading-[1.06] font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {parts[0]}
            <span className="italic font-semibold text-crimson">infinite loops.</span>
            {parts[1]}
          </h2>

          <GoldHorizonBeam className="mt-6" />
        </div>

        {/* Illuminated Dotted Hagia Sophia Palace Stage */}
        <div className="mt-8">
          <RenaissanceArchReveal className="overflow-hidden border-2 border-ink bg-oxblood text-cream shadow-2xl">
            {/* Chamber Header: Byzantine Continuity Pulse + Shader Mode Cycle */}
            <div className="relative z-20 flex flex-col gap-4 border-b border-gold/25 bg-ink/45 px-8 pt-16 pb-5 backdrop-blur-sm sm:px-14 sm:pt-20 sm:pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] font-bold tracking-[0.14em] text-gold uppercase">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-gold" />
                  <span>HAGIA SOPHIA PALACE // {preset.badge}</span>
                  <span className="text-cream/40">·</span>
                  <span className="font-normal text-cream/75">
                    Synced {shelf.updatedAt} ·{" "}
                    {shelf.source === "github-live" ? "Live GitHub" : "Curated"}
                  </span>
                </div>
                <p className="max-w-4xl font-serif text-base leading-snug italic text-cream sm:text-lg lg:text-xl">
                  “{shelf.pulse}”
                </p>
              </div>

              <div className="flex shrink-0 items-center">
                <ArchButton
                  onClick={cycleShader}
                  variant="gold"
                  size="xs"
                  title="Cycle palace halftone shader mode (or double-click dome)"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>INK: {preset.label}</span>
                  <span className="opacity-75">· 2×CLICK</span>
                </ArchButton>
              </div>
            </div>

            {/* Scroll-Scrubbed Dotted Hagia Sophia Dome Canvas + Golden Roman Arch Framing */}
            <div
              ref={domeStageRef}
              style={{ perspective: "1200px" }}
              className="relative overflow-hidden px-3 pt-4 sm:px-6 sm:pt-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(124,29,26,0.34)_0%,rgba(78,18,19,0.88)_74%,rgba(18,16,16,0.62)_100%)]"
              />

              {/* Subtle Golden Roman Arch Framing Lines */}
              <svg
                viewBox="0 0 1200 480"
                preserveAspectRatio="xMidYMax meet"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
              >
                <path
                  d="M 110 472 L 110 250 A 490 490 0 0 1 1090 250 L 1090 472"
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="1.25"
                  strokeOpacity="0.45"
                />
                <path
                  d="M 190 472 L 190 264 A 410 410 0 0 1 1010 264 L 1010 472"
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="0.9"
                  strokeDasharray="6 6"
                  strokeOpacity="0.4"
                />
                <line
                  x1="72"
                  y1="264"
                  x2="1128"
                  y2="264"
                  stroke="#D4AF5A"
                  strokeWidth="0.85"
                  strokeOpacity="0.28"
                />
                <line
                  x1="600"
                  y1="16"
                  x2="600"
                  y2="472"
                  stroke="#D4AF5A"
                  strokeWidth="0.8"
                  strokeDasharray="4 6"
                  strokeOpacity="0.24"
                />
                <rect
                  x="595"
                  y="14"
                  width="10"
                  height="10"
                  transform="rotate(45 600 19)"
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="1.15"
                  strokeOpacity="0.72"
                />
                <path
                  d="M 38 52 L 38 28 L 62 28"
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="1.4"
                  strokeOpacity="0.55"
                />
                <path
                  d="M 1138 28 L 1162 28 L 1162 52"
                  fill="none"
                  stroke="#D4AF5A"
                  strokeWidth="1.4"
                  strokeOpacity="0.55"
                />
              </svg>

              <motion.div
                style={
                  reduced
                    ? undefined
                    : {
                        scale: domeScale,
                        rotateX: domeTiltX,
                        transformOrigin: "center center",
                      }
                }
                className="relative z-10 mx-auto h-[320px] w-full max-w-5xl will-change-transform sm:h-[380px] lg:h-[440px]"
              >
                <InteractiveHalftone
                  imageSrc="/art/hagia-sophia-dome.jpg"
                  dotColor={preset.dotLight}
                  accentColor={preset.accent}
                  mode="plate"
                  shaderMode={preset.id}
                  scatterRef={palaceScatterRef}
                  onDoubleClick={cycleShader}
                  className="cursor-crosshair"
                />
              </motion.div>
            </div>

            {/* 3 Royal / Renaissance Interest Plaques inside the lower bays (ALWAYS opacity: 1) */}
            <div className="relative z-20 -mt-5 px-4 pb-8 sm:-mt-8 sm:px-6 lg:-mt-14 lg:px-8 lg:pb-14">
              <div
                ref={triptychRef}
                className="grid gap-5 py-4 md:grid-cols-2 lg:grid-cols-3 lg:py-8"
              >
                {CULTURAL_LENSES.map((lens, idx) => {
                  const isPinned = Boolean(sealPinned[lens.id]);
                  const isHoveredSeal = Boolean(sealHover[lens.id]);
                  const sealOpen = isHoveredSeal || isPinned;
                  const isCardHovered = hoveredPlaqueId === lens.id;
                  const LensIcon = LENS_ICONS[lens.sealKind];
                  const patternClass = PLAQUE_PATTERNS[lens.sealKind];
                  const isHistory = lens.sealKind === "history";

                  return (
                    <motion.article
                      key={lens.id}
                      onPointerEnter={(e) => handlePlaqueEnter(lens.id, e)}
                      onPointerLeave={(e) => handlePlaqueLeave(lens.id, e)}
                      style={
                        isLaptop && !reduced ? { y: colDrifts[idx] } : undefined
                      }
                      className={`group relative flex min-w-0 flex-col justify-between overflow-hidden border bg-gradient-to-b from-ink/92 via-charcoal/90 to-oxblood/92 p-5 text-cream shadow-[0_18px_42px_rgba(18,16,16,0.52)] backdrop-blur-md transition-colors duration-200 hover:border-gold/90 sm:p-6 ${
                        isHistory ? "border-gold/65" : "border-gold/45"
                      } ${idx === 2 ? "md:col-span-2 lg:col-span-1" : ""}`}
                    >
                      {/* Bespoke Subtle Pattern Layer */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 z-0 ${patternClass}`}
                      />

                      {/* Corner Gold Architectural Brackets */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 z-20 h-2.5 w-2.5 border-t-2 border-l-2 border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 z-20 h-2.5 w-2.5 border-t-2 border-r-2 border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 z-20 h-2.5 w-2.5 border-b-2 border-l-2 border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-0 z-20 h-2.5 w-2.5 border-r-2 border-b-2 border-gold"
                      />

                      <div className="relative z-10 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-gold uppercase">
                            <LensIcon
                              className={`shrink-0 text-gold ${
                                isHistory ? "h-4 w-4" : "h-3.5 w-3.5"
                              }`}
                            />
                            <span>
                              LENS {lens.index}
                              {isHistory ? " · HISTORY" : ""}
                            </span>
                          </span>

                          <ArchButton
                            onClick={() => toggleSealPin(lens.id)}
                            ariaExpanded={sealOpen}
                            ariaPressed={isPinned}
                            active={isPinned}
                            variant={
                              isPinned
                                ? "crimson"
                                : isHoveredSeal
                                  ? "gold"
                                  : "ink"
                            }
                            size="xs"
                            title={
                              isPinned
                                ? "Unpin and close seal micro-diagram"
                                : "Hover 140ms to preview or click to pin seal"
                            }
                          >
                            <Stamp className="h-3 w-3 shrink-0" />
                            <span>
                              {isPinned
                                ? "CLOSE SEAL"
                                : isHoveredSeal
                                  ? "PIN SEAL"
                                  : "PRESS SEAL"}
                            </span>
                          </ArchButton>
                        </div>

                        <h3 className="mt-3 font-serif text-2xl font-bold break-words text-cream sm:text-[1.65rem]">
                          {lens.title}
                        </h3>
                        <p className="mt-1 font-serif text-sm italic font-semibold text-gold">
                          {lens.epigraph}
                        </p>

                        {lens.sealKind === "kafka" && (
                          <LiteratureFolioMotif
                            hovered={isCardHovered}
                            reduced={reduced}
                          />
                        )}

                        {lens.sealKind === "history" && (
                          <HistoryEmpiresMotif
                            hovered={isCardHovered}
                            reduced={reduced}
                          />
                        )}

                        {lens.sealKind === "motion" && (
                          <AnimeFootballMotif
                            hovered={isCardHovered}
                            reduced={reduced}
                          />
                        )}

                        <p className="mt-3 text-xs leading-relaxed text-cream/88 sm:text-sm">
                          {lens.summary}
                        </p>

                        {sealOpen && (
                          <motion.div
                            initial={reduced ? false : { height: 0 }}
                            animate={{ height: "auto" }}
                            transition={{
                              duration: reduced ? 0.01 : 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="mt-4 overflow-hidden border border-gold/55 bg-ink/95 p-3.5 text-cream"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-mono text-[10px] font-bold tracking-wider text-gold uppercase">
                                {lens.surpriseTitle}
                              </p>
                              <span className="font-mono text-[9px] text-cream/65 uppercase">
                                {isPinned ? "PINNED" : "PREVIEW"}
                              </span>
                            </div>

                            {lens.sealKind === "kafka" && (
                              <svg
                                viewBox="0 0 240 34"
                                className="my-2 h-7 w-full"
                                aria-hidden="true"
                              >
                                <motion.line
                                  x1="14"
                                  y1="17"
                                  x2="226"
                                  y2="17"
                                  stroke="#D4AF5A"
                                  strokeWidth="1.6"
                                  initial={reduced ? false : { pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: reduced ? 0.01 : 0.5 }}
                                />
                                <circle cx="14" cy="17" r="3.5" fill="#C8281E" />
                                <rect
                                  x="116"
                                  y="13"
                                  width="8"
                                  height="8"
                                  fill="#D4AF5A"
                                />
                                <circle cx="226" cy="17" r="3.5" fill="#D4AF5A" />
                              </svg>
                            )}

                            {lens.sealKind === "history" && (
                              <svg
                                viewBox="0 0 240 34"
                                className="my-2 h-7 w-full"
                                aria-hidden="true"
                              >
                                <line
                                  x1="8"
                                  y1="12"
                                  x2="96"
                                  y2="12"
                                  stroke="#C8281E"
                                  strokeWidth="1.5"
                                  strokeDasharray="4 3"
                                />
                                <circle cx="96" cy="12" r="3" fill="#C8281E" />
                                <motion.path
                                  d="M 8 25 C 68 25, 130 25, 232 25"
                                  fill="none"
                                  stroke="#D4AF5A"
                                  strokeWidth="2"
                                  initial={reduced ? false : { pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: reduced ? 0.01 : 0.6 }}
                                />
                                <circle cx="232" cy="25" r="3.5" fill="#D4AF5A" />
                              </svg>
                            )}

                            {lens.sealKind === "motion" && (
                              <svg
                                viewBox="0 0 240 38"
                                className="my-2 h-8 w-full"
                                aria-hidden="true"
                              >
                                <motion.path
                                  d="M 10 30 C 48 6, 86 8, 230 6"
                                  fill="none"
                                  stroke="#C8281E"
                                  strokeWidth="2.2"
                                  initial={reduced ? false : { pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: reduced ? 0.01 : 0.5 }}
                                />
                                <path
                                  d="M 12 32 L 228 8"
                                  stroke="#D4AF5A"
                                  strokeWidth="1"
                                  strokeDasharray="3 3"
                                  opacity="0.7"
                                />
                              </svg>
                            )}

                            <ul className="mt-2 space-y-1 font-mono text-[10.5px] text-cream/90">
                              {lens.surpriseSteps.map((step) => (
                                <li key={step} className="flex items-start gap-1.5">
                                  <span className="mt-1 h-1 w-1 shrink-0 bg-gold" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </div>

                      {lens.sealKind === "kafka" ? (
                        <div className="relative z-10 mt-4 pt-1">
                          {/* Bound-folio ornamental bottom rule */}
                          <div
                            aria-hidden="true"
                            className="relative mb-2.5 flex items-center justify-center"
                          >
                            <span className="h-1.5 w-px bg-gold/65" />
                            <span className="h-px flex-1 border-t border-b border-gold/40 py-[1px]" />
                            <span className="mx-1.5 h-2 w-2 rotate-45 border border-gold bg-crimson" />
                            <span className="h-px flex-1 border-t border-b border-gold/40 py-[1px]" />
                            <span className="h-1.5 w-px bg-gold/65" />
                          </div>
                          <p className="font-mono text-[10.5px] font-medium text-gold/90">
                            {lens.visualCue}
                          </p>
                        </div>
                      ) : (
                        <p className="relative z-10 mt-4 border-t border-gold/25 pt-2.5 font-mono text-[10.5px] font-medium text-gold/90">
                          {lens.visualCue}
                        </p>
                      )}
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </RenaissanceArchReveal>
        </div>

        {/* Hover/Tap-Expanding 3-Panel Shoji Split Stage */}
        <div className="mt-8 flex flex-col gap-3 lg:h-[465px] lg:flex-row">
          {/* Shoji Panel 1: Reading & Studying with Vermilion Loom backdrop */}
          <div
            role="region"
            aria-label="Reading and Studying"
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActiveShoji(0);
            }}
            onClick={() => setActiveShoji(0)}
            onFocus={() => setActiveShoji(0)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveShoji(0);
              }
            }}
            className={`relative flex min-w-0 cursor-pointer flex-col overflow-hidden border-2 bg-ivory p-5 text-ink transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              activeShoji === 0
                ? "border-crimson lg:flex-[2.4]"
                : "border-ink lg:flex-[0.85]"
            }`}
          >
            <Image
              src="/art/vermilion-loom.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="pointer-events-none object-cover opacity-[0.14]"
            />

            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-ink/20 pb-3">
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-bold text-crimson uppercase">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span className="truncate">Reading &amp; Studying</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-ink/65">
                  01 / SHOJI
                </span>
              </div>

              <div
                className={`mt-4 grid min-w-0 gap-2.5 ${
                  activeShoji === 0
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-2 lg:grid-cols-1"
                }`}
              >
                {shelf.reading.map((item) => (
                  <div
                    key={item.title}
                    className="min-w-0 border border-ink/25 bg-ivory/88 p-3 backdrop-blur-[1px]"
                  >
                    <p
                      className={`text-xs font-bold break-words text-ink ${
                        activeShoji === 0 ? "" : "lg:line-clamp-2"
                      }`}
                    >
                      {item.title}{" "}
                      <span className="font-normal text-ink/70">
                        — {item.author}
                      </span>
                    </p>
                    <p
                      className={`mt-1 text-[11.5px] leading-relaxed text-ink/80 ${
                        activeShoji === 0 ? "block" : "block lg:hidden"
                      }`}
                    >
                      {item.note}
                    </p>
                  </div>
                ))}
                {shelf.studying.map((item) => (
                  <div
                    key={item.topic}
                    className="min-w-0 border border-ink/25 bg-ivory/88 p-3 backdrop-blur-[1px]"
                  >
                    <p className="font-mono text-[10px] font-bold text-vermilion uppercase">
                      {item.category}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-bold break-words text-ink ${
                        activeShoji === 0 ? "" : "lg:line-clamp-2"
                      }`}
                    >
                      {item.topic}
                    </p>
                    <p
                      className={`mt-1 text-[11.5px] leading-relaxed text-ink/80 ${
                        activeShoji === 0 ? "block" : "block lg:hidden"
                      }`}
                    >
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              {activeShoji !== 0 && (
                <p className="mt-auto hidden pt-3 font-mono text-[10px] font-semibold tracking-wider text-crimson uppercase lg:block">
                  Hover or tap to expand →
                </p>
              )}
            </div>
          </div>

          {/* Shoji Panel 2: Anime & Football on Crimson + Seigaiha Wave Texture */}
          <div
            role="region"
            aria-label="Anime and Football"
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActiveShoji(1);
            }}
            onClick={() => setActiveShoji(1)}
            onFocus={() => setActiveShoji(1)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveShoji(1);
              }
            }}
            className={`pattern-seigaiha relative flex min-w-0 cursor-pointer flex-col overflow-hidden border-2 bg-crimson p-5 text-cream transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              activeShoji === 1
                ? "border-gold lg:flex-[2.4]"
                : "border-ink lg:flex-[0.85]"
            }`}
          >
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-gold/30 pb-3">
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-bold text-gold uppercase">
                  <Film className="h-4 w-4 shrink-0" />
                  <span className="truncate">Anime &amp; Football</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-cream/75">
                  02 / SHOJI
                </span>
              </div>

              <div className="mt-4 min-w-0 space-y-2.5">
                {shelf.watching.map((item) => (
                  <div
                    key={item.title}
                    className="min-w-0 border border-gold/30 bg-ink/48 p-3 backdrop-blur-[1px]"
                  >
                    <p
                      className={`text-xs font-bold break-words text-cream ${
                        activeShoji === 1 ? "" : "lg:line-clamp-2"
                      }`}
                    >
                      {item.title}{" "}
                      <span className="font-mono text-[10px] text-gold">
                        ({item.medium})
                      </span>
                    </p>
                    <p
                      className={`mt-1 text-[11.5px] leading-relaxed text-cream/85 ${
                        activeShoji === 1 ? "block" : "block lg:hidden"
                      }`}
                    >
                      {item.note}
                    </p>
                  </div>
                ))}
                {shelf.attending.map((item) => (
                  <div
                    key={item.event}
                    className="min-w-0 border border-gold/30 bg-ink/48 p-3 backdrop-blur-[1px]"
                  >
                    <p
                      className={`text-xs font-bold break-words text-cream ${
                        activeShoji === 1 ? "" : "lg:line-clamp-2"
                      }`}
                    >
                      {item.event}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-gold">
                      {item.location} · {item.date}
                    </p>
                  </div>
                ))}
              </div>

              {activeShoji !== 1 && (
                <p className="mt-auto hidden pt-3 font-mono text-[10px] font-semibold tracking-wider text-gold uppercase lg:block">
                  Hover or tap to expand →
                </p>
              )}
            </div>
          </div>

          {/* Shoji Panel 3: AI Craft, Harnesses & Seminars on Charcoal + Constellation Lattice */}
          <div
            role="region"
            aria-label="AI Craft, Harnesses and Seminars"
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActiveShoji(2);
            }}
            onClick={() => setActiveShoji(2)}
            onFocus={() => setActiveShoji(2)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveShoji(2);
              }
            }}
            className={`pattern-constellation relative flex min-w-0 cursor-pointer flex-col overflow-hidden border-2 bg-charcoal p-5 text-cream transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              activeShoji === 2
                ? "border-gold lg:flex-[2.4]"
                : "border-ink lg:flex-[0.85]"
            }`}
          >
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-cream/20 pb-3">
                <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-bold text-gold uppercase">
                  <Network className="h-4 w-4 shrink-0 text-vermilion" />
                  <span className="truncate">AI Craft &amp; Harnesses</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-cream/65">
                  03 / SHOJI
                </span>
              </div>

              <div className="mt-4 flex min-h-0 flex-1 flex-col justify-between gap-3">
                <div className="min-w-0 space-y-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-gold uppercase">
                      {AI_CRAFT_PANEL.eyebrow}
                    </p>
                    <h3
                      className={`mt-1 font-serif font-bold break-words text-cream ${
                        activeShoji === 2 ? "text-xl sm:text-2xl" : "text-xl lg:text-lg"
                      }`}
                    >
                      {AI_CRAFT_PANEL.title}
                    </h3>
                  </div>

                  <div
                    className={`grid min-w-0 gap-2 ${
                      activeShoji === 2
                        ? "sm:grid-cols-3"
                        : "sm:grid-cols-3 lg:grid-cols-1"
                    }`}
                  >
                    {AI_CRAFT_PANEL.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="min-w-0 border border-gold/30 bg-ink/75 p-2.5 backdrop-blur-[1px] sm:p-3"
                      >
                        <p className="font-mono text-[10px] font-bold tracking-wider break-words text-gold uppercase">
                          {item.label}
                        </p>
                        <p
                          className={`mt-1 text-[11.5px] leading-relaxed text-cream/85 ${
                            activeShoji === 2 ? "block" : "block lg:hidden"
                          }`}
                        >
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className={`flex-wrap gap-1.5 pt-1 ${
                    activeShoji === 2 ? "flex" : "flex lg:hidden"
                  }`}
                >
                  {AI_CRAFT_PANEL.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-gold/55 bg-gold/10 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-gold uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {activeShoji !== 2 && (
                <p className="mt-auto hidden pt-3 font-mono text-[10px] font-semibold tracking-wider text-gold uppercase lg:block">
                  Hover or tap to expand →
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
