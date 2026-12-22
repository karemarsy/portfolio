/**
 * "How I build": one made-up example project (a web platform with live dashboards for an
 * operations team) followed through every phase of real work. No real product or client.
 */

export type PhaseKey =
  | "understand"
  | "design"
  | "data"
  | "api"
  | "security"
  | "tests"
  | "ship"
  | "live";

export type Phase = {
  key: PhaseKey;
  label: string;
  text: string;
  /** The small line of tools under the text. */
  tools: string;
  /** The app name in the laptop's menubar. */
  tool: string;
  /** The window title on the laptop screen. */
  title: string;
};

export const phases: Phase[] = [
  {
    key: "understand",
    label: "Understand the people",
    text: "I start with the people who will use it: interviews first, then user stories with clear acceptance criteria and a scope for version one.",
    tools: "Interviews · user stories · scope",
    tool: "Board",
    title: "Board — discovery",
  },
  {
    key: "design",
    label: "Design the experience",
    text: "Flows, then wireframes, then the real screens on a small design system, checked with users before any code is written.",
    tools: "User flows · wireframes · UI design",
    tool: "Design",
    title: "Design — dashboard v1",
  },
  {
    key: "data",
    label: "Model the data",
    text: "Who owns what, how records relate and which fields are sensitive, decided once and written down as a schema.",
    tools: "PostgreSQL · Prisma",
    tool: "Data model",
    title: "schema — data model",
  },
  {
    key: "api",
    label: "Build the API",
    text: "The business rules live in a typed API: balances, transfers, fees, limits and reports.",
    tools: "NestJS · Node.js · TypeScript · REST",
    tool: "Code",
    title: "jobs.controller.ts — platform-api",
  },
  {
    key: "security",
    label: "Secure it",
    text: "Roles decide who can do what, personal data is encrypted, and every change is logged.",
    tools: "Keycloak · encryption · audit log",
    tool: "Security",
    title: "Access and security — platform",
  },
  {
    key: "tests",
    label: "Test it",
    text: "Unit, integration and end-to-end tests run on every change, plus a load test before launch.",
    tools: "Automated tests · coverage · load test",
    tool: "Tests",
    title: "Tests — main",
  },
  {
    key: "ship",
    label: "Ship it",
    text: "Every merge goes through one pipeline: build, test, scan, package and deploy, with no manual steps.",
    tools: "CI/CD · Docker · AWS",
    tool: "Pipeline",
    title: "Pipeline — release 1.0.0",
  },
  {
    key: "live",
    label: "Run and improve",
    text: "I watch it in production, and what real users ask for becomes the next user story. Then the loop starts again.",
    tools: "Monitoring · feedback · next sprint",
    tool: "Monitoring",
    title: "Monitoring — production",
  },
];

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
