"use client";

import { Trophy } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  GoldHorizonBeam,
  PerspectiveStageReveal,
  usePrefersReducedMotion,
} from "@/components/fx/ChapterTransition";
import { ArchButton } from "@/components/ui/ArchButton";
import {
  FORMATIONS,
  MATCHDAY_433_SLOTS,
  TECH_STACK_GROUPS,
  type SkillItem,
} from "@/content/facts";

const FORMATION_COLUMN_META: Record<string, string> = {
  rasputin: "Single-loop agent",
  amadeus: "Governance plane",
  ticketflow: "Concurrency API",
  "emergent-prod": "Prod RCA harness",
};

export function TacticalArena() {
  const boardWrapRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const { scrollYProgress: boardProgress } = useScroll({
    target: boardWrapRef,
    offset: ["start 0.96", "start 0.45"],
  });

  // Scroll-scrubbed Shoji clip-path expansion (smoothly reverses on scroll-up)
  const boardClipPath = useTransform(
    boardProgress,
    [0, 1],
    ["inset(0% 10% 0% 10%)", "inset(0% 0% 0% 0%)"],
  );
  const boardScale = useTransform(boardProgress, [0, 1], [0.95, 1]);

  // ±4° 3D cursor perspective tilt + Antique Gold radial sheen on Laptop pointer move
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);

  const rotateX = useSpring(rawTiltX, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawTiltY, { stiffness: 180, damping: 24 });
  const sheenBackground = useMotionTemplate`radial-gradient(520px circle at ${rawSheenX}% ${rawSheenY}%, rgba(212, 175, 90, 0.12), transparent 62%)`;

  const handleBoardMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== "mouse" || window.innerWidth < 1024) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    rawTiltY.set((nx - 0.5) * 8);
    rawTiltX.set((0.5 - ny) * 8);
    rawSheenX.set(nx * 100);
    rawSheenY.set(ny * 100);
  };

  const handleBoardLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    rawSheenX.set(50);
    rawSheenY.set(50);
  };

  const [activeFormationId, setActiveFormationId] = useState(FORMATIONS[0].id);
  const [selectedNodeIdx, setSelectedNodeIdx] = useState(3);
  const [matchdayPinned, setMatchdayPinned] = useState(false);
  const [matchdayPreview, setMatchdayPreview] = useState(false);
  const [hoveredColIdx, setHoveredColIdx] = useState<number | null>(null);
  const matchdayActive = matchdayPinned || matchdayPreview;

  const [activeGroupId, setActiveGroupId] = useState(TECH_STACK_GROUPS[4].id);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(
    TECH_STACK_GROUPS[4].items[0],
  );

  const dagHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stackHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTrackedColRef = useRef<number | null>(null);

  const clearTimer = (
    timerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>,
  ) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer(dagHoverTimerRef);
      clearTimer(stackHoverTimerRef);
    };
  }, []);

  const activateColumn = useCallback(
    (colIdx: number, immediate = false) => {
      setHoveredColIdx(colIdx);

      if (colIdx === 4) {
        clearTimer(dagHoverTimerRef);
        setMatchdayPreview(true);
        return;
      }

      const targetFormation = FORMATIONS[colIdx];
      if (!targetFormation) return;

      setMatchdayPreview(false);
      clearTimer(dagHoverTimerRef);

      if (immediate) {
        setActiveFormationId(targetFormation.id);
        setSelectedNodeIdx(3);
        return;
      }

      dagHoverTimerRef.current = setTimeout(() => {
        setActiveFormationId(targetFormation.id);
        setSelectedNodeIdx(3);
        dagHoverTimerRef.current = null;
      }, 60);
    },
    [],
  );

  const handleUpperZoneMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    const colIdx = Math.min(4, Math.max(0, Math.floor(ratio * 5)));
    if (lastTrackedColRef.current === colIdx && hoveredColIdx === colIdx) {
      return;
    }
    lastTrackedColRef.current = colIdx;
    activateColumn(colIdx);
  };

  const handleUpperZoneLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    lastTrackedColRef.current = null;
    setHoveredColIdx(null);
    clearTimer(dagHoverTimerRef);
  };

  const handleArenaStageLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    lastTrackedColRef.current = null;
    setHoveredColIdx(null);
    clearTimer(dagHoverTimerRef);
    setMatchdayPreview(false);
  };

  const formation =
    FORMATIONS.find((f) => f.id === activeFormationId) ?? FORMATIONS[0];
  const activeNode = formation.nodes[selectedNodeIdx] ?? formation.nodes[0];
  const activeMatchdaySlot =
    MATCHDAY_433_SLOTS[selectedNodeIdx] ?? MATCHDAY_433_SLOTS[0];

  const activeGroup =
    TECH_STACK_GROUPS.find((g) => g.id === activeGroupId) ?? TECH_STACK_GROUPS[0];

  return (
    <section
      id="systems"
      className="relative z-10 overflow-x-clip border-t border-gold/40 bg-ink py-20 text-cream shadow-[0_-28px_70px_rgba(0,0,0,0.62)] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <PerspectiveStageReveal>
          <div onPointerLeave={handleArenaStageLeave}>
            {/* Full-Width Tall Vertical-Column Hover Zone: Headline + 5-Column Switcher + Gold Horizon Beam */}
            <div
              onPointerMove={handleUpperZoneMove}
              onPointerLeave={handleUpperZoneLeave}
              className="relative border-b border-gold/25 pt-2 pb-7"
            >
              {/* Subtle vertical column guide tint visible while sweeping the upper zone on desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden grid-cols-5 gap-2.5 lg:grid"
              >
                {[0, 1, 2, 3, 4].map((col) => (
                  <div
                    key={col}
                    className={`border-x transition-colors duration-200 ${
                      hoveredColIdx === col
                        ? col === 4
                          ? "border-gold/30 bg-gold/[0.04]"
                          : "border-vermilion/25 bg-crimson/[0.05]"
                        : "border-transparent"
                    }`}
                  />
                ))}
              </div>

              <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold tracking-[0.16em] text-gold uppercase">
                    CHAPTER II // PRODUCTION ARCHITECTURE TOPOLOGIES
                  </p>
                  <h2 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
                    Production Architecture{" "}
                    <span className="italic font-normal text-gold">Topologies</span>
                  </h2>
                </div>
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-cream/70 uppercase">
                  Sweep any vertical column · Click Matchday 4-3-3 to pin pitch across projects
                </p>
              </div>

              {/* 5-Column Full-Width Architectural Switcher Rail */}
              <div className="relative z-10 mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {FORMATIONS.map((f, idx) => {
                  const active = f.id === formation.id;
                  const colHovered = hoveredColIdx === idx;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        activateColumn(idx);
                      }}
                      onClick={() => {
                        lastTrackedColRef.current = idx;
                        activateColumn(idx, true);
                      }}
                      aria-pressed={active}
                      style={{ "--arch-wipe-bg": active ? "#7C1D1A" : "#C8281E" } as CSSProperties}
                      className={`arch-plate group relative flex min-h-[78px] w-full flex-col items-start justify-between border px-4 py-3 text-left font-mono transition-colors duration-200 sm:min-h-[86px] ${
                        active
                          ? "border-gold bg-vermilion text-ivory ring-1 ring-gold ring-offset-1 ring-offset-ink"
                          : colHovered
                            ? "border-gold bg-charcoal text-cream"
                            : "border-cream/30 bg-charcoal/85 text-cream hover:border-gold hover:text-ivory"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 z-20 h-1.5 w-1.5 border-t border-l border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 z-20 h-1.5 w-1.5 border-t border-r border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 z-20 h-1.5 w-1.5 border-b border-l border-gold"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-0 z-20 h-1.5 w-1.5 border-r border-b border-gold"
                      />

                      <span
                        className={`relative z-10 text-[10px] font-bold tracking-[0.14em] uppercase ${
                          active ? "text-gold" : "text-gold/85 group-hover:text-ivory"
                        }`}
                      >
                        [{f.code}]
                      </span>
                      <span className="relative z-10 mt-1 text-xs leading-tight font-bold tracking-[0.06em] uppercase sm:text-[13px]">
                        {f.title}
                      </span>
                      <span
                        className={`relative z-10 mt-1 text-[10px] font-medium ${
                          active ? "text-ivory/85" : "text-cream/65 group-hover:text-ivory/90"
                        }`}
                      >
                        {FORMATION_COLUMN_META[f.id] ?? "System DAG"}
                      </span>
                    </button>
                  );
                })}

                {/* Column 5: Matchday 4-3-3 Tactical Pitch Lens */}
                <button
                  type="button"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    activateColumn(4, true);
                  }}
                  onClick={() => {
                    clearTimer(dagHoverTimerRef);
                    const next = !matchdayPinned;
                    setMatchdayPinned(next);
                    if (!next) {
                      setMatchdayPreview(false);
                    }
                  }}
                  aria-pressed={matchdayPinned}
                  title="Hover to preview or click to pin 4-3-3 False Nine tactical pitch lens"
                  style={
                    {
                      "--arch-wipe-bg": matchdayActive ? "#9E6B43" : "#D4AF5A",
                    } as CSSProperties
                  }
                  className={`arch-plate group relative col-span-2 flex min-h-[78px] w-full flex-col items-start justify-between border px-4 py-3 text-left font-mono transition-colors duration-200 sm:col-span-1 sm:min-h-[86px] ${
                    matchdayActive
                      ? "border-gold bg-gold text-ink ring-1 ring-gold ring-offset-1 ring-offset-ink"
                      : hoveredColIdx === 4
                        ? "border-gold bg-ink text-cream"
                        : "border-gold/55 bg-ink/85 text-cream hover:border-gold hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 z-20 h-1.5 w-1.5 border-t border-l border-gold"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 z-20 h-1.5 w-1.5 border-t border-r border-gold"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 z-20 h-1.5 w-1.5 border-b border-l border-gold"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 z-20 h-1.5 w-1.5 border-r border-b border-gold"
                  />

                  <span
                    className={`relative z-10 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase ${
                      matchdayActive ? "text-ink/80" : "text-gold group-hover:text-ink"
                    }`}
                  >
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span>{matchdayPinned ? "PINNED LENS" : "PITCH LENS"}</span>
                  </span>
                  <span className="relative z-10 mt-1 text-xs leading-tight font-bold tracking-[0.06em] uppercase sm:text-[13px]">
                    Matchday 4-3-3
                  </span>
                  <span
                    className={`relative z-10 mt-1 text-[10px] font-medium ${
                      matchdayActive ? "text-ink/85" : "text-cream/70 group-hover:text-ink/85"
                    }`}
                  >
                    {matchdayPinned
                      ? "Click to release pin"
                      : "Hover preview · Click pin"}
                  </span>
                </button>
              </div>
            </div>

            <GoldHorizonBeam className="mt-6 mb-2" />

            {/* Scroll-Scrubbed Shoji Clip-Path + 3D Cursor Tilt Vector Topology Board */}
            <div
              ref={boardWrapRef}
              style={{ perspective: "1200px" }}
              className="mt-6"
            >
          <motion.div
            onPointerMove={handleBoardMove}
            onPointerLeave={handleBoardLeave}
            style={{
              clipPath: reducedMotion ? "none" : boardClipPath,
              scale: reducedMotion ? 1 : boardScale,
              rotateX: reducedMotion ? 0 : rotateX,
              rotateY: reducedMotion ? 0 : rotateY,
              transformStyle: "preserve-3d",
            }}
            className="relative border-2 border-gold/45 bg-charcoal p-4 shadow-2xl will-change-transform sm:p-6"
          >
            {/* Dynamic cursor highlight overlay */}
            <motion.div
              aria-hidden="true"
              style={{ background: sheenBackground }}
              className="pointer-events-none absolute inset-0 z-0"
            />

            <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cream/75">
              <span>
                {matchdayActive
                  ? `MATCHDAY 4-3-3 FALSE NINE LENS — ${formation.title} NODES MAPPED TO HALF-SPACE GEOMETRY`
                  : formation.subtitle}
              </span>
              <span className="text-gold">HOVER OR CLICK ANY NODE TO INSPECT INVARIANT</span>
            </div>

            <svg
              viewBox="0 0 700 240"
              className="relative z-10 h-auto w-full select-none"
              role="img"
              aria-label={`${formation.title} architecture topology`}
            >
              <rect
                x="10"
                y="10"
                width="680"
                height="220"
                rx="0"
                fill="none"
                stroke="rgba(212, 175, 90, 0.28)"
                strokeWidth="1.2"
              />
              <line
                x1="350"
                y1="10"
                x2="350"
                y2="230"
                stroke="rgba(245, 239, 228, 0.16)"
                strokeWidth="1"
              />
              <circle
                cx="350"
                cy="120"
                r="42"
                fill="none"
                stroke="rgba(245, 239, 228, 0.16)"
                strokeWidth="1"
              />
              <rect
                x="10"
                y="62"
                width="66"
                height="116"
                fill="none"
                stroke="rgba(245, 239, 228, 0.14)"
                strokeWidth="1"
              />
              <rect
                x="624"
                y="62"
                width="66"
                height="116"
                fill="none"
                stroke="rgba(245, 239, 228, 0.14)"
                strokeWidth="1"
              />

              {formation.edges.map(([aIdx, bIdx, dashed], i) => {
                const rawA = formation.nodes[aIdx];
                const rawB = formation.nodes[bIdx];
                if (!rawA || !rawB) return null;

                const ax = matchdayActive ? MATCHDAY_433_SLOTS[aIdx]?.x ?? rawA.x : rawA.x;
                const ay = matchdayActive ? MATCHDAY_433_SLOTS[aIdx]?.y ?? rawA.y : rawA.y;
                const bx = matchdayActive ? MATCHDAY_433_SLOTS[bIdx]?.x ?? rawB.x : rawB.x;
                const by = matchdayActive ? MATCHDAY_433_SLOTS[bIdx]?.y ?? rawB.y : rawB.y;

                const mx = (ax + bx) / 2;
                const my = (ay + by) / 2 - (dashed || matchdayActive ? 22 : 12);
                const d = `M ${ax} ${ay} Q ${mx} ${my} ${bx} ${by}`;
                const connected =
                  aIdx === selectedNodeIdx || bIdx === selectedNodeIdx;

                return (
                  <motion.path
                    key={`${formation.id}-e-${i}-${matchdayActive ? "pitch" : "dag"}`}
                    d={d}
                    fill="none"
                    stroke={
                      connected
                        ? "#D4AF5A"
                        : dashed || matchdayActive
                          ? "rgba(200, 40, 30, 0.72)"
                          : "rgba(245, 239, 228, 0.48)"
                    }
                    strokeWidth={connected ? 2.5 : 1.5}
                    strokeDasharray={dashed || matchdayActive ? "5 4" : "none"}
                    initial={reducedMotion ? false : { pathLength: 0.35, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                );
              })}

              {formation.nodes.map((node, idx) => {
                const isSel = idx === selectedNodeIdx;
                const slot = MATCHDAY_433_SLOTS[idx];
                const targetX = matchdayActive && slot ? slot.x : node.x;
                const targetY = matchdayActive && slot ? slot.y : node.y;
                const roleLabel = matchdayActive && slot ? slot.role : node.role.toUpperCase();

                return (
                  <motion.g
                    key={`${formation.id}-${node.id}`}
                    initial={false}
                    animate={{ x: targetX, y: targetY }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 240, damping: 24 }
                    }
                    onMouseEnter={() => setSelectedNodeIdx(idx)}
                    onClick={() => setSelectedNodeIdx(idx)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label}: ${node.detail}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNodeIdx(idx);
                      }
                    }}
                  >
                    <circle cx={0} cy={0} r={22} fill="transparent" />
                    {isSel && (
                      <circle
                        cx={0}
                        cy={0}
                        r={18}
                        fill="none"
                        stroke="#D4AF5A"
                        strokeWidth="1.6"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={0}
                      cy={0}
                      r={11}
                      fill={node.color}
                      stroke="#F5EFE4"
                      strokeWidth={isSel ? 2.5 : 1.5}
                    />
                    <text
                      x={0}
                      y={-18}
                      textAnchor="middle"
                      fill="#D4AF5A"
                      fontSize="8.5"
                      fontFamily="var(--font-jetbrains), monospace"
                      fontWeight="700"
                    >
                      {roleLabel}
                    </text>
                    <text
                      x={0}
                      y={26}
                      textAnchor="middle"
                      fill="#F5EFE4"
                      fontSize="10.5"
                      fontFamily="var(--font-jetbrains), monospace"
                      fontWeight="700"
                    >
                      {node.label}
                    </text>
                  </motion.g>
                );
              })}
            </svg>

            <div className="relative z-10 mt-4 grid gap-3 sm:grid-cols-2">
              <div className="border border-cream/15 bg-ink/70 p-4">
                <p className="font-mono text-[10.5px] font-bold text-vermilion uppercase">
                  Selected Node · {activeNode.label} (
                  {matchdayActive ? activeMatchdaySlot.role : activeNode.role})
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cream/85">
                  {matchdayActive
                    ? `${activeMatchdaySlot.note} — ${activeNode.detail}`
                    : activeNode.detail}
                </p>
              </div>
              <div className="border border-cream/15 bg-ink/70 p-4">
                <p className="font-mono text-[10.5px] font-bold text-gold uppercase">
                  Core Architectural Guarantee
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cream/85">
                  {formation.invariant}
                </p>
              </div>
            </div>
          </motion.div>
          </div>
          </div>
        </PerspectiveStageReveal>

        {/* Compact Single-Panel Tabbed Stack Observatory */}
        <div className="mt-10 border border-gold/35 bg-charcoal p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/15 pb-4">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-gold uppercase">
                TECHNICAL STACK &amp; PROOF
              </p>
              <h3 className="mt-0.5 font-serif text-2xl font-bold text-cream sm:text-3xl">
                Tools anchored in <span className="italic font-normal text-gold">production work</span>
              </h3>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Stack categories">
              {TECH_STACK_GROUPS.map((group) => {
                const active = group.id === activeGroup.id;
                return (
                  <span
                    key={group.id}
                    role="none"
                    className="inline-flex py-1"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      clearTimer(stackHoverTimerRef);
                      if (group.id === activeGroupId) return;
                      stackHoverTimerRef.current = setTimeout(() => {
                        setActiveGroupId(group.id);
                        if (group.items[0]) setSelectedSkill(group.items[0]);
                        stackHoverTimerRef.current = null;
                      }, 60);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType !== "mouse") return;
                      clearTimer(stackHoverTimerRef);
                    }}
                  >
                    <ArchButton
                      role="tab"
                      ariaSelected={active}
                      onClick={() => {
                        clearTimer(stackHoverTimerRef);
                        setActiveGroupId(group.id);
                        if (group.items[0]) setSelectedSkill(group.items[0]);
                      }}
                      variant={active ? "crimson" : "ghost"}
                      size="sm"
                      active={active}
                    >
                      <span>{group.shortLabel}</span>
                    </ArchButton>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {activeGroup.items.map((item) => {
              const isSelected = selectedSkill.name === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => setSelectedSkill(item)}
                  onClick={() => setSelectedSkill(item)}
                  className={`border px-4 py-2 font-mono text-xs transition-colors sm:text-[13px] ${
                    isSelected
                      ? "border-vermilion bg-vermilion font-bold text-ivory"
                      : item.niche
                        ? "border-gold/55 bg-gold/10 font-semibold text-cream hover:border-vermilion"
                        : "border-cream/25 bg-ink/55 text-cream/85 hover:border-gold"
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-gold/45 bg-ink/80 px-4 py-2.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-[11px] font-bold text-gold uppercase">
                Verified Proof · {selectedSkill.name}:
              </span>
              <span className="text-xs font-medium text-cream sm:text-sm">
                {selectedSkill.proofs.join(" · ")}
              </span>
            </div>
            <span className="font-mono text-[10.5px] text-cream/65">
              {selectedSkill.proofs.length} cited surface{selectedSkill.proofs.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
