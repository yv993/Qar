import type { MetadataRoute } from "next";
import { abs, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview/dev deployments must not be indexed — only the real domain opens
  // itself to crawlers.
  const isProd = site.url.startsWith("https://") && !site.url.includes("localhost");
  return {
    rules: isProd
      ? [{ userAgent: "*", allow: "/", disallow: ["/api/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: abs("/sitemap.xml"),
    host: site.url,
  };
}
