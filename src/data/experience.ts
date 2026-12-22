export type Role = {
  id: string;
  years: string;
  company: string;
  title: string;
  summary: string;
  bullets: string[];
  defaultOpen?: boolean;
};

export const experienceIntro =
  "Nine years co-founding Octan Group and leading its frontend team, a year of freelance full-stack work, and now fintech and enterprise systems at ADFinance.";

export const roles: Role[] = [
  {
    id: "adfinance",
    years: "May 2026 to now",
    company: "ADFinance Rwanda",
    title: "Senior Software Engineer, Kigali",
    summary:
      "I build fintech and enterprise systems end to end for financial institutions and public-sector clients, reducing manual processing time by 40–60%.",
    bullets: [
      "Build and maintain full-stack applications with React, Next.js, NestJS, Prisma and PostgreSQL",
      "Design secure REST APIs and third-party integrations, with authentication and role-based access control in Keycloak",
      "Deliver security-sensitive features such as encryption, access control and data protection for business-critical systems",
      "Take part in architecture and design reviews, and evaluate new technologies before the team adopts them",
      "Write unit and integration tests, maintain CI/CD pipelines and ship Docker containers to AWS",
      "Review code and work closely with product managers, designers and QA throughout the development cycle",
    ],
    defaultOpen: true,
  },
  {
    id: "independent",
    years: "Apr 2025 to Apr 2026",
    company: "Independent",
    title: "Freelance Full-Stack Developer",
    summary:
      "I built websites and web applications for clients and for my own products with React, Next.js, Node.js and Tailwind CSS, and deepened my backend skills with NestJS, PostgreSQL, Docker and authentication.",
    bullets: [
      "Jukar, a website for a non-profit in Rwanda that helps children stay in school",
      "Personal Finance Assistant, a private budgeting app",
      "Glowell, an online shop for supplements and skincare",
    ],
  },
  {
    id: "octan",
    years: "Apr 2016 to Mar 2025",
    company: "Octan Group",
    title: "Co-Founder and Head of Frontend, Kigali",
    summary:
      "I co-founded the company and led its frontend team for nine years, working directly with international clients to turn business requirements into technical plans and delivery schedules.",
    bullets: [
      "Delivered more than 20 web applications and e-commerce sites for clients in Europe and Africa, including Rock Tech Lithium, Dacade, KLH Massschuhe and Ried Berlin",
      "Set frontend standards, ran code reviews and mentored junior developers",
      "Took part in company strategy and planning",
      "Stack: React, Next.js, Vue.js, TypeScript, Shopify and Tailwind CSS",
    ],
  },
  {
    id: "auca",
    years: "Graduated 2019",
    company: "AUCA",
    title: "BSc in Information Technology, Networks and Communication Systems",
    summary:
      "Adventist University of Central Africa, Kigali. I studied while co-founding and building Octan Group.",
    bullets: ["BSc in Information Technology", "Major in Networks and Communication Systems"],
  },
];
