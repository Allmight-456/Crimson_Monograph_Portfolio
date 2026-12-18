export type ChapterMeta = {
  id: string;
  numeral: string;
  label: string;
  tag: string;
};

export const CHAPTERS = [
  { id: "top", numeral: "I", label: "Portrait", tag: "Portrait · Halftone" },
  { id: "systems", numeral: "II", label: "Topologies", tag: "Topologies · 4-3-3" },
  { id: "work", numeral: "III", label: "Spine Archive", tag: "Spine · 6 Volumes" },
  { id: "mind", numeral: "IV", label: "Hagia Sophia", tag: "Hagia Sophia · Lenses" },
] as const;

/**
 * Resolves the active chapter by picking the last chapter whose top edge
 * has crossed the upper 45% viewport threshold line.
 */
export function resolveActiveChapterId(
  entries: Array<{ id: string; top: number }>,
  viewportHeight: number,
): string {
  const threshold = viewportHeight * 0.45;
  let active = entries[0]?.id ?? "top";
  for (const entry of entries) {
    if (entry.top <= threshold) {
      active = entry.id;
    }
  }
  return active;
}
