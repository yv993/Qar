import type { MetadataRoute } from "next";
import { abs, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview/dev deployments must not be indexed — only the real domain opens
  // itself to crawlers. The verdict comes from site.indexable (VERCEL_ENV),
  // not from the shape of the URL: a preview's https://<id>.vercel.app looks
  // exactly as production-like as the real domain does.
  return {
    rules: site.indexable
      ? [{ userAgent: "*", allow: "/", disallow: ["/api/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: abs("/sitemap.xml"),
    host: site.url,
  };
}
