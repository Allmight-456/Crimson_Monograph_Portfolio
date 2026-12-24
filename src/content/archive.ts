import { FLAGSHIP_VOLUMES, LIVE_DEPLOYMENTS } from "./facts";

export type CoverMotif =
  | "eye"
  | "staves"
  | "seats"
  | "manuscript"
  | "tulip"
  | "branches"
  | "nautilus"
  | "stars"
  | "skyline"
  | "anvil"
  | "cranes"
  | "dial"
  | "owl";

export type CoverFace = "poster" | "didone" | "garamond" | "blackletter" | "mincho";

export type CoverTheme = {
  motif: CoverMotif;
  face: CoverFace;
  paper: string;
  ink: string;
  accent: string;
  /** Title as it breaks on the cover. */
  lines: string[];
  /** Title as it runs down the spine. */
  spine: string;
};

export type ArchiveVolume = {
  id: string;
  repoName: string;
  title: string;
  /** Month the repository was created, for the timeline. */
  started: string;
  domain: string;
  headline: string;
  summary: string;
  points: string[];
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  note?: string;
  cover: CoverTheme;
};

const FLAGSHIP_COVERS: Record<string, { started: string; cover: CoverTheme }> = {
  "rasputin-loop": {
    started: "2026-06",
    cover: {
      motif: "eye",
      face: "poster",
      paper: "#B7201A",
      ink: "#150E0D",
      accent: "#F3E6CF",
      lines: ["RASPUTIN", "LOOP"],
      spine: "RASPUTIN LOOP",
    },
  },
  amadeus: {
    started: "2026-07",
    cover: {
      motif: "staves",
      face: "didone",
      paper: "#191413",
      ink: "#E9DCC3",
      accent: "#D4AF5A",
      lines: ["Amadeus"],
      spine: "Amadeus",
    },
  },
  ticketflow: {
    started: "2024-12",
    cover: {
      motif: "seats",
      face: "poster",
      paper: "#7C1D1A",
      ink: "#F2E6CF",
      accent: "#E9B44C",
      lines: ["TICKET", "FLOW"],
      spine: "TICKETFLOW",
    },
  },
  autodocxpdf: {
    started: "2026-02",
    cover: {
      motif: "manuscript",
      face: "blackletter",
      paper: "#E9DABA",
      ink: "#241712",
      accent: "#A3211B",
      lines: ["AutoDocx", "Pdf"],
      spine: "AutoDocxPdf",
    },
  },
  "ai-bubble": {
    started: "2026-05",
    cover: {
      motif: "tulip",
      face: "didone",
      paper: "#221A1B",
      ink: "#F0E2CC",
      accent: "#D9432C",
      lines: ["A Quiet", "Warning"],
      spine: "AI: A Quiet Warning",
    },
  },
  "devtools-web": {
    started: "2025-02",
    cover: {
      motif: "branches",
      face: "poster",
      paper: "#EADFC9",
      ink: "#1F1413",
      accent: "#C8281E",
      lines: ["REPO", "MASTER"],
      spine: "REPOMASTER",
    },
  },
};

const DEPLOYMENT_COVERS: Record<string, { started: string; domain: string; stack: string[]; cover: CoverTheme }> = {
  "suite-folio": {
    started: "2026-06",
    domain: "SHELL PORTFOLIO",
    stack: ["Next.js", "Motion", "Lenis", "Zod", "Vitest"],
    cover: {
      motif: "nautilus",
      face: "garamond",
      paper: "#E8DCC6",
      ink: "#7C1D1A",
      accent: "#7C1D1A",
      lines: ["Suite", "Folio"],
      spine: "Suite Folio",
    },
  },
  "ad-astra": {
    started: "2024-08",
    domain: "MOTION KIT",
    stack: ["Next.js", "TypeScript", "ShadCN UI", "Framer Motion"],
    cover: {
      motif: "stars",
      face: "mincho",
      paper: "#3B0F15",
      ink: "#EFE3C8",
      accent: "#D4AF5A",
      lines: ["AD", "ASTRA"],
      spine: "AD ASTRA",
    },
  },
  "shadcn-dashboard": {
    started: "2024-07",
    domain: "ANALYTICS UI",
    stack: ["Next.js", "ShadCN UI", "TanStack Table", "Recharts"],
    cover: {
      motif: "skyline",
      face: "poster",
      paper: "#E6D8BF",
      ink: "#191312",
      accent: "#D0301F",
      lines: ["DASH", "BOARD"],
      spine: "SHADCN DASHBOARD",
    },
  },
};

const FURTHER_VOLUMES: ArchiveVolume[] = [
  {
    id: "skillforge",
    repoName: "SkillForge",
    title: "SkillForge",
    started: "2026-05",
    domain: "PROCEDURAL MEMORY",
    headline: "Fixes become reusable skills",
    summary:
      "Procedural memory layer for AI coding agents via AST-based retrieval and human-gated approval.",
    points: [
      "Distills LLM-generated bug fixes into reusable skills",
      "Retrieves candidates by AST structure",
      "A person approves a skill before it is used",
    ],
    stack: ["Agent Skills", "AST retrieval", "HITL gate"],
    repoUrl: "https://github.com/Allmight-456/SkillForge",
    cover: {
      motif: "anvil",
      face: "poster",
      paper: "#181211",
      ink: "#EFDFC5",
      accent: "#E0592A",
      lines: ["SKILL", "FORGE"],
      spine: "SKILLFORGE",
    },
  },
  {
    id: "migrator",
    repoName: "Firestore-NoSQL_PostgreSQL_Migrator",
    title: "Firestore → PostgreSQL",
    started: "2026-02",
    domain: "DATA MIGRATION",
    headline: "Documents in, tables out",
    summary:
      "Firebase Firestore to Azure PostgreSQL migration tooling, with PostGIS geometry and KMZ/KML ingestion.",
    points: [
      "Batches with checkpoints, so a stopped run resumes",
      "Turns KMZ and KML files into PostGIS geometry",
      "Keeps loose document fields in JSONB columns",
    ],
    stack: ["JavaScript", "Firestore", "PostgreSQL", "PostGIS"],
    repoUrl: "https://github.com/Allmight-456/Firestore-NoSQL_PostgreSQL_Migrator",
    cover: {
      motif: "cranes",
      face: "mincho",
      paper: "#E9DEC8",
      ink: "#1A1413",
      accent: "#C8281E",
      lines: ["THE", "MIGRATOR"],
      spine: "THE MIGRATOR",
    },
  },
  {
    id: "event-management",
    repoName: "Event_management_fastapi",
    title: "Event Management",
    started: "2025-05",
    domain: "COLLABORATIVE API",
    headline: "Every edit keeps its version",
    summary:
      "Collaborative event management FastAPI backend with hierarchical RBAC and version diffs.",
    points: [
      "Hierarchical role-based access control",
      "Version history with field-level diffs",
      "REST API written in Python",
    ],
    stack: ["Python", "FastAPI", "JWT / RBAC"],
    repoUrl: "https://github.com/Allmight-456/Event_management_fastapi",
    cover: {
      motif: "dial",
      face: "didone",
      paper: "#5E1520",
      ink: "#F0E0C8",
      accent: "#D9B15C",
      lines: ["The Event", "Ledger"],
      spine: "The Event Ledger",
    },
  },
  {
    id: "pdfsage",
    repoName: "PDFSage",
    title: "PDFSage",
    started: "2025-02",
    domain: "DOCUMENT Q&A",
    headline: "Ask a document a question",
    summary: "Query application for PDF and text files, with a FAISS index behind a Streamlit page.",
    points: [
      "Answers questions over .pdf and .txt files",
      "Retrieves passages from a FAISS index with LangChain",
      "Streamlit interface",
    ],
    stack: ["LangChain", "FAISS", "Google Gen AI", "Streamlit"],
    repoUrl: "https://github.com/Allmight-456/PDFSage",
    cover: {
      motif: "owl",
      face: "garamond",
      paper: "#C9A67A",
      ink: "#241512",
      accent: "#F3E8CF",
      lines: ["PDF", "Sage"],
      spine: "PDFSage",
    },
  },
];

const flagships: ArchiveVolume[] = FLAGSHIP_VOLUMES.map((v) => ({
  id: v.id,
  repoName: v.repoName,
  title: v.title,
  domain: v.domain,
  headline: v.headlineStat,
  summary: v.summary,
  points: v.invariants,
  stack: v.stack,
  repoUrl: v.repoUrl,
  liveUrl: v.liveUrl,
  note: v.provenanceNote,
  ...FLAGSHIP_COVERS[v.id],
}));

const deployments: ArchiveVolume[] = LIVE_DEPLOYMENTS.filter((d) => DEPLOYMENT_COVERS[d.id]).map((d) => ({
  id: d.id,
  repoName: d.repoName,
  title: d.name,
  headline: d.tagline,
  summary: d.uiSummary,
  points: d.designHighlights,
  repoUrl: d.repoUrl,
  liveUrl: d.liveUrl,
  ...DEPLOYMENT_COVERS[d.id],
}));

/** Every shelved repository, oldest first, so the arc and the timeline agree. */
export const ARCHIVE_VOLUMES: ArchiveVolume[] = [
  ...flagships,
  ...deployments,
  ...FURTHER_VOLUMES,
].sort((a, b) => a.started.localeCompare(b.started) || a.id.localeCompare(b.id));

export const ARCHIVE_START = "2024-07";
export const ARCHIVE_END = "2026-12";

export function monthsBetween(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

/** Position of a volume on the timeline, 0 at the start and 1 at the end. */
export function timelinePosition(started: string): number {
  return monthsBetween(ARCHIVE_START, started) / monthsBetween(ARCHIVE_START, ARCHIVE_END);
}

export function formatMonth(started: string): string {
  const [year, month] = started.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[month - 1]} ${year}`;
}
