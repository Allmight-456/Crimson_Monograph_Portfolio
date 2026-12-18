import { z } from "zod";

export const ShelfDataSchema = z.object({
  updatedAt: z.string(),
  pulse: z.string(),
  reading: z.array(
    z.object({
      title: z.string(),
      author: z.string(),
      note: z.string(),
    }),
  ),
  watching: z.array(
    z.object({
      title: z.string(),
      medium: z.string(),
      note: z.string(),
    }),
  ),
  studying: z.array(
    z.object({
      topic: z.string(),
      category: z.string(),
      note: z.string(),
    }),
  ),
  attending: z.array(
    z.object({
      event: z.string(),
      date: z.string(),
      location: z.string(),
    }),
  ),
  source: z.enum(["github-live", "fallback"]).optional(),
});

export type ShelfData = z.infer<typeof ShelfDataSchema>;

export interface GitHubRepoSummary {
  name: string;
  description: string;
  url: string;
  homepageUrl: string | null;
  primaryLanguage: string | null;
  stars: number;
  pushedAt: string;
  topics: string[];
  isFork: boolean;
}

export interface GitHubSnapshot {
  source: "github-live" | "fallback";
  syncedAt: string;
  totalOriginalRepos: number;
  languageCounts: Record<string, number>;
  repoMap: Record<string, GitHubRepoSummary>;
  recentPulse: GitHubRepoSummary[];
  featuredDiscovered: GitHubRepoSummary[];
}

export const FALLBACK_SHELF: ShelfData = {
  updatedAt: "2026-12-18",
  pulse:
    "Comparing Byzantine administrative longevity with modern multi-agent harness reliability — and tuning graph-structured local context for coding agents.",
  reading: [
    {
      title: "The Trial & Collected Short Fiction",
      author: "Franz Kafka",
      note: "State machines with opaque transitions and why clear audit trails matter.",
    },
    {
      title: "Notes from Underground / Crime and Punishment",
      author: "Fyodor Dostoevsky",
      note: "Psychological realism when rigid rational models collide with human agency.",
    },
  ],
  watching: [
    {
      title: "Demon Slayer · Steins;Gate · Monster · Black Clover",
      medium: "Japanese Animation",
      note: "Editorial pacing, shoji framing, causality graphs, and deliberate tension.",
    },
    {
      title: "UCL Nights & Messi Matchday Archives",
      medium: "Football",
      note: "Half-space overloads, tempo control, and off-ball passing geometry.",
    },
  ],
  studying: [
    {
      topic: "Eastern Roman (Byzantine) vs. Medieval Institutions",
      category: "History",
      note: "Fiscal continuity and systemic resilience across Classical, Indian, and American history.",
    },
    {
      topic: "3Blue1Brown · AI Engineer · AI Explained · Fireship",
      category: "AI Craft",
      note: "First-principles visual intuition paired with dense harness engineering signal.",
    },
  ],
  attending: [
    {
      event: "AWS × Atlan Engineering Showcase (Rippling · PayPal · Razorpay)",
      date: "2026",
      location: "Bengaluru",
    },
  ],
  source: "fallback",
};

export const FALLBACK_GITHUB_REPOS: GitHubRepoSummary[] = [
  {
    name: "Suite_Folio",
    description: "Scroll-driven portfolio for Ishan Kumar built with Next.js, Motion, and Lenis.",
    url: "https://github.com/Allmight-456/Suite_Folio",
    homepageUrl: "https://ishan-kumar.netlify.app/",
    primaryLanguage: "TypeScript",
    stars: 0,
    pushedAt: "2026-08-15T12:00:53Z",
    topics: [],
    isFork: false,
  },
  {
    name: "Amadeus_Skill",
    description: "Cross-harness procedural-memory compiler and evaluation control plane for coding agents.",
    url: "https://github.com/Allmight-456/Amadeus_Skill",
    homepageUrl: null,
    primaryLanguage: "TypeScript",
    stars: 0,
    pushedAt: "2026-07-21T22:01:01Z",
    topics: [],
    isFork: false,
  },
  {
    name: "Rasputin_Loop",
    description: "Single-loop Slack agent built on Strands with episodic memory, hybrid RAG, and MCP tools.",
    url: "https://github.com/Allmight-456/Rasputin_Loop",
    homepageUrl: null,
    primaryLanguage: "Python",
    stars: 1,
    pushedAt: "2026-07-12T07:22:25Z",
    topics: [],
    isFork: false,
  },
  {
    name: "AI_Bubble",
    description: "Editorial knowledge base comparing May 2026 AI valuations to four historical asset bubbles.",
    url: "https://github.com/Allmight-456/AI_Bubble",
    homepageUrl: "https://allmight-456.github.io/AI_Bubble/",
    primaryLanguage: "JavaScript",
    stars: 0,
    pushedAt: "2026-05-20T18:59:38Z",
    topics: [],
    isFork: false,
  },
  {
    name: "SkillForge",
    description: "Procedural memory layer for AI coding agents via AST-based retrieval and human-gated approval.",
    url: "https://github.com/Allmight-456/SkillForge",
    homepageUrl: null,
    primaryLanguage: "Mermaid",
    stars: 0,
    pushedAt: "2026-05-09T07:45:21Z",
    topics: [],
    isFork: false,
  },
  {
    name: "Go_Ticket_booking_app",
    description: "Concurrent event-booking backend in Go with Redis lock, PostgreSQL FOR UPDATE, audit trail, and Lua rate limiting.",
    url: "https://github.com/Allmight-456/Go_Ticket_booking_app",
    homepageUrl: null,
    primaryLanguage: "Go",
    stars: 0,
    pushedAt: "2026-04-02T07:12:57Z",
    topics: [],
    isFork: false,
  },
  {
    name: "AutoDocxPdf",
    description: "Containerized 4-agent DOCX/PDF documentation generator throttled under Gemini 2.5 Flash-Lite free-tier limits.",
    url: "https://github.com/Allmight-456/AutoDocxPdf",
    homepageUrl: null,
    primaryLanguage: "Python",
    stars: 1,
    pushedAt: "2026-02-20T04:39:29Z",
    topics: [],
    isFork: false,
  },
  {
    name: "Event_management_fastapi",
    description: "Collaborative event management FastAPI backend with hierarchical RBAC and version diffs.",
    url: "https://github.com/Allmight-456/Event_management_fastapi",
    homepageUrl: null,
    primaryLanguage: "Python",
    stars: 0,
    pushedAt: "2025-06-09T11:22:35Z",
    topics: [],
    isFork: false,
  },
  {
    name: "RepoMaster",
    description: "AI README, Dockerfile, and Docker Compose generator from GitHub repository URLs.",
    url: "https://github.com/Allmight-456/RepoMaster",
    homepageUrl: "https://repo-master-mauve.vercel.app/",
    primaryLanguage: "Python",
    stars: 1,
    pushedAt: "2025-03-25T07:20:45Z",
    topics: [],
    isFork: false,
  },
  {
    name: "AdAstra",
    description: "Modern Next.js + ShadCN UI + Framer Motion frontend development kit.",
    url: "https://github.com/Allmight-456/AdAstra",
    homepageUrl: "https://ad-astra-landing-page.vercel.app/",
    primaryLanguage: "TypeScript",
    stars: 1,
    pushedAt: "2024-08-08T14:58:38Z",
    topics: [],
    isFork: false,
  },
  {
    name: "ShadCN_Dashboard",
    description: "Responsive Next.js dashboard with ShadCN UI, TanStack Table, and Recharts.",
    url: "https://github.com/Allmight-456/ShadCN_Dashboard",
    homepageUrl: "https://dashboard-ui-shadcn.netlify.app/",
    primaryLanguage: "TypeScript",
    stars: 0,
    pushedAt: "2024-08-08T16:54:15Z",
    topics: [],
    isFork: false,
  },
];
