// Canonical facts about the deployment. Everything SEO-shaped reads from here
// so a domain change is one edit.
//
// NEXT_PUBLIC_SITE_URL should be set per environment (Vercel gives you
// VERCEL_URL for previews). The localhost fallback keeps dev honest: absolute
// OG/canonical URLs still resolve while you work.
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const fromVercel = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;

export const site = {
  url: fromEnv ?? fromVercel ?? "http://localhost:3900",
  name: "KAR",
  legalName: "KAR — «Kar is Soft»",
  title: "KAR — architecture & interiors, Yerevan",
  tagline: "Architecture & interiors · Yerevan",
  description:
    "«Kar is Soft» — an architecture and interior studio in Yerevan building slow houses from Armenian tuff, timber and light.",
  locale: "en_US",
  lang: "en",
  city: "Yerevan",
  country: "AM",
  themeColor: "#faf7f1",
  // set this when the studio has a real profile; an empty list renders nothing
  // rather than shipping a link that goes nowhere
  sameAs: [] as string[],
};

export const abs = (path = "/") => new URL(path, site.url).toString();
