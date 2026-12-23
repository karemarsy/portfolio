import type { CaseStudy } from "./projects";

/**
 * The four case studies. Every fact here comes from the project's own code and docs, or from Arsene.
 * Set `draft` to true while a story is being revised: the page then says so.
 */
export const caseStudies = {
  adfinance: {
    facts: [
      { label: "Work", value: "Professional, current role" },
      { label: "Role", value: "Senior Software Engineer" },
      { label: "Period", value: "May 2026 → now" },
      { label: "Platform", value: "Web apps and APIs" },
    ],
    overview:
      "ADFinance builds core banking, digital channels and regulatory reporting for financial institutions in East and West Africa. I work across the stack on its systems for financial and public-sector clients, with a focus on security-sensitive features.",
    problem:
      "Financial institutions and public-sector clients ran key processes by hand, and their systems hold sensitive financial and personal data that regulators expect to be protected and reportable.",
    owned: [
      "Full-stack features from the interface to the database, in React, Next.js, NestJS, Prisma and PostgreSQL",
      "Secure REST APIs and third-party integrations, with sign-in and role-based access in Keycloak",
      "Security-sensitive features: encryption, access control and data protection",
      "Tests, CI/CD pipelines and Docker deployments to AWS",
      "Code reviews, and architecture and design reviews with the team",
    ],
    architecture: [
      "People work in a web interface built with React and Next.js.",
      "Every action goes through typed REST APIs in NestJS, where the business rules live.",
      "Data is stored in PostgreSQL, through Prisma.",
      "Keycloak decides who is signed in and what each role may do, for every service.",
      "Each change ships as a Docker container to AWS through a CI/CD pipeline.",
    ],
    stack: [
      { name: "NestJS", why: "A structured, typed home for business rules that many clients depend on." },
      { name: "PostgreSQL and Prisma", why: "Relational data with typed queries and versioned schema changes." },
      { name: "Keycloak", why: "One place to manage sign-in and roles, instead of rebuilding it in each service." },
      { name: "Docker, AWS and CI/CD", why: "The same container is tested and deployed, with no manual steps." },
    ],
    challenges: [
      {
        title: "Protecting data you still need to search",
        detail:
          "Encrypted fields can't be searched directly, so lookups need a separate hashed index built alongside them.",
      },
      {
        title: "Data that regulators read",
        detail: "Sensitive records have to stay protected and still be reportable, so both shape the data model from the start.",
      },
    ],
    decisions: [
      {
        title: "Access control in Keycloak, not in each service",
        tradeoff:
          "One place to manage roles and sign-in for every client, at the cost of running and upgrading Keycloak itself.",
      },
      {
        title: "Encrypt sensitive fields in the application",
        tradeoff:
          "Data stays protected even in database copies and backups, but searching those fields needs a separate hashed index.",
      },
    ],
    results: [
      "Field encryption with a searchable hashed index, and role-based access in Keycloak, delivered for financial and public-sector clients.",
    ],
    lessons: [
      "Security belongs in the first design. Encryption and roles change the data model, so adding them later costs far more.",
      "Central identity removes a whole class of access bugs, but it becomes infrastructure the team has to run.",
    ],
    confidential:
      "Client names, internal systems and code are confidential. This page covers my role, the public stack and the decisions I can share.",
    draft: false,
  },

  personalFinance: {
    facts: [
      { label: "Work", value: "Personal project" },
      { label: "Role", value: "Solo: product, design and build" },
      { label: "Platform", value: "Android 5.0 and newer" },
      { label: "Release", value: "Version 2.8.0, signed build" },
    ],
    overview:
      "An offline-first Android app that tracks a Rwandan salary in RWF across MoMo, cash and bank. It answers three everyday questions: how much can I spend today, can I afford this, and how close am I to my savings goal?",
    problem:
      "Budgeting apps ask people to hand over their financial data and to think in categories and charts. Most people only want to know what they can spend today and whether they can afford something, across money that sits in MoMo, cash and the bank.",
    owned: [
      "The product on my own: requirements, an interactive web prototype, then the Android app",
      "The ledger engine every figure comes from, first in JavaScript for the prototype, then rule for rule in Kotlin",
      "MoMo message import, with duplicate detection",
      "A rule-based coach that answers spending questions, including common Kinyarwanda words",
      "Unit tests, emulator acceptance runs and the signed release build",
    ],
    architecture: [
      "Every salary, payment, loan and transfer is saved on the phone as an entry in a ledger that is only ever added to.",
      "No balance is stored. Each screen recalculates its figures from the ledger, so totals can never drift.",
      "Corrections never rewrite history: a removed entry is marked void and logged.",
      "A payday alarm and a daily loan check run in the background, offline, and survive a restart.",
    ],
    stack: [
      { name: "Kotlin", why: "The standard language for Android." },
      {
        name: "Jetpack Compose",
        why: "One interface for every screen size, with dark mode, that still runs on Android 5.0.",
      },
      {
        name: "Room (SQLite)",
        why: "Transactions and unique keys, so a salary or a MoMo message can never be counted twice.",
      },
      { name: "WorkManager and AlarmManager", why: "Reminders that work offline and survive a reboot." },
    ],
    challenges: [
      {
        title: "Money maths that has to be right",
        detail:
          "Lending isn't spending, a repayment isn't income, and a failed or reversed MoMo payment must move nothing. Each rule has its own test.",
      },
      {
        title: "A salary that arrives late",
        detail:
          "A pay cycle runs from one confirmed salary to the next, never by date alone, so a late salary keeps the month open instead of breaking the numbers.",
      },
      {
        title: "Old phones",
        detail:
          "Libraries are pinned to the last versions that support Android 5.0, so the app runs on practically any Android phone still in use.",
      },
    ],
    decisions: [
      {
        title: "Three questions instead of a dashboard",
        tradeoff: "The app is quick to read every day, but it shows less detail than a full budgeting tool.",
      },
      {
        title: "A rule-based coach, not a cloud AI model",
        tradeoff:
          "Answers are predictable and nothing leaves the phone, but the coach only understands the phrasings it was built for.",
      },
      {
        title: "No internet permission at all",
        tradeoff:
          "Android itself guarantees the data stays on the phone, but backups have to be files the user saves and keeps.",
      },
    ],
    results: [
      "25 of 25 app tests and 10 of 10 ledger-engine tests pass.",
      "Acceptance tests ran on an emulated Android 5.0.2 phone, the oldest version it supports.",
      "The app declares no internet permission, so Android blocks every network request.",
    ],
    lessons: [
      "Build the rules before the screens. Writing the ledger as a tested prototype first made the Android version a translation, not a guess.",
      "Let the platform enforce privacy. Leaving out the internet permission is a stronger promise than any privacy policy.",
      "Refuse to guess. Rejecting a message format the app doesn't know is better than importing a wrong amount.",
    ],
    draft: false,
  },

  jukar: {
    facts: [
      { label: "Work", value: "Non-profit client" },
      { label: "Role", value: "Structure and build" },
      { label: "Platform", value: "Static website" },
    ],
    overview:
      "The website for Jukar, a family-led initiative in Rwanda that keeps orphaned children and children from struggling families in school. It tells the story behind the work and gives supporters a clear way to help.",
    problem:
      "Supporters needed to understand the story quickly and find a clear way to help, and a small family team had to keep the site accurate without a developer on call.",
    owned: [
      "From the site structure and page layout to the build",
      "The path from reading the story to helping",
      "Content rules that hide anything not yet confirmed",
      "An editing guide so the family can change text, colours and photos from the browser",
    ],
    architecture: [
      "One static page, with no database, accounts, content system or payment backend.",
      "All text, payment details and photos live in a few content files, separate from the page's components.",
      "When the site is built, anything empty or not yet confirmed is left out.",
      "A change saved on GitHub rebuilds the site about a minute later.",
    ],
    stack: [
      { name: "Next.js", why: "A fast static page that is cheap to host." },
      { name: "TypeScript (strict)", why: "Strict types across the components and the content files." },
      { name: "Tailwind CSS", why: "Consistent styling without a separate stylesheet to maintain." },
      { name: "Vitest", why: "Tests for the payment rules, the part that must never be wrong." },
    ],
    challenges: [
      {
        title: "Never show payment details that aren't confirmed",
        detail:
          "Mobile Money and card details appear only when they are marked verified and complete. Until then, visitors see a calm “being confirmed” message with a share button.",
      },
      {
        title: "Protecting the children",
        detail:
          "Gallery photos appear only when published, and that is set only for real Jukar photos with consent for any identifiable child.",
      },
      {
        title: "Honest images",
        detail: "AI-generated illustrations carry a visible label and say so in their alt text, and are never used for real events.",
      },
    ],
    decisions: [
      {
        title: "Story first, then one clear way to help",
        tradeoff: "Visitors are never lost in options, but the site does less than a full donation platform.",
      },
      {
        title: "Content files and an editing guide, not a CMS",
        tradeoff:
          "There is nothing to run or pay for, and the family edits from the browser, but changes go through files rather than a dashboard.",
      },
    ],
    results: [
      "Empty or unconfirmed details hide themselves, so the site never shows an invented figure or a wrong payment number.",
      "Tests cover the payment rules, including that unverified or incomplete details are never shown.",
    ],
    lessons: [
      "For a small non-profit, trust is the feature. Hiding what isn't confirmed matters more than filling every section.",
      "A clear editing guide can replace a CMS for a small team, as long as the content files are simple.",
    ],
    draft: false,
  },

  rockTech: {
    facts: [
      { label: "Work", value: "Octan Group client work" },
      { label: "Role", value: "Frontend developer" },
      { label: "Team", value: "Berlin and Kigali" },
      { label: "Period", value: "Aug 2021 → Jan 2022" },
    ],
    overview:
      "The new corporate website for Rock Tech Lithium, a lithium company based in Canada with offices in Germany. A Berlin growth consultancy ran the project with a distributed team, and I was one of three Octan Group developers on it.",
    problem:
      "Rock Tech Lithium was investing in marketing to grow, and a new company website was part of it. The site had to match a detailed Figma design on mobile, tablet, desktop and extra-large screens.",
    owned: [
      "Pages and components in Next.js and Tailwind CSS, built from the Figma designs",
      "Responsive layouts for all four screen sizes",
      "Work reviewed by a tech lead in Berlin and tested by a separate QA team",
    ],
    architecture: [
      "Next.js pages, with Redux for state shared across the site.",
      "Images served through Cloudinary.",
      "Written coding, QA and design guidelines, enforced by linting and commit checks.",
    ],
    stack: [
      { name: "Next.js", why: "Fast, search-friendly pages for a public company site." },
      { name: "Tailwind CSS", why: "Matching a detailed design across four screen sizes." },
      { name: "Redux", why: "State shared across pages." },
      { name: "Cloudinary", why: "Images resized and optimised for each screen." },
      { name: "ESLint, Stylelint and commit checks", why: "Every commit held to the team's agreed standards." },
    ],
    challenges: [
      {
        title: "Four screen sizes, one design",
        detail:
          "The designs covered mobile, tablet, desktop and extra-large screens, and the tablet size had no clickable prototype to check against.",
      },
      {
        title: "One codebase, several companies",
        detail:
          "Developers in Kigali, a tech lead in Berlin and QA from a partner company worked on the same code, so the agreements had to be written down and checked automatically.",
      },
    ],
    decisions: [
      {
        title: "Agree the rules in writing first",
        tradeoff:
          "Coding, QA and design guidelines took time up front, but let people from several companies review each other's work against one standard.",
      },
      {
        title: "Automated checks on every commit",
        tradeoff: "Style problems were caught before review, at the cost of a stricter workflow for every developer.",
      },
    ],
    results: ["I made the largest share of commits on the project: 87 of about 210."],
    lessons: [
      "Written standards scale better than meetings when a team spans several companies.",
      "Check every screen size early. The size without a prototype is where the surprises are.",
    ],
    draft: false,
  },
} satisfies Record<string, CaseStudy>;
