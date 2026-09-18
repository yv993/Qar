import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { abs } from "@/lib/site";

// Every reachable page. The project pages are generated from the same array the
// routes are, so a new project appears here without a second edit.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs("/"), lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: abs("/projects"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: abs("/values"), lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    ...projects.map((p) => ({
      url: abs(`/projects/${p.slug}`),
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: abs("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
