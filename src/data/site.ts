export const site = {
  name: "Arsene Karema",
  shortName: "A. Karema",
  role: "Senior Full Stack Engineer",
  location: "Kigali, Rwanda",
  timeZone: "Africa/Kigali",
  email: "karemarsy@gmail.com",
  title: "Arsene Karema — Senior Full Stack Engineer, Kigali",
  description:
    "Senior full-stack engineer in Kigali, Rwanda, building fintech and enterprise systems, from APIs and databases to the interface, for clients in Africa and Europe.",
  links: {
    linkedin: { label: "karema-arsene", href: "https://www.linkedin.com/in/karema-arsene/" },
    github: { label: "karemarsy", href: "https://github.com/karemarsy" },
  },
} as const;

export const navItems = [
  { id: "work", label: "Work" },
  { id: "career", label: "Career" },
  { id: "about", label: "About" },
] as const;

/** Sections the navbar watches for its active-link indicator. */
export const trackedSections = ["work", "career", "about", "build", "contact"] as const;
