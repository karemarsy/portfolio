import { site } from "@/data/site";
import { ogCard, ogSize } from "@/lib/og-card";

export const alt = site.title;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  const [first, last] = site.name.split(" ");
  return ogCard({
    eyebrow: `${site.role} · ${site.location}`,
    title: first,
    accent: last,
    sub: "I build fintech and enterprise systems, from the database to the interface.",
  });
}
