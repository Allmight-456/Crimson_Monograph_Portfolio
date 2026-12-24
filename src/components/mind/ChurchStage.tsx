"use client";

import { useRef } from "react";
import { InteractiveHalftone } from "@/components/fx/InteractiveHalftone";
import { HALFTONE_MODES } from "@/content/facts";
import { useScene } from "@/three/useScene";

/** Hagia Sophia, raised course by course as the section scrolls into view. */
export function ChurchStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const scatterRef = useRef(0);
  const { status } = useScene(hostRef, async (host, signal) => {
    const { mountChurch } = await import("@/three/church/hagia");
    return mountChurch(
      host,
      () => {
        const rect = host.getBoundingClientRect();
        const middle = rect.top + rect.height / 2;
        // Nothing built while it is below the fold, complete just before centre
        return Math.min(1, Math.max(0, (1.22 - middle / window.innerHeight) / 0.64));
      },
      signal,
    );
  });

  return (
    <div className="relative h-[440px] w-full sm:h-[560px] lg:h-[660px]">
      {status === "unavailable" ? (
        <InteractiveHalftone
          imageSrc="/art/hagia-sophia-dome.jpg"
          dotColor={HALFTONE_MODES[0].dotLight}
          accentColor={HALFTONE_MODES[0].accent}
          mode="plate"
          shaderMode={HALFTONE_MODES[0].id}
          scatterRef={scatterRef}
        />
      ) : (
        <div
          ref={hostRef}
          role="img"
          aria-label="A three-dimensional model of Hagia Sophia. Drag to turn it."
          className={`absolute inset-0 transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
