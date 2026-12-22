import type { MetadataRoute } from "next";
import { featuredProjects } from "@/lib/projects";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl.toString(), changeFrequency: "monthly", priority: 1 },
    { url: new URL("/projects", siteUrl).toString(), changeFrequency: "monthly", priority: 0.8 },
    ...featuredProjects().map((project) => ({
      url: new URL(`/projects/${project.slug}`, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
