import { z } from "zod";

export const VolumeSchema = z.object({
  id: z.string(),
  number: z.string(),
  repoName: z.string(),
  title: z.string(),
  year: z.string(),
  domain: z.string(),
  spineBg: z.string(),
  spineInk: z.string(),
  barColor: z.string(),
  headlineStat: z.string(),
  summary: z.string(),
  invariants: z.array(z.string()),
  stack: z.array(z.string()),
  repoUrl: z.string().url(),
  liveUrl: z.string().url().optional(),
  provenanceNote: z.string().optional(),
});

export type Volume = z.infer<typeof VolumeSchema>;

export const LiveDeploymentSchema = z.object({
  id: z.string(),
  name: z.string(),
  repoName: z.string(),
  tagline: z.string(),
  liveUrl: z.string().url(),
  repoUrl: z.string().url(),
  paletteTag: z.string(),
  uiSummary: z.string(),
  designHighlights: z.array(z.string()),
  machineSpec: z.record(z.string(), z.unknown()),
  accentHex: z.string(),
});

export type LiveDeployment = z.infer<typeof LiveDeploymentSchema>;

export type HalftoneShaderMode = "crimson" | "ember" | "glyph";

export type HalftonePreset = {
  id: HalftoneShaderMode;
  label: string;
  badge: string;
  dotLight: string;
  accent: string;
};

export const HALFTONE_MODES: HalftonePreset[] = [
  {
    id: "crimson",
    label: "Crimson Ink",
    badge: "01 // VENETIAN INK",
    dotLight: "#F6E6D4",
    accent: "#D4AF5A",
  },
  {
    id: "ember",
    label: "Hinokami Ember",
    badge: "02 // EMBER DRIFT",
    dotLight: "#F6C270",
    accent: "#C8281E",
  },
  {
    id: "glyph",
    label: "Code Glyphs",
    badge: "03 // CODE MATRIX",
    dotLight: "#F5EFE4",
    accent: "#D4AF5A",
  },
];

export const SITE_META = {
  name: "Ishan Kumar",
  handle: "Allmight-456",
  edition: "CRIMSON MONOGRAPH // BENGALURU",
  positioning: "AI Engineer · Senior Technical Solutions Engineer",
  location: "Bengaluru, India · UTC+5:30",
  heroLeftLines: ["Systems", "that endure."],
  heroRightLines: ["Ishan", "Kumar."],
  worldviewHeadline: "History runs in infinite loops. Good systems know when to break.",
  thesis:
    "AI Engineer in Bengaluru — building agent harnesses, resilient distributed backends, and production reliability across Kubernetes and multi-cloud.",
  manifestoStatement:
    "Modern software fractures at boundaries: between an agent loop and production Kubernetes, between concurrent writes and relational integrity, and between raw system state and an interface a human can reason about under pressure.",
  links: {
    email: "mailto:bhardwajishansingh@gmail.com",
    emailDisplay: "bhardwajishansingh@gmail.com",
    github: "https://github.com/Allmight-456",
    linkedin: "https://www.linkedin.com/in/ishan-kumar-/",
    x: "https://x.com/kuma10296",
  },
  motto: "Code ships. Invariants endure.",
} as const;

export const FLAGSHIP_VOLUMES: Volume[] = [
  {
    id: "rasputin-loop",
    number: "VOL. 01",
    repoName: "Rasputin_Loop",
    title: "Rasputin_Loop",
    year: "2026",
    domain: "SINGLE-LOOP AGENT",
    spineBg: "#96191D",
    spineInk: "#FAF7F0",
    barColor: "#D4AF5A",
    headlineStat: "Single agent loop · zero router",
    summary:
      "Slack-native agent running on Strands Agents (MiniMax M3) with no brittle intent parser. Hosts distinct Slack apps and personas inside one process.",
    invariants: [
      "Provenance-stamped episodic memory (who, where, when) stored in SQLite",
      "Hybrid RAG over libSQL/Turso fusing FTS5 lexical + local fastembed vectors via Reciprocal Rank Fusion",
      "Runtime MCP tools, automated Jira triage, risky-method blocklist, and loop-eval CI regression gate",
    ],
    stack: ["Python", "Strands", "libSQL / Turso", "FTS5 + RRF", "MCP", "Slack"],
    repoUrl: "https://github.com/Allmight-456/Rasputin_Loop",
    provenanceNote: "Built for Slack Agent Builder Challenge · submitted Jul 2026",
  },
  {
    id: "amadeus",
    number: "VOL. 02",
    repoName: "Amadeus_Skill",
    title: "Amadeus",
    year: "2026",
    domain: "EVAL CONTROL PLANE",
    spineBg: "#161313",
    spineInk: "#FAF7F0",
    barColor: "#C8281E",
    headlineStat: "Nothing activates itself",
    summary:
      "Local-first procedural-memory compiler and evaluation control plane (@amadeus/cli) converting consented coding runs into reviewed skills.",
    invariants: [
      "Captures only explicitly opted-in Codex CLI trajectories with custom redaction rules",
      "Stores indexed candidates in Node built-in SQLite FTS5 with Fastify + React dashboard",
      "Abstains from noisy recall and refuses activation unless a named human promotes skills/registry.yaml",
    ],
    stack: ["TypeScript", "Node SQLite FTS5", "Fastify", "React", "Codex CLI", "MCP"],
    repoUrl: "https://github.com/Allmight-456/Amadeus_Skill",
    provenanceNote: "Built for OpenAI Build Week · submitted Jul 2026",
  },
  {
    id: "ticketflow",
    number: "VOL. 03",
    repoName: "Go_Ticket_booking_app",
    title: "TicketFlow",
    year: "2026",
    domain: "GO CONCURRENCY",
    spineBg: "#5B1618",
    spineInk: "#FAF7F0",
    barColor: "#D4AF5A",
    headlineStat: "Zero double-bookings under contention",
    summary:
      "Concurrent event-booking REST API written in Go to survive simultaneous seat grabs using three overlapping concurrency layers.",
    invariants: [
      "Redis distributed lock + PostgreSQL SELECT FOR UPDATE + optimistic version verification",
      "Atomic sliding-window Redis + Lua rate limiter and JWT HS256 RBAC",
      "Immutable JSONB field-diff audit log inside a multi-stage ~15MB Docker build",
    ],
    stack: ["Go", "PostgreSQL", "Redis + Lua", "JWT RBAC", "Docker"],
    repoUrl: "https://github.com/Allmight-456/Go_Ticket_booking_app",
  },
  {
    id: "autodocxpdf",
    number: "VOL. 04",
    repoName: "AutoDocxPdf",
    title: "AutoDocxPdf",
    year: "2026",
    domain: "MULTI-AGENT PIPELINE",
    spineBg: "#D4AF5A",
    spineInk: "#121010",
    barColor: "#7C1D1A",
    headlineStat: "12 req/min under a 15 RPM ceiling",
    summary:
      "Containerized 4-agent pipeline turning any Repomix codebase context and live site URL into formatted DOCX and PDF engineering documentation.",
    invariants: [
      "Artifact-bounded stages: GeminiDocAgent, ScreenshotAgent (Selenium), MermaidAgent (Puppeteer/mmdc), DocumentAssembler",
      "Rate limits treated as an architecture constraint under Gemini 2.5 Flash-Lite free-tier ceilings",
      "Automated hierarchical TOC, priority screenshot cap, and LibreOffice PDF assembly",
    ],
    stack: ["Python", "Gemini 2.5", "Selenium", "Puppeteer", "Docker"],
    repoUrl: "https://github.com/Allmight-456/AutoDocxPdf",
    provenanceNote: "Internal engineering tooling · daily use",
  },
  {
    id: "ai-bubble",
    number: "VOL. 05",
    repoName: "AI_Bubble",
    title: "AI: A Quiet Warning",
    year: "2026",
    domain: "HISTORY × EDITORIAL",
    spineBg: "#2A1F1D",
    spineInk: "#FAF7F0",
    barColor: "#D4AF5A",
    headlineStat: "0 dependencies · 1 page · 7 chapters",
    summary:
      "Editorial monograph pairing May 2026 AI valuation ratios against four historical asset bubbles — prioritizing long-horizon clarity over hype.",
    invariants: [
      "Zero-dependency vanilla ES modules driven from a single declarative CONTENT object",
      "Chiaroscuro twilight palette, Roman numeral contents rail I–VII, verified WCAG contrast",
      "Dedicated print stylesheet rendering archival grayscale pages on Ctrl+P",
    ],
    stack: ["Vanilla ES Modules", "Editorial CSS", "HTML", "Accessibility"],
    repoUrl: "https://github.com/Allmight-456/AI_Bubble",
    liveUrl: "https://allmight-456.github.io/AI_Bubble/",
  },
  {
    id: "devtools-web",
    number: "VOL. 06",
    repoName: "RepoMaster",
    title: "RepoMaster & Web Builds",
    year: "2024–2026",
    domain: "DEVTOOLS & FULL-STACK",
    spineBg: "#C8281E",
    spineInk: "#FAF7F0",
    barColor: "#FAF7F0",
    headlineStat: "AI repo tooling & live web apps",
    summary:
      "Developer tooling and deployed web apps pairing Python/LangChain pipelines with Next.js dashboards, docs generators, and interactive visualizations.",
    invariants: [
      "RepoMaster: Gemini + LangChain + Repomix turning GitHub URLs into README & Docker configs",
      "ShadCN_Dashboard: Multi-route analytics workspace with TanStack Table and Recharts",
      "AdAstra & Suite_Folio: Deployed TypeScript/Next.js applications with hourly GitHub ISR",
    ],
    stack: ["Python", "LangChain", "Next.js", "TypeScript", "Docker"],
    repoUrl: "https://github.com/Allmight-456/RepoMaster",
    liveUrl: "https://repo-master-mauve.vercel.app/",
  },
].map((v) => VolumeSchema.parse(v));

export const LIVE_DEPLOYMENTS: LiveDeployment[] = [
  {
    id: "ai-bubble",
    name: "AI: A Quiet Warning",
    repoName: "AI_Bubble",
    tagline: "Historical asset bubbles vs. May 2026 AI valuations",
    liveUrl: "https://allmight-456.github.io/AI_Bubble/",
    repoUrl: "https://github.com/Allmight-456/AI_Bubble",
    paletteTag: "Chiaroscuro Twilight · Print CSS",
    uiSummary: "Zero-dependency single-page monograph with Roman numeral chapter rail I–VII and print stylesheet.",
    designHighlights: [
      "Instrument Serif italic typography paired with JetBrains Mono metrics",
      "IntersectionObserver chapter tracking & animated number counters",
      "Verified color contrast + reduced-motion parity",
    ],
    machineSpec: {
      repo: "Allmight-456/AI_Bubble",
      bundle: { dependencies: 0, buildStep: false, modules: "ES native" },
      sections: ["I The Pattern", "II Four Bubbles", "III Today", "IV Mistakes", "V Signs", "VI Discipline", "VII Sources"],
      liveStatus: "200 OK",
    },
    accentHex: "#C8281E",
  },
  {
    id: "suite-folio",
    name: "Suite_Folio (v1)",
    repoName: "Suite_Folio",
    tagline: "Scroll-driven shell portfolio with hourly GitHub ISR",
    liveUrl: "https://ishan-kumar.netlify.app/",
    repoUrl: "https://github.com/Allmight-456/Suite_Folio",
    paletteTag: "Archival Dark · Lenis Choreography",
    uiSummary: "Next.js 16 portfolio treating engineering milestones as a pinned shell narrative.",
    designHighlights: [
      "Hourly ISR synchronization with GitHub repository metadata",
      "Zod-validated content schemas & Lenis scroll restoration",
      "Vitest contract checks on parser and facts boundaries",
    ],
    machineSpec: {
      repo: "Allmight-456/Suite_Folio",
      runtime: "Next.js 16 App Router + Netlify",
      isrRevalidateSec: 3600,
      endpoints: ["/", "/work"],
      liveStatus: "200 OK",
    },
    accentHex: "#7C1D1A",
  },
  {
    id: "ad-astra",
    name: "AdAstra (AstraDynamic)",
    repoName: "AdAstra",
    tagline: "Modular SaaS landing architecture & motion kit",
    liveUrl: "https://ad-astra-landing-page.vercel.app/",
    repoUrl: "https://github.com/Allmight-456/AdAstra",
    paletteTag: "Editorial SaaS · Motion Primitives",
    uiSummary: "Responsive component toolkit engineered with Next.js, ShadCN UI, and Framer Motion.",
    designHighlights: [
      "Composable hero, pricing, and feature showcase modules",
      "Spring-driven transitions tuned across breakpoints",
      "Typed React & Tailwind component architecture",
    ],
    machineSpec: {
      repo: "Allmight-456/AdAstra",
      stack: ["Next.js", "TypeScript", "ShadCN UI", "Framer Motion"],
      host: "Vercel",
      liveStatus: "200 OK",
    },
    accentHex: "#D4AF5A",
  },
  {
    id: "repo-master",
    name: "RepoMaster",
    repoName: "RepoMaster",
    tagline: "GitHub URL → README, Dockerfile & Compose generator",
    liveUrl: "https://repo-master-mauve.vercel.app/",
    repoUrl: "https://github.com/Allmight-456/RepoMaster",
    paletteTag: "DevTool Studio · Light/Dark Toggle",
    uiSummary: "Full-stack AI scaffolding workspace pairing Python LangChain + Repomix with a Next.js frontend.",
    designHighlights: [
      "Automated repository flattening via Repomix",
      "Generates container manifests & docs from any repo URL",
      "Foundation for AutoDocxPdf multi-agent pipeline",
    ],
    machineSpec: {
      repo: "Allmight-456/RepoMaster",
      pipeline: ["GitHub URL", "Repomix Tree", "Gemini + LangChain", "README + Dockerfile"],
      host: "Vercel",
      liveStatus: "200 OK",
    },
    accentHex: "#9E6B43",
  },
  {
    id: "shadcn-dashboard",
    name: "ShadCN_Dashboard",
    repoName: "ShadCN_Dashboard",
    tagline: "High-density data visualization & operational UI",
    liveUrl: "https://dashboard-ui-shadcn.netlify.app/",
    repoUrl: "https://github.com/Allmight-456/ShadCN_Dashboard",
    paletteTag: "Operational Grid · Analytics UI",
    uiSummary: "Multi-route admin workspace powered by TanStack Table, Recharts, and responsive drawers.",
    designHighlights: [
      "Interactive bar & revenue telemetry charts via Recharts",
      "Sortable/filterable datasets with TanStack Table",
      "Dedicated Users, Orders, and Settings routes",
    ],
    machineSpec: {
      repo: "Allmight-456/ShadCN_Dashboard",
      views: ["Dashboard", "Users", "Orders", "Settings"],
      libraries: ["ShadCN UI", "TanStack Table", "Recharts"],
      liveStatus: "200 OK",
    },
    accentHex: "#121010",
  },
].map((d) => LiveDeploymentSchema.parse(d));

export type CareerRole = {
  id: string;
  employer: string;
  location: string;
  period: string;
  title: string;
  hook?: string;
  bullets: string[];
  timelineOnly?: boolean;
};

export const CAREER_LEDGER: CareerRole[] = [
  {
    id: "emergent",
    employer: "Emergent",
    location: "Bengaluru (Hybrid)",
    period: "Aug 2026 – Present",
    title: "Senior Technical Solutions Engineer",
    hook: "When an autonomous platform fractures across Kubernetes sandboxes, cloud deploys, edge TLS, and an LLM gateway, I trace raw signals to the pinned commit—and ship the upstream fix, regression check, and MCP runbook together.",
    bullets: [
      "Engineer across the full production stack of an agentic AI app-building platform — Kubernetes (GKE) sandboxes, multi-cloud (GCP / AWS) deploy pipelines, Cloudflare edge, MongoDB (Atlas, PITR), and the LLM gateway.",
      "Ship fixes upstream into the platform codebase: trace production failure modes to code paths at the pinned release, then land the code change, regression check, and runbook.",
      "Root-cause distributed-system failures from raw signals — probe failures, CPU throttling, startup hangs, arm64 build breaks, egress allowlists — correlating Grafana (Loki, VictoriaMetrics, ClickHouse) with SQL across PostgreSQL, MongoDB, and BigQuery.",
      "Restore production workloads across cloud-migration regressions and harden data and edge layers (backup & recovery, secrets hygiene, network ACLs, DNS and TLS).",
      "Apply harness engineering to AI-assisted root-cause analysis: retrieval-grounded knowledge base of 200+ versioned procedures, failure-mode taxonomy, and human-in-the-loop review gates wired via MCP.",
    ],
  },
  {
    id: "rayvector-ft",
    employer: "Rayvector Technologies",
    location: "Bengaluru",
    period: "Sep 2025 – Jul 2026",
    title: "Software Engineer (Full-Time)",
    hook: "Built the FastAPI and PostgreSQL core for a multinational client—then migrated live production off Firebase with zero downtime.",
    bullets: [
      "Designed and shipped the production backend of a Plot Management System for a multinational client — FastAPI, PostgreSQL, JWT auth, cursor-based pagination, and Redis caching under concurrent load.",
      "Led a Firebase → PostgreSQL migration with zero downtime: redesigned APIs, relational schema, spatial KMZ/KML ingestion, and cloud infrastructure, cutting data-fetch latency.",
      "Containerized services with Docker on Azure VM behind Nginx; owned DNS and release pipelines for two live environments, plus a Voting Platform REST API on AWS EC2.",
      "Built a RAG-powered documentation generator and multi-agent pipeline (code analysis, writing, QA) producing DOCX/PDF docs from any codebase.",
    ],
  },
  {
    id: "rayvector-intern",
    employer: "Rayvector Technologies",
    location: "Bengaluru",
    period: "May 2025 – Aug 2025",
    title: "Software Developer Intern",
    bullets: [
      "Architected the initial Plot Management System backend on FastAPI and Firestore with HS256 JWT auth, Redis caching, and Docker deployment on Azure VM behind Nginx.",
    ],
  },
  {
    id: "sambin",
    employer: "Sambin Technologies",
    location: "India",
    period: "Nov 2024 – Jan 2025",
    title: "Software Developer (Intern)",
    bullets: [],
    timelineOnly: true,
  },
  {
    id: "rgipt",
    employer: "Rajiv Gandhi Institute of Petroleum Technology (RGIPT)",
    location: "Jais / Bengaluru",
    period: "Dec 2021 – Jun 2025",
    title: "B.Tech in Computer Science & Engineering",
    bullets: [],
    timelineOnly: true,
  },
];

export const CERTIFICATIONS = [
  {
    id: "google-agents",
    issuer: "Google · Cloud Skills Boost",
    date: "Apr 2026",
    name: "Gen AI Agents: Transform Your Organization",
    badge: "Badge #24918574",
    verifyUrl:
      "https://www.skills.google/public_profiles/c41daeea-edd0-45a7-ba5d-c30dce00e4d6/badges/24918574",
  },
  {
    id: "google-multi",
    issuer: "Google · Cloud Skills Boost",
    date: "Apr 2026",
    name: "Orchestrate Complex Multi-Agent Workflows",
    badge: "Badge #23424455",
    verifyUrl:
      "https://www.skills.google/public_profiles/c41daeea-edd0-45a7-ba5d-c30dce00e4d6/badges/23424455",
  },
  {
    id: "databricks-agents",
    issuer: "Databricks Academy",
    date: "Apr 2026",
    name: "AI Agent Fundamentals",
    badge: "Accreditation",
    verifyUrl: "https://credentials.databricks.com/31088abc-7b21-4ebf-97b8-fb31715304d0",
  },
] as const;

export type SkillItem = {
  name: string;
  niche?: boolean;
  proofs: string[];
};

export type SkillGroup = {
  id: string;
  shortLabel: string;
  label: string;
  items: SkillItem[];
};

export const TECH_STACK_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    shortLabel: "Languages",
    label: "Languages",
    items: [
      { name: "Python", niche: true, proofs: ["Rasputin_Loop", "AutoDocxPdf", "Rayvector FastAPI"] },
      { name: "Go", niche: true, proofs: ["TicketFlow (Go_Ticket_booking_app)"] },
      { name: "TypeScript", niche: true, proofs: ["Amadeus_Skill", "Suite_Folio", "AdAstra"] },
      { name: "SQL", proofs: ["TicketFlow", "Emergent RCA (PG/ClickHouse/BigQuery)", "Rayvector"] },
      { name: "JavaScript", proofs: ["AI_Bubble", "Firestore→PG Migrator"] },
      { name: "Bash", proofs: ["Emergent GKE/Linux Ops", "Suite_Folio"] },
    ],
  },
  {
    id: "backend",
    shortLabel: "Backend",
    label: "Backend & Distributed Systems",
    items: [
      { name: "FastAPI", niche: true, proofs: ["Rayvector Plot Management", "Event_management_fastapi"] },
      { name: "PostgreSQL", niche: true, proofs: ["TicketFlow", "Zero-Downtime Migration", "Emergent"] },
      { name: "Redis + Lua", niche: true, proofs: ["TicketFlow Distributed Lock & Rate Limit", "Rayvector"] },
      { name: "MongoDB (Atlas, PITR)", proofs: ["Emergent Production Data Layer"] },
      { name: "REST / JWT / RBAC", proofs: ["TicketFlow", "Event_management_fastapi", "Rayvector"] },
      { name: "Fastify / Node.js", proofs: ["Amadeus_Skill (@amadeus/cli)"] },
    ],
  },
  {
    id: "cloud",
    shortLabel: "Cloud & K8s",
    label: "Cloud, Edge & Kubernetes",
    items: [
      { name: "Kubernetes (GKE)", niche: true, proofs: ["Emergent Sandbox & Prod Workloads"] },
      { name: "GCP & AWS", niche: true, proofs: ["Emergent Multi-Cloud Deploy", "Rayvector Voting EC2"] },
      { name: "Azure (VM · Flexible PG)", proofs: ["Rayvector Plot System", "Firestore→PG Migration"] },
      { name: "Cloudflare (DNS · SSL · Edge)", niche: true, proofs: ["Emergent Edge Hardening"] },
      { name: "Docker & Nginx", proofs: ["TicketFlow ~15MB Build", "AutoDocxPdf", "Rayvector Azure"] },
    ],
  },
  {
    id: "observability",
    shortLabel: "Observability",
    label: "Observability & Root Cause",
    items: [
      { name: "Grafana & Loki", niche: true, proofs: ["Emergent Cross-Service RCA"] },
      { name: "VictoriaMetrics / Prometheus", niche: true, proofs: ["Emergent CPU & Probe Diagnostics"] },
      { name: "ClickHouse & BigQuery", niche: true, proofs: ["Emergent Signal Correlation"] },
      { name: "Redash & PostHog", proofs: ["Emergent Telemetry"] },
      { name: "Per-Step Tracing", proofs: ["Rasputin_Loop", "AutoDocxPdf"] },
    ],
  },
  {
    id: "agents",
    shortLabel: "AI & Agents",
    label: "AI, Agents & Memory Harnesses",
    items: [
      { name: "MCP (Model Context Protocol)", niche: true, proofs: ["Emergent 200+ Procedure KB", "Rasputin_Loop", "Amadeus_Skill"] },
      { name: "Agent Skills & Codex CLI", niche: true, proofs: ["Amadeus_Skill", "SkillForge"] },
      { name: "Hybrid RAG (FTS5 + RRF)", niche: true, proofs: ["Rasputin_Loop", "Amadeus_Skill"] },
      { name: "Evals & HITL Gates", niche: true, proofs: ["Amadeus_Skill", "Rasputin_Loop loop-eval", "Emergent RCA"] },
      { name: "Strands & LangChain", proofs: ["Rasputin_Loop", "RepoMaster", "PDFSage"] },
      { name: "LLM Gateways / Gemini / OpenAI", proofs: ["Emergent Gateway", "AutoDocxPdf", "Amadeus"] },
    ],
  },
  {
    id: "web",
    shortLabel: "Web",
    label: "Web & Full-Stack",
    items: [
      { name: "Next.js (App Router + ISR)", niche: true, proofs: ["Suite_Folio", "AdAstra", "Portfolio"] },
      { name: "React & TypeScript UI", proofs: ["Amadeus Dashboard", "ShadCN_Dashboard"] },
      { name: "Tailwind CSS & ShadCN UI", proofs: ["AdAstra", "ShadCN_Dashboard", "Suite_Folio"] },
      { name: "GSAP · Motion · Lenis", niche: true, proofs: ["AdAstra", "Suite_Folio", "Portfolio"] },
      { name: "TanStack Table & Recharts", proofs: ["ShadCN_Dashboard"] },
      { name: "HTML / CSS & Accessibility", niche: true, proofs: ["AI_Bubble (0 deps)"] },
    ],
  },
];

export type FormationNode = {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  color: string;
  detail: string;
};

export type FormationTopology = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  invariant: string;
  nodes: FormationNode[];
  edges: [number, number, boolean?][];
};

export type MatchdaySlot = {
  role: string;
  x: number;
  y: number;
  note: string;
};

export const MATCHDAY_433_SLOTS: MatchdaySlot[] = [
  { role: "SWEEPER GK", x: 64, y: 120, note: "Last line of defense — guarantees clean state recovery before ingress fails." },
  { role: "LEFT BACK #3", x: 185, y: 54, note: "Overlaps along the left flank while keeping defensive shape intact." },
  { role: "RIGHT BACK #2", x: 185, y: 186, note: "Balanced width coverage protecting transitions against counter-press." },
  { role: "PIVOT #6", x: 320, y: 120, note: "Busquets fulcrum — receives under pressure and dictates vertical tempo." },
  { role: "INTERIOR #8", x: 455, y: 64, note: "Finds pockets between midfield and backline to unlock dense blocks." },
  { role: "WINGER #11", x: 455, y: 176, note: "Stretches the touchline to open central half-space passing lanes." },
  { role: "FALSE NINE #10", x: 605, y: 120, note: "Drops deep to overload the diamond, then accelerates into the decisive seam." },
];

export const FORMATIONS: FormationTopology[] = [
  {
    id: "rasputin",
    code: "DAG-01",
    title: "RASPUTIN_LOOP",
    subtitle: "Single-Loop Agent · Hybrid RAG · No Router",
    invariant: "One brain decides tool calls; provenance-stamped SQLite + libSQL FTS5/RRF handles recall; loop-eval gates regressions.",
    nodes: [
      { id: "n0", label: "Slack Thread", role: "Ingress", x: 76, y: 120, color: "#D4AF5A", detail: "@mention, DM, /loop, or AI Assistant pane routed without intent classifiers." },
      { id: "n1", label: "FTS5 Lexical", role: "Recall", x: 205, y: 60, color: "#9E6B43", detail: "Exact symbol & keyword recall inside libSQL/Turso." },
      { id: "n2", label: "fastembed Vector", role: "Recall", x: 205, y: 180, color: "#8A2024", detail: "Local semantic embeddings — zero external embedding API key required." },
      { id: "n3", label: "Strands Loop", role: "Core", x: 350, y: 120, color: "#C8281E", detail: "Single Strands agent loop on MiniMax M3 fusing RRF memory context." },
      { id: "n4", label: "Runtime MCP", role: "Action", x: 495, y: 60, color: "#9E6B43", detail: "Jira auto-triage + runtime MCP tools gated by risky-method blocklist." },
      { id: "n5", label: "Episodic SQLite", role: "Memory", x: 495, y: 180, color: "#F5EFE4", detail: "Provenance stamped (who, where, when) + per-step telemetry persistence." },
      { id: "n6", label: "loop-eval Gate", role: "CI Guard", x: 616, y: 120, color: "#D4AF5A", detail: "Golden-set CI evaluation suite plus tool-call and token budget caps." },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [1, 2, true],
    ],
  },
  {
    id: "amadeus",
    code: "DAG-02",
    title: "AMADEUS",
    subtitle: "Evaluation Control Plane · Human-Gated Activation",
    invariant: "Consented Codex runs compile into candidate skills; unpromoted skills never activate; retrieval abstains rather than guessing.",
    nodes: [
      { id: "n0", label: "Codex CLI Run", role: "Capture", x: 76, y: 120, color: "#D4AF5A", detail: "Captures only explicitly opted-in coding harness trajectories." },
      { id: "n1", label: "Custom Redact", role: "Filter", x: 205, y: 58, color: "#9E6B43", detail: "Strips secrets and tokens before writing candidate records." },
      { id: "n2", label: "node:sqlite FTS5", role: "Index", x: 205, y: 182, color: "#8A2024", detail: "Local Node 24+ SQLite index with deterministic scoring." },
      { id: "n3", label: "Skill Compiler", role: "Compile", x: 350, y: 120, color: "#C8281E", detail: "Outputs schema-validated previews under skills/candidates/." },
      { id: "n4", label: "Abstain Guard", role: "Safety", x: 495, y: 58, color: "#96191D", detail: "Refuses noisy retrieval matches rather than injecting bad instructions." },
      { id: "n5", label: "Fastify + UI", role: "Review", x: 495, y: 182, color: "#F5EFE4", detail: "Human rationale recorded in skills/reviews/." },
      { id: "n6", label: "registry.yaml", role: "Promote", x: 616, y: 120, color: "#D4AF5A", detail: "Activation boundary: only named human promotions go live." },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [4, 5, true],
    ],
  },
  {
    id: "ticketflow",
    code: "DAG-03",
    title: "TICKETFLOW",
    subtitle: "Go Booking API · Layered Concurrency Invariants",
    invariant: "Three independent defenses — distributed Redis lock, PostgreSQL row lock, and optimistic version check — guarantee zero double-bookings.",
    nodes: [
      { id: "n0", label: "JWT HS256 RBAC", role: "Auth", x: 76, y: 66, color: "#D4AF5A", detail: "Role separation: authenticated reads vs admin inventory writes." },
      { id: "n1", label: "Lua Rate Limit", role: "Edge", x: 76, y: 174, color: "#9E6B43", detail: "Atomic sliding-window Redis + Lua script prevents burst abuse." },
      { id: "n2", label: "Redis Lock", role: "Layer 1", x: 220, y: 120, color: "#C8281E", detail: "Short-TTL distributed lock stops redundant concurrent DB contention." },
      { id: "n3", label: "SELECT FOR UPDATE", role: "Layer 2", x: 365, y: 62, color: "#8A2024", detail: "PostgreSQL row-level serialization inside atomic transaction." },
      { id: "n4", label: "Version Check", role: "Layer 3", x: 365, y: 178, color: "#9E6B43", detail: "Optimistic CAS guard rejects stale inventory reads even after lock expiry." },
      { id: "n5", label: "Atomic Commit", role: "DB", x: 505, y: 120, color: "#F5EFE4", detail: "Batch operations & cancellation inventory restoration in one txn." },
      { id: "n6", label: "JSONB Audit Log", role: "Proof", x: 616, y: 120, color: "#D4AF5A", detail: "Immutable field-level diffs, actor ID, and client IP recorded on write." },
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [5, 6],
      [3, 4, true],
    ],
  },
  {
    id: "emergent-prod",
    code: "DAG-04",
    title: "EMERGENT PROD RCA",
    subtitle: "Cross-Boundary Reliability · Observability & MCP Harness",
    invariant: "Correlate raw pod/edge signals with SQL across data stores, ship the upstream fix + regression check, and codify it in 200+ versioned runbooks.",
    nodes: [
      { id: "n0", label: "GKE / GCP / AWS", role: "Runtime", x: 76, y: 66, color: "#9E6B43", detail: "Sandboxes, arm64 builds, startup hangs, CPU throttling, egress allowlists." },
      { id: "n1", label: "CF Edge & Gateway", role: "Edge", x: 76, y: 174, color: "#8A2024", detail: "Cloudflare DNS/TLS, network ACLs, LLM gateway routing." },
      { id: "n2", label: "Grafana Stack", role: "Signals", x: 228, y: 120, color: "#D4AF5A", detail: "Loki logs, VictoriaMetrics, ClickHouse traces correlated in minutes." },
      { id: "n3", label: "PG / Mongo / BQ", role: "Data SQL", x: 368, y: 62, color: "#F5EFE4", detail: "Direct state verification across PostgreSQL, MongoDB Atlas, and BigQuery." },
      { id: "n4", label: "MCP 200+ KB", role: "Harness", x: 368, y: 178, color: "#C8281E", detail: "Retrieval-grounded procedure KB + failure-mode taxonomy + HITL gate." },
      { id: "n5", label: "Upstream Fix", role: "Codebase", x: 510, y: 120, color: "#96191D", detail: "Root cause patched at pinned release rather than one-off symptom Band-Aids." },
      { id: "n6", label: "Check + Runbook", role: "Lock-In", x: 618, y: 120, color: "#D4AF5A", detail: "Automated regression check & versioned procedure so class does not recur." },
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [5, 6],
      [3, 4, true],
    ],
  },
];

export type CulturalLens = {
  id: string;
  index: string;
  title: string;
  epigraph: string;
  summary: string;
  visualCue: string;
  sealKind: "kafka" | "history" | "motion";
  sealLabel: string;
  surpriseTitle: string;
  surpriseSteps: string[];
};

export const CULTURAL_LENSES: CulturalLens[] = [
  {
    id: "literature",
    index: "01",
    title: "Kafka & Dostoevsky",
    epigraph: "Why auditability beats opaque bureaucracy.",
    summary:
      "Reading Franz Kafka's bureaucratic labyrinths alongside Fyodor Dostoevsky's moral pressure makes it clear why opaque workflows trap people unless systems stay accountable and human-grounded.",
    visualCue: "Fiction · Philosophy · Human agency",
    sealKind: "kafka",
    sealLabel: "HOVER SEAL · AUDIT FLOW",
    surpriseTitle: "State-Machine Exit Protocol",
    surpriseSteps: [
      "01 Opaque Request → Logs & DB state verified",
      "02 Immutable Diff → Root cause pinned to release SHA",
      "03 Clean Exit → Automated check + human runbook",
    ],
  },
  {
    id: "history",
    index: "02",
    title: "World History & Empires",
    epigraph: "Classical Greece, Rome, Byzantium, India, and America.",
    summary:
      "Studying why the Eastern Roman (Byzantine) Empire outlasted Western fragmentation — alongside Classical Greece, Medieval Europe, Indian, and American history — builds long-horizon judgment.",
    visualCue: "Greece · Rome · Byzantium · India · America",
    sealKind: "history",
    sealLabel: "HOVER SEAL · CONTINUITY TRACE",
    surpriseTitle: "Institutional Continuity Across Eras",
    surpriseSteps: [
      "Western Fracture → Fragmented state & lost records",
      "Byzantine Continuity → Codified law + fiscal continuity",
      "AI_Bubble Archive → Valuations tested against history",
    ],
  },
  {
    id: "anime-tactics-ai",
    index: "03",
    title: "Japanese Anime & Football",
    epigraph: "Demon Slayer, Steins;Gate, Monster, Black Clover — and Messi's half-space.",
    summary:
      "Japanese animation stands at the intersection of human philosophy and visual storytelling, paired with UCL nights and Messi positional geometry — alongside daily first-principles AI study.",
    visualCue: "Demon Slayer · Steins;Gate · Monster · Black Clover · UCL",
    sealKind: "motion",
    sealLabel: "HOVER SEAL · ANIME & 4-3-3",
    surpriseTitle: "Animation Rhythm & Half-Space Geometry",
    surpriseSteps: [
      "Demon Slayer & Steins;Gate → Causality & deliberate tension",
      "Monster & Black Clover → Moral conflict & relentless momentum",
      "Messi & UCL Playbooks → Half-space overloads & tempo",
    ],
  },
];

export const WORLD_HISTORY_ERAS = [
  "GREECE",
  "ROME",
  "BYZANTIUM",
  "INDIA",
  "AMERICA",
] as const;

export const AI_CRAFT_PANEL = {
  eyebrow: "AI CRAFT, HARNESSES & SEMINARS",
  title: "Graph Context, Custom Harnesses & AI Signal",
  highlights: [
    {
      label: "Local Agent Harnesses",
      detail:
        "Graph-structured local context traversal, deterministic retrieval, and custom coding-agent harnesses.",
    },
    {
      label: "Channels & Technical Signal",
      detail:
        "Following 3Blue1Brown, AI Engineer, AI Explained, Fireship, and active AI engineering circles on X.",
    },
    {
      label: "Bengaluru Seminars & Talks",
      detail:
        "AWS × Atlan Engineering Showcase (Rippling, PayPal, AWS, Razorpay) and distributed-systems meetups.",
    },
  ],
  tags: [
    "Graph Context",
    "Custom Harnesses",
    "3Blue1Brown",
    "AI Engineer",
    "AI Explained",
    "Fireship",
    "AWS × Atlan",
  ],
} as const;

export const MEMORY_LINEAGE = {
  title: "Procedural Memory Lineage — SkillForge → Amadeus",
  stat: "~3,000 → ~80 tokens (~50×) target",
  description:
    "SkillForge (built for Paytm × 100xdevs Agentic AI Hackathon, May 2026) pioneered watching execution errors and distilling fixes into AST-indexed Claude Skills. Amadeus (OpenAI Build Week, Jul 2026) separates that insight into a strict governance control plane where nothing self-activates without human promotion.",
  repoUrl: "https://github.com/Allmight-456/SkillForge",
} as const;
