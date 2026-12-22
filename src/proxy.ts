import { NextResponse, type NextRequest } from "next/server";
import { featuredProjects } from "@/lib/projects";

const CASE_STUDIES = new Set(featuredProjects().map((project) => `/projects/${project.slug}`));

/**
 * Only the four featured projects have a page under /projects/<slug>. With cacheComponents the page
 * streams before it can call notFound(), so the 404 is decided here, before rendering starts.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  if (CASE_STUDIES.has(path)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/404", request.url));
}

export const config = {
  matcher: "/projects/:slug",
};
