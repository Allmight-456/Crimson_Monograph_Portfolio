"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { InteractiveHalftone } from "@/components/fx/InteractiveHalftone";
import { ArchButton } from "@/components/ui/ArchButton";
import { HALFTONE_MODES, SITE_META } from "@/content/facts";

gsap.registerPlugin(ScrollTrigger);

export function HeroEdition() {
  const [shaderIdx, setShaderIdx] = useState(0);

  const trackRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const frameGridRef = useRef<HTMLDivElement | null>(null);
  const horizonRuleRef = useRef<HTMLDivElement | null>(null);
  const leftTitleRef = useRef<HTMLDivElement | null>(null);
  const rightTitleRef = useRef<HTMLDivElement | null>(null);
  const pip1Ref = useRef<HTMLDivElement | null>(null);
  const pip2Ref = useRef<HTMLDivElement | null>(null);
  const pip3Ref = useRef<HTMLDivElement | null>(null);
  const scatterRef = useRef<number>(0);

  const preset = HALFTONE_MODES[shaderIdx] ?? HALFTONE_MODES[0];

  const cycleShader = () => {
    setShaderIdx((idx) => (idx + 1) % HALFTONE_MODES.length);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Nobunaga-inspired lacquer shoji curtain part on mount
      if (leftCurtainRef.current && rightCurtainRef.current) {
        gsap.to(leftCurtainRef.current, {
          scaleX: 0,
          duration: 0.78,
          ease: "power3.inOut",
          transformOrigin: "left center",
          onComplete: () => {
            if (leftCurtainRef.current) leftCurtainRef.current.style.display = "none";
          },
        });
        gsap.to(rightCurtainRef.current, {
          scaleX: 0,
          duration: 0.78,
          ease: "power3.inOut",
          transformOrigin: "right center",
          onComplete: () => {
            if (rightCurtainRef.current) rightCurtainRef.current.style.display = "none";
          },
        });
      }

      if (horizonRuleRef.current) {
        gsap.fromTo(
          horizonRuleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            delay: 0.18,
            ease: "power3.out",
            transformOrigin: "center center",
          },
        );
      }

      gsap.from("[data-hero-enter]", {
        y: 22,
        duration: 0.7,
        delay: 0.25,
        stagger: 0.08,
        ease: "power3.out",
      });

      // Scrubbed sticky-peel & multi-plane opposing parallax across the 132vh track
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scatterRef.current = self.progress * 0.9;
        },
      });

      if (stageRef.current) {
        gsap.to(stageRef.current, {
          scale: 0.9,
          rotateX: 4,
          opacity: 0.35,
          transformPerspective: 1400,
          transformOrigin: "center center",
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (frameGridRef.current) {
        gsap.to(frameGridRef.current, {
          y: -55,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (leftTitleRef.current) {
        gsap.to(leftTitleRef.current, {
          y: -115,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (rightTitleRef.current) {
        gsap.to(rightTitleRef.current, {
          y: 95,
          x: -24,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      const pipTargets: Array<[HTMLDivElement | null, number]> = [
        [pip1Ref.current, -70],
        [pip2Ref.current, 55],
        [pip3Ref.current, -90],
      ];
      pipTargets.forEach(([node, yOffset]) => {
        if (!node) return;
        gsap.to(node, {
          y: yOffset,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={trackRef}
      className="relative bg-crimson text-cream lg:h-[132vh]"
    >
      {/* Sticky Depth-Peel Stage (no overflow-hidden on outer track so sticky works) */}
      <div
        ref={stageRef}
        className="relative flex min-h-[90vh] flex-col justify-between overflow-hidden px-5 pt-7 pb-8 will-change-transform sm:px-8 sm:pt-9 sm:pb-10 lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] lg:min-h-0 lg:px-10 lg:pt-9 lg:pb-8"
      >
        {/* Nobunaga Shoji Curtain Shutters */}
        <div
          ref={leftCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 border-r-2 border-gold/75 bg-oxblood motion-reduce:hidden"
        />
        <div
          ref={rightCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 border-l-2 border-gold/75 bg-oxblood motion-reduce:hidden"
        />

        {/* Deep Architectural Hairline Frame + Parallax Horizon Line */}
        <div
          ref={frameGridRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 border border-gold/30 sm:inset-5"
        >
          <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-gold" />
          <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-gold" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-gold" />
          <span className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-gold" />
        </div>
        <div
          ref={horizonRuleRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-1/2 h-px bg-gold/20"
        />

        {/* Centerpiece: Unobstructed Interactive Bayer Halftone Portrait */}
        <div className="relative z-10 order-2 my-3 h-[330px] w-full md:h-[420px] lg:order-none lg:absolute lg:inset-y-2 lg:left-1/2 lg:z-0 lg:my-0 lg:h-auto lg:w-[38%] lg:-translate-x-1/2 xl:w-[40%]">
          <InteractiveHalftone
            imageSrc="/art/ishan-cutout.png"
            dotColor={preset.dotLight}
            accentColor={preset.accent}
            mode="cutout"
            shaderMode={preset.id}
            scatterRef={scatterRef}
            onDoubleClick={cycleShader}
            className="cursor-crosshair"
          />
        </div>

        {/* Top Row: Role Plate + Left Monumental Headline + Right Parallax Telemetry */}
        <div className="pointer-events-none relative z-10 order-1 mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-6 lg:order-none">
          <div ref={leftTitleRef} className="max-w-sm lg:max-w-[285px] xl:max-w-[310px]">
            <div
              data-hero-enter
              className="inline-flex items-center gap-2 border border-gold/50 bg-ink/65 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-cream uppercase backdrop-blur-sm"
            >
              <span className="h-2 w-2 bg-gold" />
              <span>{SITE_META.positioning}</span>
            </div>

            <h1
              data-hero-enter
              className="mt-4 font-sans text-5xl leading-[0.94] font-bold tracking-tight sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]"
            >
              {SITE_META.heroLeftLines[0]}
              <br />
              <span className="font-serif italic font-semibold text-gold">
                {SITE_META.heroLeftLines[1]}
              </span>
            </h1>
          </div>

          {/* Laptop Parallax Telemetry Pips */}
          <div className="hidden flex-col items-end gap-3.5 pt-2 font-mono text-[11px] lg:flex">
            <div
              ref={pip1Ref}
              data-hero-enter
              className="flex items-start gap-2.5 border border-gold/30 bg-ink/65 px-3 py-1.5 backdrop-blur-sm"
            >
              <span className="mt-1 h-2 w-2 shrink-0 bg-gold" />
              <div>
                <div className="font-bold text-cream">AGENT HARNESSES</div>
                <div className="text-cream/70">MCP · HYBRID RAG · EVALS</div>
              </div>
            </div>

            <div
              ref={pip2Ref}
              data-hero-enter
              className="mr-10 flex items-start gap-2.5 border border-gold/30 bg-ink/65 px-3 py-1.5 backdrop-blur-sm"
            >
              <span className="mt-1 h-2 w-2 shrink-0 bg-vermilion" />
              <div>
                <div className="font-bold text-cream">GO · PYTHON · TS</div>
                <div className="text-cream/70">DISTRIBUTED SYSTEMS</div>
              </div>
            </div>

            <div
              ref={pip3Ref}
              data-hero-enter
              className="flex items-start gap-2.5 border border-gold/30 bg-ink/65 px-3 py-1.5 backdrop-blur-sm"
            >
              <span className="mt-1 h-2 w-2 shrink-0 bg-gold" />
              <div>
                <div className="font-bold text-cream">K8S · CLOUD · RCA</div>
                <div className="text-cream/70">GKE · GCP · AWS · GRAFANA</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Thesis + Architectural Plates + Right Counterbalance Name */}
        <div className="pointer-events-none relative z-10 order-3 mx-auto mt-auto flex w-full max-w-7xl flex-col gap-5 pt-2 lg:order-none lg:flex-row lg:items-end lg:justify-between lg:pt-10">
          <div data-hero-enter className="space-y-4 lg:max-w-[285px] xl:max-w-[315px]">
            <p className="text-sm leading-relaxed text-cream/92 sm:text-[15px]">
              {SITE_META.thesis}
            </p>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
              <ArchButton href="#systems" variant="cream" size="md">
                <span>Inspect Systems</span>
                <ArrowDownRight className="arch-arrow h-4 w-4" />
              </ArchButton>

              <ArchButton href="#work" variant="ink" size="md">
                <span>Shipped Spine</span>
                <ArrowDownRight className="arch-arrow h-4 w-4" />
              </ArchButton>

              <ArchButton
                href={SITE_META.links.github}
                target="_blank"
                rel="noreferrer"
                variant="ghost"
                size="md"
              >
                <span>GitHub</span>
                <ArrowUpRight className="arch-arrow h-3.5 w-3.5" />
              </ArchButton>
            </div>

            <div className="pointer-events-auto pt-0.5">
              <ArchButton
                onClick={cycleShader}
                variant="ink"
                size="xs"
                title="Cycle halftone portrait ink mode (or double-click portrait)"
              >
                <Sparkles className="h-3 w-3 text-vermilion" />
                <span>INK: {preset.label}</span>
                <span className="text-cream/55">· 2×CLICK</span>
              </ArchButton>
            </div>
          </div>

          <div
            ref={rightTitleRef}
            data-hero-enter
            className="text-left lg:text-right"
          >
            <p className="font-sans text-4xl leading-[0.94] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              {SITE_META.heroRightLines[0]}
              <br />
              <span className="font-serif italic font-semibold text-gold">
                {SITE_META.heroRightLines[1]}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
