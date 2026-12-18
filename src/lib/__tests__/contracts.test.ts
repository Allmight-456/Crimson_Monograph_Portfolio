import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import {
  AI_CRAFT_PANEL,
  CAREER_LEDGER,
  CERTIFICATIONS,
  CULTURAL_LENSES,
  FLAGSHIP_VOLUMES,
  FORMATIONS,
  HALFTONE_MODES,
  LIVE_DEPLOYMENTS,
  MATCHDAY_433_SLOTS,
  SITE_META,
  TECH_STACK_GROUPS,
  WORLD_HISTORY_ERAS,
} from "@/content/facts";
import {
  FALLBACK_GITHUB_REPOS,
  FALLBACK_SHELF,
} from "@/content/fallback-snapshot";
import { computeRenaissanceArchFrame } from "@/components/fx/ChapterTransition";
import { resolveActiveChapterId } from "@/lib/chapters";
import { buildGitHubSnapshot, normalizeRawGitHubRepos } from "@/lib/github";
import { computeHalftoneRadius, getBayerThreshold } from "@/lib/halftone";

describe("Locked Crimson Monograph v6 contract", () => {
  it("disables floating Next.js devIndicators and locks single-role thesis, worldview headline, Black Clover, World History, AI Craft, and 3 halftone modes", () => {
    expect(nextConfig.devIndicators).toBe(false);
    expect(SITE_META.thesis).toContain("AI Engineer");
    expect(SITE_META.thesis).not.toContain("Senior Technical Solutions Engineer");
    expect(SITE_META.worldviewHeadline).toBe(
      "History runs in infinite loops. Good systems know when to break.",
    );
    expect(HALFTONE_MODES.map((m) => m.id)).toEqual(["crimson", "ember", "glyph"]);

    expect(WORLD_HISTORY_ERAS).toEqual([
      "GREECE",
      "ROME",
      "BYZANTIUM",
      "INDIA",
      "AMERICA",
    ]);

    const serializedCraft = JSON.stringify({
      CULTURAL_LENSES,
      FALLBACK_SHELF,
      AI_CRAFT_PANEL,
    });
    expect(serializedCraft).toContain("Black Clover");
    expect(serializedCraft).toContain("Graph-structured");
    expect(serializedCraft).toContain("3Blue1Brown");
    expect(serializedCraft).toContain("AWS × Atlan");
  });

  it("contains zero legacy blue, navy, or bright mustard hex codes in volumes, topologies, or deployments", () => {
    const colorPayload = JSON.stringify({
      FLAGSHIP_VOLUMES,
      FORMATIONS,
      LIVE_DEPLOYMENTS,
    });
    expect(colorPayload).not.toMatch(/#0A1F8F/i);
    expect(colorPayload).not.toMatch(/#0B2CA8/i);
    expect(colorPayload).not.toMatch(/#0B1736/i);
    expect(colorPayload).not.toMatch(/#1D3C78/i);
    expect(colorPayload).not.toMatch(/#E5C758/i);
  });
});

describe("Interactive halftone dithering helper", () => {
  it("suppresses dark plate ground and scales bright stipple radius", () => {
    const threshold = getBayerThreshold(2, 1);
    expect(computeHalftoneRadius(0.15, threshold, 8, "plate")).toBe(0);
    const brightRadius = computeHalftoneRadius(0.9, threshold, 8, "plate");
    expect(brightRadius).toBeGreaterThan(1.5);
    const cutoutRadius = computeHalftoneRadius(0.65, threshold, 8, "cutout");
    expect(cutoutRadius).toBeGreaterThan(0.5);
  });
});

describe("GitHub snapshot governance", () => {
  it("normalizes migrator summaries and strips retired 404 URLs", () => {
    const normalized = normalizeRawGitHubRepos([
      {
        name: "Firestore-NoSQL_PostgreSQL_Migrator",
        description: "Legacy migration script from Firebase to Azure PostgreSQL",
        html_url: "https://github.com/Allmight-456/Firestore-NoSQL_PostgreSQL_Migrator",
        homepage: "https://portfolioishankumar.vercel.app",
        language: "JavaScript",
        stargazers_count: 0,
        pushed_at: "2026-02-10T06:28:11Z",
        topics: [],
        fork: false,
      },
    ]);

    expect(normalized).toHaveLength(1);
    expect(normalized[0].description).toBe(
      "Zero-downtime Firebase Firestore to Azure PostgreSQL migration tooling with spatial KMZ/KML ingestion.",
    );
    expect(normalized[0].homepageUrl).toBeNull();
  });

  it("discovers repos tagged portfolio-featured automatically", () => {
    const snap = buildGitHubSnapshot(
      [
        ...FALLBACK_GITHUB_REPOS,
        {
          name: "New_Agent_Harness",
          description: "Fresh open-source harness",
          url: "https://github.com/Allmight-456/New_Agent_Harness",
          homepageUrl: null,
          primaryLanguage: "Python",
          stars: 3,
          pushedAt: "2026-12-18T10:00:00Z",
          topics: ["portfolio-featured"],
          isFork: false,
        },
      ],
      "github-live",
    );

    expect(snap.featuredDiscovered.map((r) => r.name)).toContain("New_Agent_Harness");
  });
});

describe("Motion helpers & scrollspy resolution", () => {
  it("expands Renaissance arch frame smoothly from curved window to full rectangle and arches on exit", () => {
    const closed = computeRenaissanceArchFrame(0, 0);
    expect(closed.clipPath).toContain("round 420px 420px 0px 0px");
    expect(closed.scale).toBeCloseTo(0.86, 2);
    expect(closed.opacity).toBe(1);

    const mid = computeRenaissanceArchFrame(0.5, 0);
    expect(mid.clipPath).toContain("round 210px 210px 0px 0px");
    expect(mid.scale).toBeCloseTo(0.93, 2);
    expect(mid.opacity).toBe(1);

    const open = computeRenaissanceArchFrame(1, 0);
    expect(open.clipPath).toBe("inset(0% 0% 0% 0% round 0px 0px 0px 0px)");
    expect(open.scale).toBe(1);
    expect(open.opacity).toBe(1);

    const exiting = computeRenaissanceArchFrame(1, 1);
    expect(exiting.clipPath).toContain("round 0px 0px 260px 260px");
    expect(exiting.scale).toBeCloseTo(0.92, 2);
    expect(exiting.opacity).toBeCloseTo(0.65, 2);
  });

  it("resolves Chapter IV (#mind) when its top edge enters the upper 45% viewport threshold", () => {
    const viewportHeight = 900;
    expect(
      resolveActiveChapterId(
        [
          { id: "top", top: 0 },
          { id: "systems", top: 960 },
          { id: "work", top: 1850 },
          { id: "mind", top: 2700 },
        ],
        viewportHeight,
      ),
    ).toBe("top");

    expect(
      resolveActiveChapterId(
        [
          { id: "top", top: -2900 },
          { id: "systems", top: -1950 },
          { id: "work", top: -1020 },
          { id: "mind", top: 380 },
        ],
        viewportHeight,
      ),
    ).toBe("mind");
  });
});

describe("Copy & privacy guardrails", () => {
  it("contains zero disallowed anime titles, positioning phrases, retired wire labels, phone numbers, banned acronyms, or retired links", () => {
    const serialized = JSON.stringify({
      SITE_META,
      HALFTONE_MODES,
      FLAGSHIP_VOLUMES,
      LIVE_DEPLOYMENTS,
      CAREER_LEDGER,
      CERTIFICATIONS,
      TECH_STACK_GROUPS,
      FORMATIONS,
      MATCHDAY_433_SLOTS,
      CULTURAL_LENSES,
      WORLD_HISTORY_ERAS,
      AI_CRAFT_PANEL,
      FALLBACK_SHELF,
      FALLBACK_GITHUB_REPOS,
    });

    expect(serialized).not.toMatch(/Evangelion/i);
    expect(serialized).not.toMatch(/3\+\s*(yrs|years)/i);
    expect(serialized).not.toMatch(/Frontend & Design AI/i);
    expect(serialized).not.toMatch(/failure states/i);
    expect(serialized).not.toMatch(/now\.log/i);
    expect(serialized).not.toMatch(/\/now\.json/i);
    expect(serialized).not.toMatch(/Building Rasputin_Loop/i);
    expect(serialized).not.toMatch(/36 public/i);
    expect(serialized).not.toMatch(/5 verified live/i);
    expect(serialized).not.toMatch(/Reality can be stranger than fiction/i);
    expect(serialized).not.toMatch(/RenAIssance/);
    expect(serialized).not.toMatch(/best resume is a git log/i);
    expect(serialized).not.toMatch(/Agents write the first version/i);
    expect(serialized).not.toMatch(/(?:\+91[\s-]?)?[6-9]\d{9}\b/);
    expect(serialized).not.toMatch(/\bfde\b/i);
    expect(serialized).not.toMatch(/forward[- ]deployed/i);
    expect(serialized).not.toMatch(/portfolioishankumar\.vercel\.app/i);
    expect(serialized).not.toMatch(/vibe coding|template[- ]based/i);
  });
});
