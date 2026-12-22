export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** Colour of the project's card in the deck. */
export type ProjectTone = "basalt" | "hill" | "accent" | "slate" | "mist";

/** A floating label on a featured card: optional lead text, a bold part, optional tail. */
export type CardChip = { label?: string; strong: string; after?: string };

/** What a featured project shows on the home page. */
export type FeatureCard = {
  eyebrow: string;
  role: string;
  outcome: string;
  summary: string;
  stack: string[];
  chips: [CardChip, CardChip];
};

/** The story on a featured project's own page. `draft` stays true until Arsene has checked it. */
export type CaseStudy = {
  problem: string;
  owned: string[];
  decisions: { title: string; tradeoff: string }[];
  outcome: string;
  draft: boolean;
};

export type Project = {
  slug: string;
  title: string;
  kind: string;
  badge: string;
  description: string;
  tags: string[];
  tone: ProjectTone;
  image?: ProjectImage;
  /** Second screenshot that cross-fades in on hover. */
  hoverImage?: ProjectImage;
  /** More screenshots, shown on the project's page. */
  gallery?: ProjectImage[];
  link?: { href: string; label: string };
  /** Position among the four featured projects, 1 to 4. */
  featured?: 1 | 2 | 3 | 4;
  card?: FeatureCard;
  caseStudy?: CaseStudy;
};

export type WorkGroup = {
  title: string;
  period: string;
  projects: Project[];
};

export const workIntro =
  "Fifteen projects from ten years: the banking platform I work on today, products I built on my own, client work from my years leading frontend at Octan Group, and sites from my Upwork portfolio.";

export const workGroups: WorkGroup[] = [
  {
    title: "At ADFinance",
    period: "2026 to now",
    projects: [
      {
        slug: "adfinance",
        featured: 1,
        card: {
          eyebrow: "Fintech · Core banking · Current role",
          role: "Senior engineer",
          outcome: "Systems that cut manual processing time by 40–60% for financial and public-sector clients.",
          summary:
            "Core banking, digital channels and regulator-ready reporting across East and West Africa. I build it end to end, including encryption, access control and data protection.",
          stack: ["NestJS", "Next.js", "PostgreSQL", "Keycloak", "AWS"],
          chips: [
            { label: "Role", strong: "Senior engineer" },
            { strong: "40–60%", after: "less manual work" },
          ],
        },
        caseStudy: {
          problem:
            "Financial institutions and public-sector clients ran key processes by hand, and their systems hold sensitive financial and personal data that regulators expect to be protected and reportable.",
          owned: [
            "Full-stack features from the interface to the database, in React, Next.js, NestJS, Prisma and PostgreSQL",
            "Secure REST APIs and third-party integrations, with sign-in and role-based access in Keycloak",
            "Security-sensitive features: encryption, access control and data protection",
            "Tests, CI/CD pipelines and Docker deployments to AWS",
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
          outcome: "Manual processing time for clients went down by 40–60%.",
          draft: true,
        },
        title: "ADFinance",
        kind: "Fintech, core banking",
        badge: "Current role",
        description:
          "Core banking, digital channels and regulator-ready reporting for financial institutions across East and West Africa. I build its systems end to end for financial and public-sector clients, including security-sensitive features such as encryption, access control and data protection.",
        tags: ["React", "Next.js", "NestJS", "Prisma", "PostgreSQL", "Keycloak", "Docker", "AWS"],
        tone: "basalt",
        image: {
          src: "/images/work/adfinance.png",
          alt: "ADFinance homepage: core banking for Africa’s growth, built around the ADBanking Quantum core ledger",
          width: 1400,
          height: 906,
        },
        link: { href: "https://www.adfinance.co", label: "Visit adfinance.co" },
      },
    ],
  },
  {
    title: "Independent work",
    period: "2025 to 2026",
    projects: [
      {
        slug: "personal-finance-assistant",
        featured: 2,
        card: {
          eyebrow: "Personal finance · Own product",
          role: "Solo, end to end",
          outcome: "A money coach that understands everyday Kinyarwanda, and never sends your data off the phone.",
          summary: "Built around three questions: how much can I spend today, can I afford this, and how close am I to my goal?",
          stack: ["React", "Next.js", "Tailwind CSS"],
          chips: [
            { label: "Role", strong: "Solo, end to end" },
            { label: "Data", strong: "stays on the phone" },
          ],
        },
        caseStudy: {
          problem:
            "Budgeting apps ask people to hand over their financial data and to think in categories and charts. Most people only want to know what they can spend today and whether they can afford something.",
          owned: [
            "The product idea, the design and the build, on my own",
            "A rule-based coach that answers questions about spending, including in everyday Kinyarwanda",
            "Storage that keeps every figure on the phone",
          ],
          decisions: [
            {
              title: "Three questions instead of a dashboard",
              tradeoff: "The app is quick to read every day, but it shows less detail than a full budgeting tool.",
            },
            {
              title: "A rule-based coach, not a cloud AI model",
              tradeoff: "Answers are predictable and nothing leaves the phone, but the coach only understands the phrasings it was built for.",
            },
          ],
          outcome: "A private money app that answers the three questions people actually ask, with their data kept on their own phone.",
          draft: true,
        },
        title: "Personal Finance Assistant",
        kind: "Personal finance, mobile",
        badge: "Personal project",
        description:
          "A private money app built around three questions: how much can I spend today, can I afford this, and how close am I to my goal? A rule-based coach answers questions about your spending and understands everyday Kinyarwanda. Your data never leaves the phone.",
        tags: ["React", "Next.js", "Tailwind CSS"],
        tone: "hill",
        image: {
          src: "/images/work/personal-finance-assistant.webp",
          alt: "Three screens of the app: Can I afford it, today’s spending budget, and savings goals",
          width: 1400,
          height: 1050,
        },
        hoverImage: {
          src: "/images/work/personal-finance-assistant-alt.webp",
          alt: "",
          width: 1400,
          height: 1050,
        },
      },
      {
        slug: "jukar",
        featured: 3,
        card: {
          eyebrow: "Non-profit · Rwanda",
          role: "Family non-profit",
          outcome: "Gives supporters of a family-led initiative a clear way to help keep children in school.",
          summary: "The story behind the work, told simply, with a direct path from reading to helping.",
          stack: ["React", "Next.js", "Tailwind CSS"],
          chips: [
            { label: "Client", strong: "Family non-profit" },
            { strong: "Read → help", after: "in one path" },
          ],
        },
        caseStudy: {
          problem:
            "Jukar, a family-led initiative in Rwanda, keeps orphaned children and children from struggling families in school. Supporters needed to understand the story quickly and find a clear way to help.",
          owned: ["The website from structure and copy layout to the build", "The path from reading the story to helping"],
          decisions: [
            {
              title: "Story first, then one clear way to help",
              tradeoff: "Visitors are never lost in options, but the site does less than a full donation platform.",
            },
            {
              title: "A static Next.js site",
              tradeoff: "Fast, cheap to host and easy for a small team to keep running, with no content system to manage.",
            },
          ],
          outcome: "Supporters get the story and a direct way to help in one short path.",
          draft: true,
        },
        title: "Jukar",
        kind: "Non-profit",
        badge: "Built for an NGO",
        description:
          "The website for Jukar, a family-led initiative in Rwanda that keeps orphaned children and children from struggling families in school. It tells the story behind the work and gives supporters a clear way to help.",
        tags: ["React", "Next.js", "Tailwind CSS"],
        tone: "accent",
        image: {
          src: "/images/work/jukar.webp",
          alt: "Homepage of the Jukar NGO website",
          width: 1400,
          height: 838,
        },
      },
      {
        slug: "glowell",
        title: "Glowell",
        kind: "E-commerce",
        badge: "Personal project",
        description:
          "An online shop for supplements and skincare, priced in Rwandan francs. Shoppers browse by category, open a product for its full details, and fill their bag as they go.",
        tags: ["React", "Next.js", "Tailwind CSS"],
        tone: "slate",
        image: {
          src: "/images/work/glowell.webp",
          alt: "Glowell shop homepage showing a collagen and vitamin C product",
          width: 1400,
          height: 796,
        },
      },
    ],
  },
  {
    title: "Client work at Octan Group",
    period: "2016 to 2025",
    projects: [
      {
        slug: "dacade",
        title: "Dacade",
        kind: "Education",
        badge: "Client work",
        description:
          "A peer-to-peer learning platform where developers build decentralised apps, solve challenges and get feedback from other learners. I was one of its frontend developers, building features in Next.js and Vue.js. Dacade is now a read-only archive.",
        tags: ["Next.js", "Vue.js", "React"],
        tone: "mist",
        image: {
          src: "/images/work/dacade.webp",
          alt: "Homepage of the Dacade learning platform",
          width: 1400,
          height: 782,
        },
        gallery: [
          { src: "/images/work/dacade/01.webp", alt: "Dacade website, screen 1 of 10", width: 1600, height: 905 },
          { src: "/images/work/dacade/02.webp", alt: "Dacade website, screen 2 of 10", width: 1600, height: 907 },
          { src: "/images/work/dacade/03.webp", alt: "Dacade website, screen 3 of 10", width: 1600, height: 893 },
          { src: "/images/work/dacade/04.webp", alt: "Dacade website, screen 4 of 10", width: 1600, height: 862 },
          { src: "/images/work/dacade/05.webp", alt: "Dacade website, screen 5 of 10", width: 1600, height: 994 },
          { src: "/images/work/dacade/06.webp", alt: "Dacade website, screen 6 of 10", width: 1600, height: 482 },
          { src: "/images/work/dacade/07.webp", alt: "Dacade website, screen 7 of 10", width: 1600, height: 899 },
          { src: "/images/work/dacade/08.webp", alt: "Dacade website, screen 8 of 10", width: 1600, height: 913 },
          { src: "/images/work/dacade/09.webp", alt: "Dacade website, screen 9 of 10", width: 1600, height: 891 },
          { src: "/images/work/dacade/10.webp", alt: "Dacade website, screen 10 of 10", width: 1600, height: 886 },
        ],
        link: { href: "https://dacade.org/", label: "Visit dacade.org" },
      },
      {
        slug: "rock-tech-lithium",
        featured: 4,
        card: {
          eyebrow: "Corporate web · Octan Group client",
          role: "Frontend lead",
          outcome: "Reworked the frontend architecture to cut page load times for a German-Canadian lithium producer.",
          summary: "Next.js and Tailwind CSS, rebuilt for speed and responsiveness without changing the brand.",
          stack: ["Next.js", "Tailwind CSS", "Performance"],
          chips: [
            { label: "Role", strong: "Frontend lead" },
            { strong: "Faster", after: "page loads" },
          ],
        },
        caseStudy: {
          problem:
            "Rock Tech Lithium, a German-Canadian lithium hydroxide producer, had a corporate site that loaded slowly and felt heavy on phones.",
          owned: ["The frontend architecture rework in Next.js and Tailwind CSS", "Responsive layouts across the site"],
          decisions: [
            {
              title: "Rework the architecture, keep the brand",
              tradeoff: "Visitors see the same company and design, faster, but the speed gains had to come from structure rather than a redesign.",
            },
            {
              title: "Tailwind CSS for styling",
              tradeoff: "Smaller, consistent styles across pages, at the cost of rewriting the existing stylesheets.",
            },
          ],
          outcome: "Page load times went down and the site became more responsive.",
          draft: true,
        },
        title: "Rock Tech Lithium",
        kind: "Corporate web",
        badge: "Client work",
        description:
          "The corporate website for Rock Tech Lithium, a German-Canadian lithium hydroxide producer. I reworked its frontend architecture in Next.js and Tailwind CSS to cut page load times and make the site more responsive.",
        tags: ["Next.js", "Tailwind CSS", "Frontend performance"],
        tone: "basalt",
        image: {
          src: "/images/work/rock-tech-lithium.webp",
          alt: "Homepage of the Rock Tech Lithium website",
          width: 1400,
          height: 794,
        },
        gallery: [
          { src: "/images/work/rock-tech-lithium/01.webp", alt: "Rock Tech Lithium website, screen 1 of 8", width: 1600, height: 902 },
          { src: "/images/work/rock-tech-lithium/02.webp", alt: "Rock Tech Lithium website, screen 2 of 8", width: 1600, height: 900 },
          { src: "/images/work/rock-tech-lithium/03.webp", alt: "Rock Tech Lithium website, screen 3 of 8", width: 1600, height: 906 },
          { src: "/images/work/rock-tech-lithium/04.webp", alt: "Rock Tech Lithium website, screen 4 of 8", width: 1600, height: 913 },
          { src: "/images/work/rock-tech-lithium/05.webp", alt: "Rock Tech Lithium website, screen 5 of 8", width: 1600, height: 904 },
          { src: "/images/work/rock-tech-lithium/06.webp", alt: "Rock Tech Lithium website, screen 6 of 8", width: 1600, height: 903 },
          { src: "/images/work/rock-tech-lithium/07.webp", alt: "Rock Tech Lithium website, screen 7 of 8", width: 1600, height: 904 },
          { src: "/images/work/rock-tech-lithium/08.webp", alt: "Rock Tech Lithium website, screen 8 of 8", width: 1600, height: 905 },
        ],
        link: { href: "https://www.rocktechlithium.com/de", label: "Visit rocktechlithium.com" },
      },
      {
        slug: "folkdays",
        title: "Folkdays",
        kind: "E-commerce",
        badge: "Client work",
        description:
          "The Shopify store for Folkdays, a fair trade design brand. I built and maintained it, including custom integrations and performance work. Folkdays now sells through White Label Project’s store.",
        tags: ["Shopify", "Custom integrations"],
        tone: "accent",
        image: {
          src: "/images/work/folkdays.webp",
          alt: "Homepage of the Folkdays website",
          width: 1400,
          height: 818,
        },
        gallery: [
          { src: "/images/work/folkdays/01.webp", alt: "Folkdays website, screen 1 of 8", width: 1600, height: 904 },
          { src: "/images/work/folkdays/02.webp", alt: "Folkdays website, screen 2 of 8", width: 1600, height: 902 },
          { src: "/images/work/folkdays/03.webp", alt: "Folkdays website, screen 3 of 8", width: 1600, height: 909 },
          { src: "/images/work/folkdays/04.webp", alt: "Folkdays website, screen 4 of 8", width: 1600, height: 884 },
          { src: "/images/work/folkdays/05.webp", alt: "Folkdays website, screen 5 of 8", width: 1600, height: 901 },
          { src: "/images/work/folkdays/06.webp", alt: "Folkdays website, screen 6 of 8", width: 1600, height: 896 },
          { src: "/images/work/folkdays/07.webp", alt: "Folkdays website, screen 7 of 8", width: 1600, height: 892 },
          { src: "/images/work/folkdays/08.webp", alt: "Folkdays website, screen 8 of 8", width: 1600, height: 893 },
        ],
        link: { href: "https://folkdays.com/", label: "Visit folkdays.com" },
      },
    ],
  },
  {
    title: "Upwork portfolio",
    period: "Published February 2024",
    projects: [
      {
        slug: "nature-meet",
        title: "Nature Meet",
        kind: "Outdoor trips",
        badge: "Web project",
        description:
          "A platform for weekend outdoor trips around Berlin. People browse trips by destination and topic and join small groups led by trusted local guides, and guides can sign up to run trips of their own. Built with Next.js and Tailwind CSS.",
        tags: ["Next.js", "JavaScript", "HTML", "Tailwind CSS"],
        tone: "basalt",
        image: { src: "/images/work/nature-meet/01.webp", alt: "Nature Meet homepage: hikers on a forest trail under the headline Nature is waiting for you", width: 1600, height: 901 },
        gallery: [
          { src: "/images/work/nature-meet/01.webp", alt: "Nature Meet website, screen 1 of 8", width: 1600, height: 901 },
          { src: "/images/work/nature-meet/02.webp", alt: "Nature Meet website, screen 2 of 8", width: 1600, height: 902 },
          { src: "/images/work/nature-meet/03.webp", alt: "Nature Meet website, screen 3 of 8", width: 1600, height: 899 },
          { src: "/images/work/nature-meet/04.webp", alt: "Nature Meet website, screen 4 of 8", width: 1600, height: 898 },
          { src: "/images/work/nature-meet/05.webp", alt: "Nature Meet website, screen 5 of 8", width: 1600, height: 902 },
          { src: "/images/work/nature-meet/06.webp", alt: "Nature Meet website, screen 6 of 8", width: 1600, height: 889 },
          { src: "/images/work/nature-meet/07.webp", alt: "Nature Meet website, screen 7 of 8", width: 1600, height: 811 },
          { src: "/images/work/nature-meet/08.webp", alt: "Nature Meet website, screen 8 of 8", width: 1600, height: 896 },
        ],
      },
      {
        slug: "starting-a-revolution",
        title: "Starting a Revolution",
        kind: "Editorial",
        badge: "Web project",
        description:
          "An editorial site, in German, on what women entrepreneurs can teach us about the future of work. It is built around eleven principles for running a company differently, with stories and interviews behind each one.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/starting-a-revolution/01.webp", alt: "Starting a Revolution homepage with its blue title lettering and a red and blue handshake illustration", width: 1600, height: 891 },
        gallery: [
          { src: "/images/work/starting-a-revolution/01.webp", alt: "Starting a Revolution website, screen 1 of 7", width: 1600, height: 891 },
          { src: "/images/work/starting-a-revolution/02.webp", alt: "Starting a Revolution website, screen 2 of 7", width: 1600, height: 897 },
          { src: "/images/work/starting-a-revolution/03.webp", alt: "Starting a Revolution website, screen 3 of 7", width: 1600, height: 855 },
          { src: "/images/work/starting-a-revolution/04.webp", alt: "Starting a Revolution website, screen 4 of 7", width: 1600, height: 894 },
          { src: "/images/work/starting-a-revolution/05.webp", alt: "Starting a Revolution website, screen 5 of 7", width: 1600, height: 896 },
          { src: "/images/work/starting-a-revolution/06.webp", alt: "Starting a Revolution website, screen 6 of 7", width: 1600, height: 877 },
          { src: "/images/work/starting-a-revolution/07.webp", alt: "Starting a Revolution website, screen 7 of 7", width: 1600, height: 904 },
        ],
        link: { href: "https://starting-a-revolution.com/", label: "Visit starting-a-revolution.com" },
      },
      {
        slug: "neueux",
        title: "Neueux",
        kind: "Design library",
        badge: "Web project",
        description:
          "A library of real screens from web3 products, such as the Gnosis Safe wallet, that designers can filter by category, with articles on the design problems the decentralised industry keeps running into.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/neueux/01.webp", alt: "Neueux screen gallery showing Gnosis Safe wallet screens", width: 1600, height: 903 },
        gallery: [
          { src: "/images/work/neueux/01.webp", alt: "Neueux website, screen 1 of 8", width: 1600, height: 903 },
          { src: "/images/work/neueux/02.webp", alt: "Neueux website, screen 2 of 8", width: 1600, height: 892 },
          { src: "/images/work/neueux/03.webp", alt: "Neueux website, screen 3 of 8", width: 1600, height: 888 },
          { src: "/images/work/neueux/04.webp", alt: "Neueux website, screen 4 of 8", width: 1600, height: 893 },
          { src: "/images/work/neueux/05.webp", alt: "Neueux website, screen 5 of 8", width: 1600, height: 899 },
          { src: "/images/work/neueux/06.webp", alt: "Neueux website, screen 6 of 8", width: 1600, height: 912 },
          { src: "/images/work/neueux/07.webp", alt: "Neueux website, screen 7 of 8", width: 1600, height: 896 },
          { src: "/images/work/neueux/08.webp", alt: "Neueux website, screen 8 of 8", width: 1600, height: 909 },
        ],
        link: { href: "https://neueux.com/apps", label: "Visit neueux.com" },
      },
      {
        slug: "klh-massschuhe",
        title: "KLH Massschuhe",
        kind: "E-commerce",
        badge: "Web project",
        description:
          "The website and online shop for KLH Massschuhe, a Berlin workshop that makes shoes by hand, to measure. Large photography of the craft leads into the collection and the shop.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/klh-massschuhe/01.webp", alt: "KLH Massschuhe homepage: hands stitching a leather shoe under the KLH logo", width: 1600, height: 900 },
        gallery: [
          { src: "/images/work/klh-massschuhe/01.webp", alt: "KLH Massschuhe website, screen 1 of 7", width: 1600, height: 900 },
          { src: "/images/work/klh-massschuhe/02.webp", alt: "KLH Massschuhe website, screen 2 of 7", width: 1600, height: 882 },
          { src: "/images/work/klh-massschuhe/03.webp", alt: "KLH Massschuhe website, screen 3 of 7", width: 1600, height: 901 },
          { src: "/images/work/klh-massschuhe/04.webp", alt: "KLH Massschuhe website, screen 4 of 7", width: 1600, height: 900 },
          { src: "/images/work/klh-massschuhe/05.webp", alt: "KLH Massschuhe website, screen 5 of 7", width: 1600, height: 895 },
          { src: "/images/work/klh-massschuhe/06.webp", alt: "KLH Massschuhe website, screen 6 of 7", width: 1600, height: 902 },
          { src: "/images/work/klh-massschuhe/07.webp", alt: "KLH Massschuhe website, screen 7 of 7", width: 1600, height: 906 },
        ],
        link: { href: "https://klh-massschuhe.com/", label: "Visit klh-massschuhe.com" },
      },
      {
        slug: "ried-berlin",
        title: "Ried Berlin",
        kind: "Corporate web",
        badge: "Web project",
        description:
          "The website for Ried, a Berlin growth consultancy that partners with founders to turn ideas into businesses. A bold, simple site that sets out who they are, their services and the clients they work with.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/ried-berlin/01.webp", alt: "Ried Berlin homepage: We are Ried, a Berlin based growth consultancy, on a blue background", width: 1600, height: 895 },
        gallery: [
          { src: "/images/work/ried-berlin/01.webp", alt: "Ried Berlin website, screen 1 of 6", width: 1600, height: 895 },
          { src: "/images/work/ried-berlin/02.webp", alt: "Ried Berlin website, screen 2 of 6", width: 1600, height: 900 },
          { src: "/images/work/ried-berlin/03.webp", alt: "Ried Berlin website, screen 3 of 6", width: 1600, height: 902 },
          { src: "/images/work/ried-berlin/04.webp", alt: "Ried Berlin website, screen 4 of 6", width: 1600, height: 879 },
          { src: "/images/work/ried-berlin/05.webp", alt: "Ried Berlin website, screen 5 of 6", width: 1600, height: 902 },
          { src: "/images/work/ried-berlin/06.webp", alt: "Ried Berlin website, screen 6 of 6", width: 1600, height: 909 },
        ],
        link: { href: "https://www.ried-berlin.com/", label: "Visit ried-berlin.com" },
      },
      {
        slug: "gromatzki",
        title: "Gromatzki",
        kind: "Photography portfolio",
        badge: "Web project",
        description:
          "The portfolio site of Tobias Gromatzki, a photographer in Germany. His commissioned and personal work fills a full-bleed grid that lets the pictures do the talking.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/gromatzki/01.webp", alt: "Tobias Gromatzki photography site with a grid of portrait and car photos", width: 1600, height: 899 },
        gallery: [
          { src: "/images/work/gromatzki/01.webp", alt: "Gromatzki website, screen 1 of 2", width: 1600, height: 899 },
          { src: "/images/work/gromatzki/02.webp", alt: "Gromatzki website, screen 2 of 2", width: 1600, height: 900 },
        ],
        link: { href: "https://gromatzki.com/", label: "Visit gromatzki.com" },
      },
      {
        slug: "schutzkodex",
        title: "Schutzkodex",
        kind: "News and media",
        badge: "Web project",
        description:
          "The website for the Schutzkodex, a code that German media houses sign to protect their journalists, put into practice by outlets including Der Spiegel, Die Zeit and dpa. It explains the code, who it helps and how newsrooms can join.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/schutzkodex/01.webp", alt: "Schutzkodex homepage: a code for media houses to protect journalists", width: 1600, height: 897 },
        gallery: [
          { src: "/images/work/schutzkodex/01.webp", alt: "Schutzkodex website, screen 1 of 7", width: 1600, height: 897 },
          { src: "/images/work/schutzkodex/02.webp", alt: "Schutzkodex website, screen 2 of 7", width: 1600, height: 910 },
          { src: "/images/work/schutzkodex/03.webp", alt: "Schutzkodex website, screen 3 of 7", width: 1600, height: 1025 },
          { src: "/images/work/schutzkodex/04.webp", alt: "Schutzkodex website, screen 4 of 7", width: 1600, height: 899 },
          { src: "/images/work/schutzkodex/05.webp", alt: "Schutzkodex website, screen 5 of 7", width: 1600, height: 903 },
          { src: "/images/work/schutzkodex/06.webp", alt: "Schutzkodex website, screen 6 of 7", width: 1600, height: 897 },
          { src: "/images/work/schutzkodex/07.webp", alt: "Schutzkodex website, screen 7 of 7", width: 1600, height: 895 },
        ],
        link: { href: "https://schutzkodex.de/", label: "Visit schutzkodex.de" },
      },
      {
        slug: "betahills",
        title: "Betahills",
        kind: "Software testing",
        badge: "Web project",
        description:
          "The website for Betahills, a software testing company founded in Berlin that works with a team of women testers in Rwanda. It covers their manual and automated testing for web, mobile and desktop apps, their process, case studies and the impact of their work.",
        tags: [],
        tone: "basalt",
        image: { src: "/images/work/betahills/01.webp", alt: "Betahills homepage: We do software testing for flawless products, with a purpose", width: 1600, height: 902 },
        gallery: [
          { src: "/images/work/betahills/01.webp", alt: "Betahills website, screen 1 of 7", width: 1600, height: 902 },
          { src: "/images/work/betahills/02.webp", alt: "Betahills website, screen 2 of 7", width: 1600, height: 899 },
          { src: "/images/work/betahills/03.webp", alt: "Betahills website, screen 3 of 7", width: 1600, height: 1000 },
          { src: "/images/work/betahills/04.webp", alt: "Betahills website, screen 4 of 7", width: 1600, height: 901 },
          { src: "/images/work/betahills/05.webp", alt: "Betahills website, screen 5 of 7", width: 1600, height: 897 },
          { src: "/images/work/betahills/06.webp", alt: "Betahills website, screen 6 of 7", width: 1600, height: 902 },
          { src: "/images/work/betahills/07.webp", alt: "Betahills website, screen 7 of 7", width: 1600, height: 897 },
        ],
        link: { href: "https://betahills.com/", label: "Visit betahills.com" },
      },
    ],
  },
];
