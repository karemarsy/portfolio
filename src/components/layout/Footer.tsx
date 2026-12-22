import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="foot">
      <span>© 2026 {site.name}</span>
      <span>Built with Next.js, GSAP and Lenis</span>
      <a className="inline-flex min-h-11 items-center" href="#top">
        Back to top ↑
      </a>
    </footer>
  );
}
