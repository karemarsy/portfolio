export type ChapterId = "octan" | "freelance" | "adfinance";

export type Chapter = {
  id: ChapterId;
  name: string;
  /** Shown on the window: "Apr 2016 → Mar 2025". */
  years: string;
  role: string;
  summary: string;
  /** Window title bar. */
  title: string;
  /** Start and end as fractional calendar years, for the time bar. */
  start: number;
  end: number;
  /** Time bar colour and label. */
  color: string;
  label: string;
};

/**
 * How many Octan Group projects the project index shows. A constant, so the window (a client
 * component) need not ship the project data; a unit test keeps it equal to the real count.
 */
export const OCTAN_PROJECTS_SHOWN = 11;

/** The three chapters, in the order their windows open. */
export const chapters: Chapter[] = [
  {
    id: "octan",
    name: "Octan Group",
    years: "Apr 2016 → Mar 2025",
    role: "Co-Founder and Head of Frontend",
    summary: "I led the frontend team: set the standards, ran code reviews and mentored junior developers.",
    title: "octan-group — 2016 → 2025",
    start: 2016.25,
    end: 2025.2,
    color: "#6fd0b8",
    label: "Octan Group · 9 years",
  },
  {
    id: "freelance",
    name: "Freelance",
    years: "Apr 2025 → Apr 2026",
    role: "Freelance Full-Stack Developer",
    summary: "Websites and web apps for clients and my own products, with more backend work: NestJS, PostgreSQL, Docker.",
    title: "freelance — online",
    start: 2025.25,
    end: 2026.3,
    color: "#f3e6c6",
    label: "Online · 1 year",
  },
  {
    id: "adfinance",
    name: "ADFinance",
    years: "May 2026 → now",
    role: "Senior Software Engineer, Kigali",
    summary: "Full-stack work on fintech and enterprise systems for financial institutions and public-sector clients.",
    title: "adfinance — now",
    start: 2026.35,
    end: 2026.97,
    color: "#f2994a",
    label: "ADFinance · now",
  },
];

export type ToolKind = "frontend" | "backend" | "data" | "infra";

export type DockApp = { id: string; label: string; mono: string; kind: ToolKind; chapters: ChapterId[] };

export const TOOL_COLOR: Record<ToolKind, string> = {
  frontend: "#f3e6c6",
  backend: "#f2994a",
  data: "#6fd0b8",
  infra: "#93abff",
};

const app = (label: string, mono: string, kind: ToolKind, used: ChapterId[]): DockApp => ({
  id: label.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  label,
  mono,
  kind,
  chapters: used,
});

/** The sixteen tools in the dock, and the chapters each one was used in. */
export const dockApps: DockApp[] = [
  app("React", "Re", "frontend", ["adfinance", "freelance", "octan"]),
  app("Next.js", "Nx", "frontend", ["adfinance", "freelance", "octan"]),
  app("TypeScript", "TS", "frontend", ["adfinance", "octan"]),
  app("Tailwind CSS", "Tw", "frontend", ["freelance", "octan"]),
  app("Vue.js", "Vu", "frontend", ["octan"]),
  app("Shopify", "Sh", "frontend", ["octan"]),
  app("JavaScript", "JS", "frontend", ["octan"]),
  app("NestJS", "Ne", "backend", ["adfinance", "freelance"]),
  app("Node.js", "No", "backend", ["freelance"]),
  app("REST APIs", "API", "backend", ["adfinance"]),
  app("PostgreSQL", "PG", "data", ["adfinance", "freelance"]),
  app("Prisma", "Pr", "data", ["adfinance"]),
  app("Keycloak", "KC", "infra", ["adfinance"]),
  app("Docker", "Dk", "infra", ["adfinance", "freelance"]),
  app("AWS", "AWS", "infra", ["adfinance"]),
  app("CI/CD", "CI", "infra", ["adfinance"]),
];

/** Scroll-timeline time → calendar year, piece by piece, so Octan's nine years get the most scroll. */
export const CAREER_KEYS: [number, number][] = [
  [2.3, 2016.25],
  [4.5, 2025.2],
  [5.0, 2025.25],
  [5.9, 2026.3],
  [6.3, 2026.35],
  [7.0, 2026.97],
];
