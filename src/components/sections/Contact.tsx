import { CodeHeadline } from "@/components/contact/CodeHeadline";
import { ProjectPlanner } from "@/components/contact/ProjectPlanner";
import { Footer } from "@/components/layout/Footer";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { LocalTime } from "@/components/ui/LocalTime";
import { site } from "@/data/site";

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <p className="depth eyebrow">
          <span aria-hidden="true" />
          Contact · let’s talk
        </p>
        <CodeHeadline />
        <div className="ct-grid">
          <div className="ct-left">
            <p className="ct-status">
              <i aria-hidden="true" />
              Open to senior full-stack and backend roles · Kigali or remote
            </p>
            <p className="ct-p">
              I’m also happy to relocate for the right opportunity. Email is the quickest way to reach me, and I reply
              within a day.
            </p>
            <div className="ct-mail">
              <a className="email-link" href={`mailto:${site.email}`} data-magnetic>
                {site.email}
              </a>
              <CopyEmailButton email={site.email} className="ct-copy" />
            </div>
            <div className="ct-meta">
              <span>
                Kigali · <LocalTime timeZone={site.timeZone} />
              </span>
              <a href={site.links.linkedin.href} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={site.links.github.href} target="_blank" rel="noopener noreferrer">
                GitHub ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <ProjectPlanner email={site.email} />
        </div>
        <Footer />
      </div>
    </section>
  );
}
