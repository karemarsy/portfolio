export type Tool = {
  name: string;
  /**
   * Words that count as evidence for this tool in project tags and in the experience text (case-sensitive,
   * whole words). Defaults to the tool's name.
   */
  match?: string[];
};

export type ToolGroup = { name: string; tools: Tool[] };

export const stackIntro =
  "The tools I work with, layered like rock through the jobs I used them in. The thicker the layer, the more work proves it.";

export const toolGroups: ToolGroup[] = [
  {
    name: "Frontend",
    tools: [
      { name: "React" },
      { name: "Next.js" },
      { name: "Vue.js" },
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Tailwind CSS" },
      { name: "Redux" },
      { name: "Material UI" },
      { name: "Figma" },
    ],
  },
  {
    name: "Backend",
    tools: [
      { name: "Node.js" },
      { name: "NestJS" },
      { name: "REST APIs", match: ["REST"] },
      { name: "Express.js" },
      { name: "Python" },
      { name: "FastAPI" },
    ],
  },
  {
    name: "Data",
    tools: [{ name: "PostgreSQL" }, { name: "MySQL" }, { name: "Prisma" }],
  },
  {
    name: "Security and infrastructure",
    tools: [{ name: "Keycloak" }, { name: "Docker" }, { name: "AWS" }, { name: "CI/CD" }],
  },
  {
    name: "Commerce",
    tools: [{ name: "Shopify" }, { name: "Jest" }, { name: "Postman" }, { name: "Git" }, { name: "GitHub" }],
  },
];
