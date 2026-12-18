import {
  FALLBACK_GITHUB_REPOS,
  type GitHubRepoSummary,
  type GitHubSnapshot,
} from "@/content/fallback-snapshot";
import { FLAGSHIP_VOLUMES } from "@/content/facts";

const REPOS_API_URL =
  "https://api.github.com/users/Allmight-456/repos?per_page=100&sort=pushed";

const RETIRED_HOSTS = new Set(["portfolioishankumar.vercel.app"]);

type RawGitHubRepo = {
  name?: string;
  description?: string | null;
  html_url?: string;
  homepage?: string | null;
  language?: string | null;
  stargazers_count?: number;
  pushed_at?: string;
  topics?: string[];
  fork?: boolean;
  private?: boolean;
};

function normalizeHomepage(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (RETIRED_HOSTS.has(parsed.hostname)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeDescription(name: string, description: string | null | undefined): string {
  const clean = (description ?? "").trim();
  if (name === "Firestore-NoSQL_PostgreSQL_Migrator") {
    return "Zero-downtime Firebase Firestore to Azure PostgreSQL migration tooling with spatial KMZ/KML ingestion.";
  }
  const redactTerms = (process.env.PORTFOLIO_REDACT_TERMS ?? "")
    .split(",")
    .map((term) => term.trim())
    .filter(Boolean);
  let output = clean;
  for (const term of redactTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    output = output.replace(new RegExp(`\\b${escaped}\\b`, "gi"), "enterprise client platform");
  }
  return output;
}

export function buildGitHubSnapshot(
  repos: GitHubRepoSummary[],
  source: "github-live" | "fallback",
  syncedAt = new Date().toISOString(),
): GitHubSnapshot {
  const originalRepos = repos.filter((r) => !r.isFork);
  const languageCounts: Record<string, number> = {};
  const repoMap: Record<string, GitHubRepoSummary> = {};

  for (const repo of originalRepos) {
    repoMap[repo.name] = repo;
    if (repo.primaryLanguage) {
      languageCounts[repo.primaryLanguage] =
        (languageCounts[repo.primaryLanguage] ?? 0) + 1;
    }
  }

  const flagshipNames = new Set(FLAGSHIP_VOLUMES.map((v) => v.repoName));
  const recentPulse = [...originalRepos]
    .filter((r) => r.name !== "Allmight-456" && r.name !== "allmight-456" && r.name !== "Resume")
    .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
    .slice(0, 6);

  const featuredDiscovered = originalRepos.filter(
    (r) =>
      !flagshipNames.has(r.name) &&
      (r.topics.includes("portfolio-featured") || Boolean(r.homepageUrl)),
  );

  return {
    source,
    syncedAt,
    totalOriginalRepos: originalRepos.length,
    languageCounts,
    repoMap,
    recentPulse,
    featuredDiscovered,
  };
}

export function normalizeRawGitHubRepos(raw: RawGitHubRepo[]): GitHubRepoSummary[] {
  return raw
    .filter((r) => !r.private && Boolean(r.name) && Boolean(r.html_url))
    .map((r) => {
      const name = r.name ?? "";
      return {
        name,
        description: sanitizeDescription(name, r.description),
        url: r.html_url ?? `https://github.com/Allmight-456/${name}`,
        homepageUrl: normalizeHomepage(r.homepage),
        primaryLanguage: r.language ?? null,
        stars: r.stargazers_count ?? 0,
        pushedAt: r.pushed_at ?? "2026-01-01T00:00:00Z",
        topics: Array.isArray(r.topics) ? r.topics : [],
        isFork: Boolean(r.fork),
      };
    });
}

export async function getGitHubSnapshot(): Promise<GitHubSnapshot> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ishan-kumar-portfolio-isr",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(REPOS_API_URL, {
      headers,
      next: { revalidate: 3600, tags: ["github"] },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) {
      return buildGitHubSnapshot(FALLBACK_GITHUB_REPOS, "fallback", "2026-12-18T00:00:00.000Z");
    }
    const raw = (await res.json()) as RawGitHubRepo[];
    if (!Array.isArray(raw) || raw.length === 0) {
      return buildGitHubSnapshot(FALLBACK_GITHUB_REPOS, "fallback", "2026-12-18T00:00:00.000Z");
    }
    const normalized = normalizeRawGitHubRepos(raw);
    return buildGitHubSnapshot(normalized, "github-live");
  } catch {
    return buildGitHubSnapshot(FALLBACK_GITHUB_REPOS, "fallback", "2026-12-18T00:00:00.000Z");
  }
}
