import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Page not found — ${site.name}`,
  robots: { index: false },
};

/** Any unknown address, in the site's own look, with the two ways back. */
export default function NotFound() {
  return (
    <main className="work projects-page">
      <div className="wrap">
        <Link className="link-arrow back-link" href="/">
          <span aria-hidden="true">←</span> Back to the home page
        </Link>
        <h1 className="display projects-title">Page not found</h1>
        <p className="cs-lede">This address doesn’t lead anywhere. The work is on the home page, and every project is listed here:</p>
        <p className="nf-more">
          <Link className="link-arrow" href="/projects">
            See all projects <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </main>
  );
}
