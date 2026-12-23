/**
 * "How I build": one made-up example project (a web platform with live dashboards for an
 * operations team) followed through every phase of real work. No real product or client.
 */

export type PhaseKey = "understand" | "design" | "data" | "api" | "security" | "tests" | "ship" | "live";

/** One screen on the laptop. The list beside it groups the screens into steps. */
export type Phase = {
  key: PhaseKey;
  /** The app name in the laptop's menubar. */
  tool: string;
  /** The window title on the laptop screen. */
  title: string;
};

export const phases: Phase[] = [
  { key: "understand", tool: "Board", title: "Board — discovery" },
  { key: "design", tool: "Design", title: "Design — dashboard v1" },
  { key: "data", tool: "Data model", title: "schema — data model" },
  { key: "api", tool: "Code", title: "jobs.controller.ts — platform-api" },
  { key: "security", tool: "Security", title: "Access and security — platform" },
  { key: "tests", tool: "Tests", title: "Tests — main" },
  { key: "ship", tool: "Pipeline", title: "Pipeline — release 1.0.0" },
  { key: "live", tool: "Monitoring", title: "Monitoring — production" },
];

/** A step in the list: the real text of the section. Each one covers two laptop screens. */
export type Step = {
  label: string;
  /** Short name for the scroll marker. */
  marker: string;
  text: string;
  /** The small line of tools under the text. */
  tools: string;
  /** Indexes into `phases`: the screens this step shows. */
  phases: [number, number];
};

export const steps: Step[] = [
  {
    label: "Plan it with the people",
    marker: "Plan",
    text: "I start with the people who will use it: interviews, then user stories with clear acceptance criteria. Then flows, wireframes and real screens, checked with users before any code is written.",
    tools: "Interviews · user stories · UI design",
    phases: [0, 1],
  },
  {
    label: "Build the foundation",
    marker: "Build",
    text: "Who owns what and which fields are sensitive is decided once, as a schema. The business rules live in a typed API: jobs, assignments, statuses, permissions and reports.",
    tools: "PostgreSQL · Prisma · NestJS · TypeScript",
    phases: [2, 3],
  },
  {
    label: "Secure and test it",
    marker: "Secure",
    text: "Roles decide who can do what, personal data is encrypted and every change is logged. Unit, integration and end-to-end tests run on every change, plus a load test before launch.",
    tools: "Keycloak · encryption · automated tests",
    phases: [4, 5],
  },
  {
    label: "Ship and improve",
    marker: "Ship",
    text: "Every merge goes through one pipeline, from build to deploy, with no manual steps. Then I watch it in production, and what real users ask for becomes the next user story.",
    tools: "CI/CD · Docker · AWS · monitoring",
    phases: [6, 7],
  },
];

/** The step a laptop screen belongs to. */
export const stepOf = (phase: number) => steps.findIndex((s) => s.phases.includes(phase));

export type Kpi = { label: string; value: string; tone?: "hl" | "late" };

export const dashboard: {
  kpis: Kpi[];
  regions: [string, number][];
  types: [string, number][];
  onTime: number;
  monthly: number[];
  status: { done: number; progress: number; late: number };
  summary: string;
} = {
  kpis: [
    { label: "Jobs in 2026", value: "18,426", tone: "hl" },
    { label: "Customers", value: "3,912", tone: "hl" },
    { label: "Open now", value: "128" },
    { label: "Late today", value: "7", tone: "late" },
    { label: "Done today", value: "64" },
    { label: "Avg. response", value: "18 min" },
    { label: "Technicians on shift", value: "86" },
    { label: "Customer rating", value: "4.7/5" },
  ],
  regions: [
    ["North", 5214],
    ["Central", 4880],
    ["East", 3102],
    ["West", 2655],
    ["South", 1904],
  ],
  types: [
    ["Install", 6120],
    ["Repair", 5430],
    ["Inspection", 3980],
    ["Maintenance", 2210],
    ["Other", 686],
  ],
  onTime: 92,
  monthly: [1690, 1752, 1801, 1795, 1880, 1964, 2040, 2188, 2310],
  status: { done: 81, progress: 15, late: 4 },
  summary:
    "18,426 jobs so far in 2026 across 5 regions. 92% were closed on time; the North region is the busiest, and requests grew 27% since January.",
};
