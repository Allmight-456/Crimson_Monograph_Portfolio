export const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export function getBayerThreshold(x: number, y: number): number {
  const bx = Math.abs(Math.floor(x)) % 4;
  const by = Math.abs(Math.floor(y)) % 4;
  return (BAYER_4X4[by][bx] + 0.5) / 16;
}

/**
 * Computes deterministic halftone stipple dot radius from normalized luminance (0..1)
 * and a Bayer threshold (0..1). Returns 0 when below cutoff so dark shadows let
 * the underlying pigmented canvas breathe cleanly.
 */
export function computeHalftoneRadius(
  luminance: number,
  bayerThreshold: number,
  cellSize: number,
  mode: "plate" | "cutout" = "plate",
): number {
  const clamped = Math.max(0, Math.min(1, luminance));
  if (mode === "plate") {
    if (clamped < 0.25) return 0;
    const tone = (clamped - 0.22) / 0.78;
    const ditherBoost = tone > bayerThreshold * 0.65 ? 1 : 0.42;
    return Math.max(0.55, cellSize * 0.46 * Math.sqrt(tone) * ditherBoost);
  }

  // Cutout portrait mode: preserve fine chiaroscuro across glasses, eyes, hair, and shirt
  const weighted = clamped * 0.85 + 0.12;
  if (weighted < bayerThreshold * 0.36) return cellSize * 0.14;
  return Math.max(0.45, cellSize * 0.47 * Math.pow(weighted, 0.72));
}
