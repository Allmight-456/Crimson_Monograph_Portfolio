import { describe, expect, it } from "vitest";
import { ARCHIVE_VOLUMES, timelinePosition } from "@/content/archive";
import { FLAGSHIP_VOLUMES } from "@/content/facts";

describe("archive volumes", () => {
  it("shelves every flagship exactly once, each with its own cover", () => {
    const ids = ARCHIVE_VOLUMES.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const flagship of FLAGSHIP_VOLUMES) expect(ids).toContain(flagship.id);
    const motifs = ARCHIVE_VOLUMES.map((v) => v.cover.motif);
    expect(new Set(motifs).size).toBe(motifs.length);
  });

  it("runs in date order and stays on the timeline", () => {
    const started = ARCHIVE_VOLUMES.map((v) => v.started);
    expect(started).toEqual([...started].sort());
    for (const month of started) {
      expect(month).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      expect(timelinePosition(month)).toBeGreaterThanOrEqual(0);
      expect(timelinePosition(month)).toBeLessThanOrEqual(1);
    }
  });

  it("links every volume to its GitHub repository", () => {
    for (const v of ARCHIVE_VOLUMES) expect(v.repoUrl).toMatch(/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/);
  });
});
