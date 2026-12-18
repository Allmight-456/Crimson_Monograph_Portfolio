"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { HalftoneShaderMode } from "@/content/facts";
import { computeHalftoneRadius, getBayerThreshold } from "@/lib/halftone";

type Particle = {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  lum: number;
  sx: number;
  sy: number;
  isAccent: boolean;
  glyph: string;
};

type InteractiveHalftoneProps = {
  imageSrc: string;
  dotColor: string;
  accentColor: string;
  mode?: "plate" | "cutout";
  shaderMode?: HalftoneShaderMode;
  scatterProgress?: number;
  scatterRef?: RefObject<number>;
  onDoubleClick?: () => void;
  className?: string;
};

const CODE_GLYPHS = ["0", "1", "{", "}", "λ", "◈", "/"] as const;

function getBreakpointCols(width: number): number {
  if (width < 768) return 68;
  if (width < 1024) return 92;
  return 118;
}

export function InteractiveHalftone({
  imageSrc,
  dotColor,
  accentColor,
  mode = "plate",
  shaderMode = "crimson",
  scatterProgress = 0,
  scatterRef: externalScatterRef,
  onDoubleClick,
  className = "",
}: InteractiveHalftoneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorsRef = useRef({ dotColor, accentColor });
  const shaderRef = useRef<HalftoneShaderMode>(shaderMode);
  const fallbackScatterRef = useRef(scatterProgress);

  useEffect(() => {
    colorsRef.current = { dotColor, accentColor };
  }, [dotColor, accentColor]);

  useEffect(() => {
    shaderRef.current = shaderMode;
  }, [shaderMode]);

  useEffect(() => {
    fallbackScatterRef.current = scatterProgress;
  }, [scatterProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let rafId = 0;
    let inView = true;
    let disposed = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let pvx = 0;
    let pvy = 0;
    let time = 0;
    let currentCutoff = window.innerWidth < 768 ? 105 : 165;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;

    const buildParticles = () => {
      if (!img.complete || !img.naturalWidth || disposed) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const cols = getBreakpointCols(window.innerWidth);
      currentCutoff = window.innerWidth < 768 ? 105 : 165;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const aspect = img.naturalHeight / img.naturalWidth;
      let drawW = rect.width * 0.94;
      let drawH = drawW * aspect;
      if (drawH > rect.height * 0.95) {
        drawH = rect.height * 0.95;
        drawW = drawH / aspect;
      }
      const offsetX = (rect.width - drawW) / 2;
      const offsetY = (rect.height - drawH) / 2;

      const rows = Math.max(1, Math.round(cols * aspect));
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      const cellW = drawW / cols;
      const cellH = drawH / rows;
      const cellSize = Math.min(cellW, cellH);

      const next: Particle[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (mode === "cutout" && (x < 1 || x >= cols - 2 || y < 1 || y >= rows - 1)) {
            continue;
          }
          const i = (y * cols + x) * 4;
          const a = data[i + 3];
          if (a < 45) continue;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          const bayer = getBayerThreshold(x, y);
          const radius = computeHalftoneRadius(lum, bayer, cellSize, mode);
          if (radius <= 0) continue;

          const ox = offsetX + (x + 0.5) * cellW;
          const oy = offsetY + (y + 0.5) * cellH;
          const angle = Math.atan2(oy - rect.height / 2, ox - rect.width / 2);
          const distScale = 50 + ((x * 37 + y * 91) % 160);

          next.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            r: radius,
            lum,
            sx: Math.cos(angle) * distScale,
            sy: Math.sin(angle) * distScale - 35,
            isAccent: (x * 17 + y * 31) % 15 === 0,
            glyph: CODE_GLYPHS[(x * 7 + y * 13) % CODE_GLYPHS.length],
          });
        }
      }
      particles = next;
      if (reduced) {
        draw();
      }
    };

    img.onload = buildParticles;
    if (img.complete) buildParticles();

    const onResize = () => buildParticles();
    window.addEventListener("resize", onResize);

    // Track pointer across the whole window so zero sibling overlays block interaction
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (mx >= -70 && mx <= rect.width + 70 && my >= -70 && my <= rect.height + 70) {
        if (lastPointerX > -9000 && lastPointerY > -9000) {
          pvx = mx - lastPointerX;
          pvy = my - lastPointerY;
        }
        pointerX = mx;
        pointerY = my;
        lastPointerX = mx;
        lastPointerY = my;
      } else {
        pointerX = -9999;
        pointerY = -9999;
        lastPointerX = -9999;
        lastPointerY = -9999;
        pvx = 0;
        pvy = 0;
      }
    };

    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      lastPointerX = -9999;
      lastPointerY = -9999;
      pvx = 0;
      pvy = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    const draw = () => {
      if (!disposed && (inView || particles.length > 0)) {
        if (inView) {
          time += 0.026;
          pvx *= 0.85;
          pvy *= 0.85;
          const pointerSpeed = Math.hypot(pvx, pvy);

          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          ctx.clearRect(0, 0, w, h);

          const rawScatter =
            externalScatterRef?.current ?? fallbackScatterRef.current;
          const scatter = Math.max(0, Math.min(1, rawScatter));
          const { dotColor: dCol, accentColor: aCol } = colorsRef.current;
          const activeShader = shaderRef.current;

          if (activeShader === "glyph") {
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
          }

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const emberDrift =
              activeShader === "ember" && p.isAccent && !reduced
                ? -Math.abs(Math.sin(time * 0.9 + i * 0.13)) * 5.5
                : 0;
            const tx = p.ox + p.sx * scatter;
            const ty = p.oy + p.sy * scatter + emberDrift;

            if (!reduced) {
              const dx = p.x - pointerX;
              const dy = p.y - pointerY;
              const dist = Math.hypot(dx, dy);

              if (dist < currentCutoff && dist > 0.1) {
                const falloff = Math.pow(1 - dist / currentCutoff, 1.35);
                const force =
                  falloff * (3.6 + Math.min(3.5, pointerSpeed * 0.14));
                const nx = dx / dist;
                const ny = dy / dist;
                p.vx += (nx - ny * 0.35) * force + pvx * 0.08 * falloff;
                p.vy += (ny + nx * 0.35) * force + pvy * 0.08 * falloff;
              }

              const springK = 0.068;
              p.vx += (tx - p.x) * springK;
              p.vy += (ty - p.y) * springK;
              p.vx *= 0.85;
              p.vy *= 0.85;
              p.x += p.vx;
              p.y += p.vy;
            } else {
              p.x = tx;
              p.y = ty;
            }

            const pulse = reduced
              ? 1
              : activeShader === "ember"
                ? 0.9 + Math.sin(time * 1.6 + i * 0.08) * 0.12
                : 0.94 + Math.sin(time + i * 0.05) * 0.06;
            const drawRadius = Math.max(0.35, p.r * (1 - scatter * 0.45) * pulse);
            const alpha = Math.max(0.14, (1 - scatter * 0.75) * (0.48 + p.lum * 0.52));

            if (activeShader === "glyph") {
              const px = Math.max(5.5, drawRadius * 3.1);
              ctx.globalAlpha = Math.min(0.95, alpha * 1.05);
              ctx.fillStyle = p.isAccent ? aCol : dCol;
              ctx.font = `${p.isAccent ? 700 : 500} ${px.toFixed(1)}px monospace`;
              ctx.fillText(p.glyph, p.x, p.y);
            } else {
              ctx.globalAlpha = alpha;
              ctx.fillStyle = p.isAccent ? aCol : dCol;
              ctx.beginPath();
              ctx.arc(p.x, p.y, drawRadius, 0, Math.PI * 2);
              ctx.fill();

              if (activeShader === "ember" && p.isAccent && !reduced) {
                ctx.globalAlpha = alpha * 0.28;
                ctx.beginPath();
                ctx.arc(p.x, p.y, drawRadius * 2.15, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          ctx.globalAlpha = 1;
        }
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (!reduced) {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [externalScatterRef, imageSrc, mode]);

  return (
    <canvas
      ref={canvasRef}
      onDoubleClick={onDoubleClick}
      aria-hidden="true"
      className={`block h-full w-full touch-pan-y ${className}`}
    />
  );
}
