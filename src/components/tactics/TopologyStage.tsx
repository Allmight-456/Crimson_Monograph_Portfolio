"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MATCHDAY_433_SLOTS, type FormationTopology } from "@/content/facts";
import { useScene } from "@/three/useScene";

type TopologyStageProps = {
  formation: FormationTopology;
  matchday: boolean;
  selected: number;
  onSelect: (index: number) => void;
  /** Flat diagram for browsers without WebGL. */
  fallback: ReactNode;
};

/** The architecture as service blocks on a marble pitch. Labels are real buttons, pinned to the blocks. */
export function TopologyStage({ formation, matchday, selected, onSelect, fallback }: TopologyStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const latest = useRef({ formation, matchday, selected });
  const selectRef = useRef(onSelect);

  useEffect(() => {
    selectRef.current = onSelect;
  });

  const { sceneRef, status } = useScene(hostRef, async (host, signal) => {
    const { mountTopologyBoard } = await import("@/three/board/topology");
    return mountTopologyBoard(
      host,
      latest.current,
      (labels) => {
        labels.forEach((label, i) => {
          const node = labelRefs.current[i];
          if (node) node.style.transform = `translate3d(${label.x.toFixed(1)}px,${label.y.toFixed(1)}px,0) translateX(-50%)`;
        });
      },
      (index) => selectRef.current(index),
      signal,
    );
  });

  useEffect(() => {
    latest.current = { formation, matchday, selected };
    sceneRef.current?.set(latest.current);
  }, [formation, matchday, selected, status, sceneRef]);

  if (status === "unavailable") return <>{fallback}</>;

  return (
    <div className="relative h-[440px] w-full select-none sm:h-[430px] lg:h-[500px]">
      <div
        ref={hostRef}
        className={`absolute inset-0 transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="group"
        aria-label={`${formation.title} architecture topology`}
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
      >
        {formation.nodes.map((node, i) => {
          const isSelected = i === selected;
          const role = matchday ? (MATCHDAY_433_SLOTS[i]?.role ?? node.role) : node.role;
          return (
            <button
              key={i}
              ref={(n) => {
                labelRefs.current[i] = n;
              }}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${node.label}: ${node.detail}`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") onSelect(i);
              }}
              onClick={() => onSelect(i)}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-1 text-center whitespace-nowrap transition-opacity [text-shadow:0_1px_6px_#121010,0_0_2px_#121010] ${
                isSelected ? "z-10" : "max-md:pointer-events-none max-md:opacity-0"
              }`}
            >
              <span className={`block text-[13px] leading-tight font-semibold ${isSelected ? "text-ivory" : "text-cream/85"}`}>
                {node.label}
              </span>
              <span className={`block text-[11px] leading-tight capitalize ${isSelected ? "text-gold" : "text-gold/70"}`}>
                {role.toLowerCase()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
