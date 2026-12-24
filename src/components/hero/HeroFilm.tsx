"use client";

import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { preload } from "react-dom";
import { InteractiveHalftone } from "@/components/fx/InteractiveHalftone";
import { ArchButton } from "@/components/ui/ArchButton";
import { HALFTONE_MODES, SITE_META } from "@/content/facts";
import type { AnchorId, Film, FilmFrame } from "@/three/hero/film";

/** What the props on the desk stand for. `x` / `y` place the label as a fraction of the stage. */
const SAMPLES: Array<{ anchor: AnchorId; title: string; detail: string; x: number; y: number }> = [
  { anchor: "network", title: "Agent harnesses", detail: "MCP · Hybrid RAG · Evals", x: 0.3, y: 0.13 },
  { anchor: "bust", title: "Distributed systems", detail: "Go · Kubernetes · GCP · AWS", x: 0.615, y: 0.13 },
  { anchor: "book", title: "LLM internals", detail: "Sampling · Attention · KV cache", x: 0.845, y: 0.15 },
];
const MOSAIC = 11;

/** Fades a caption in over [a,b] and out over [c,d] of the film. */
function windowed(p: number, a: number, b: number, c: number, d: number) {
  const up = Math.min(1, Math.max(0, (p - a) / Math.max(1e-6, b - a)));
  const down = Math.min(1, Math.max(0, (p - c) / Math.max(1e-6, d - c)));
  return up * (1 - down);
}

const ACTS: Array<[number, number, number, number]> = [
  [-1, -0.5, 0.05, 0.13],
  [0.16, 0.22, 0.31, 0.36],
  [0.39, 0.45, 0.53, 0.58],
  [0.6, 0.65, 0.71, 0.76],
];

export function HeroFilm() {
  preload("/models/ishan.glb", { as: "fetch", crossOrigin: "anonymous" });
  preload("/models/ishan-paint.webp", { as: "image", crossOrigin: "anonymous" });
  const trackRef = useRef<HTMLElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const actRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shadeRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Array<SVGLineElement | null>>([]);
  const dotRefs = useRef<Array<SVGRectElement | null>>([]);
  const boxRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const scatterRef = useRef(0);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    const track = trackRef.current;
    const host = hostRef.current;
    if (!track || !host) return;
    const controller = new AbortController();
    let film: Film | null = null;
    let frameCount = 0;

    const progress = () => {
      const travel = track.offsetHeight - window.innerHeight;
      if (travel <= 1) return 0;
      return Math.min(1, Math.max(0, -track.getBoundingClientRect().top / travel));
    };

    const paintActs = (p: number) => {
      ACTS.forEach((range, i) => {
        const node = actRefs.current[i];
        if (!node) return;
        const o = windowed(p, ...range);
        const lift = p < range[1] ? (1 - o) * 34 : (o - 1) * 34;
        node.style.opacity = o.toFixed(3);
        node.style.transform = `translate3d(0,${lift.toFixed(1)}px,0)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      // The title's ground shade lifts for the close-up, where the caption sits beside him instead.
      if (shadeRef.current) shadeRef.current.style.opacity = (1 - windowed(p, 0.1, 0.18, 0.36, 0.44)).toFixed(3);
      if (veilRef.current) veilRef.current.style.opacity = Math.max(0, (p - 0.94) / 0.06).toFixed(3);
    };

    const paintSamples = ({ progress: p, anchors, canvas, width, height }: FilmFrame) => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      const o = windowed(p, -1, -0.5, 0.02, 0.08);
      overlay.style.opacity = o.toFixed(3);
      if (o < 0.01 || width < 1024) return;
      const ratio = canvas.width / width;
      const refresh = frameCount++ % 5 === 0;
      SAMPLES.forEach((sample, i) => {
        const at = anchors[sample.anchor];
        const box = boxRefs.current[i];
        const x = sample.x * width;
        const y = sample.y * height;
        const size = box?.clientWidth ?? 0;
        const line = lineRefs.current[i];
        const dot = dotRefs.current[i];
        // Leave from whichever side of the swatch faces the object.
        const startX = at.x > x + size ? x + size : x;
        line?.setAttribute("x1", startX.toFixed(1));
        line?.setAttribute("y1", (y + size / 2).toFixed(1));
        line?.setAttribute("x2", at.x.toFixed(1));
        line?.setAttribute("y2", at.y.toFixed(1));
        dot?.setAttribute("x", (at.x - 4).toFixed(1));
        dot?.setAttribute("y", (at.y - 4).toFixed(1));
        if (!refresh || !box) return;
        const ctx = box.getContext("2d");
        if (!ctx) return;
        const span = 74 * ratio;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(canvas, at.x * ratio - span / 2, at.y * ratio - span / 2, span, span, 0, 0, MOSAIC, MOSAIC);
      });
    };

    import("@/three/hero/film")
      .then(({ mountFilm }) =>
        mountFilm(
          host,
          progress,
          (frame) => {
            paintActs(frame.progress);
            paintSamples(frame);
          },
          () => setStatus("ready"),
          controller.signal,
        ),
      )
      .then((mounted) => {
        if (controller.signal.aborted) mounted?.dispose();
        else film = mounted;
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("unavailable");
      });

    return () => {
      controller.abort();
      film?.dispose();
    };
  }, []);

  const unavailable = status === "unavailable";
  return (
    <section
      id="top"
      data-film={status}
      ref={trackRef}
      aria-label={`${SITE_META.name}, ${SITE_META.positioning}`}
      className={`relative -mt-12 bg-ink text-ivory sm:-mt-14 motion-reduce:h-auto ${unavailable ? "" : "h-[520svh]"}`}
    >
      <div className="sticky top-0 isolate h-[100svh] min-h-[560px] overflow-hidden bg-scarlet">
        {/* The opening frame, rendered ahead of time so the desk is there before WebGL is */}
        {!unavailable && (
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet="/art/hero-still-tall.webp" />
            <img
              src="/art/hero-still.webp"
              alt=""
              fetchPriority="high"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            />
          </picture>
        )}
        <div
          ref={hostRef}
          className={`absolute inset-0 -z-10 transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {unavailable && <FlatPortrait scatterRef={scatterRef} />}

        <div
          ref={shadeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-[46%] bg-gradient-to-t from-ink/80 via-ink/35 to-transparent"
        />

        {/* Swatches sampled live from the scene, tied to what they were taken from */}
        <div
          ref={overlayRef}
          className={`pointer-events-none absolute inset-0 hidden transition-[visibility] delay-1000 lg:block ${status === "ready" ? "visible" : "invisible"}`}
        >
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
            {SAMPLES.map((s, i) => (
              <g key={s.anchor} stroke="#FAF7F0" strokeWidth="1" fill="none">
                <line
                  ref={(n) => {
                    lineRefs.current[i] = n;
                  }}
                  strokeOpacity="0.75"
                />
                <rect
                  ref={(n) => {
                    dotRefs.current[i] = n;
                  }}
                  width="8"
                  height="8"
                />
              </g>
            ))}
          </svg>
          {SAMPLES.map((s, i) => (
            <div
              key={s.anchor}
              className="absolute flex w-[200px] flex-col gap-2"
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
            >
              <canvas
                ref={(n) => {
                  boxRefs.current[i] = n;
                }}
                width={MOSAIC}
                height={MOSAIC}
                aria-hidden="true"
                className="h-[72px] w-[72px] border border-ivory/80 [image-rendering:pixelated]"
              />
              <p className="text-[13px] leading-snug font-semibold text-ivory">
                {s.title}
                <span className="block font-normal text-ivory/80">{s.detail}</span>
              </p>
            </div>
          ))}
        </div>

        {/* I — the name */}
        <div ref={(n) => {
              actRefs.current[0] = n;
            }} className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-10 sm:pb-8">
          <h1 className="film-title text-center text-[clamp(4.4rem,18.2vw,19rem)] whitespace-nowrap max-sm:text-left max-sm:text-[25vw] max-sm:whitespace-normal">
            Ishan <br className="sm:hidden" />
            <em>Kumar</em>
          </h1>
          <div className="mt-3 flex flex-col gap-4 sm:mt-5 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[34rem] text-[15px] leading-relaxed text-ivory/90">{SITE_META.thesis}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <ArchButton href="#work" variant="cream" size="md">
                <span>Open the archive</span>
                <ArrowDownRight className="arch-arrow h-4 w-4" />
              </ArchButton>
              <ArchButton href={SITE_META.links.github} target="_blank" rel="noreferrer" variant="ghost" size="md">
                <span>GitHub</span>
                <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
              </ArchButton>
            </div>
          </div>
        </div>

        {!unavailable && (
          <>
            {/* II — close on the bust */}
            <div ref={(n) => {
              actRefs.current[1] = n;
            }} className="film-act bottom-[9%] left-0 px-5 sm:px-10 lg:top-[13%] lg:right-[4vw] lg:bottom-auto lg:left-auto lg:px-0">
              <p className="film-title text-[clamp(4rem,9.4vw,11rem)]">
                Builds
                <br />
                <em>agents,</em>
              </p>
            </div>

            {/* III — the set revealed */}
            <div ref={(n) => {
              actRefs.current[2] = n;
            }} className="film-act inset-x-0 bottom-[6%] px-5 text-center sm:px-10">
              <p className="film-title text-[clamp(3.4rem,11.5vw,12.5rem)] sm:whitespace-nowrap">
                keeps them <em>running.</em>
              </p>
            </div>

            {/* IV — the hall */}
            <div ref={(n) => {
              actRefs.current[3] = n;
            }} className="film-act inset-x-0 bottom-[6%] px-5 text-center sm:px-10">
              <p className="film-title text-[clamp(3.4rem,11.5vw,12.5rem)] sm:whitespace-nowrap">
                Systems <em>that endure.</em>
              </p>
            </div>
          </>
        )}

        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent opacity-0"
        />

        {status === "ready" && <ScrollCue />}
      </div>
    </section>
  );
}

function ScrollCue() {
  return (
    <a
      href="#systems"
      aria-label="Skip the opening and go to Chapter II"
      className="absolute top-[calc(100%-2.75rem)] left-1/2 hidden -translate-x-1/2 p-2 text-ivory/80 transition-colors hover:text-ivory lg:block motion-reduce:lg:hidden"
    >
      <ArrowDown className="h-5 w-5" />
    </a>
  );
}

/** Shown only where WebGL is missing. */
function FlatPortrait({ scatterRef }: { scatterRef: RefObject<number> }) {
  const preset = HALFTONE_MODES[0];
  return (
    <div className="absolute inset-x-0 top-14 bottom-[30%] -z-10 mx-auto max-w-2xl">
      <InteractiveHalftone
        imageSrc="/art/ishan-cutout.png"
        dotColor={preset.dotLight}
        accentColor={preset.accent}
        mode="cutout"
        shaderMode={preset.id}
        scatterRef={scatterRef}
      />
    </div>
  );
}
