// Canonical facts about the deployment. Everything SEO-shaped reads from here
// so a domain change is one edit.
//
// NEXT_PUBLIC_SITE_URL should be set per environment. The localhost fallback
// keeps dev honest: absolute OG/canonical URLs still resolve while you work.
//
// Every candidate goes through `origin()` — it returns undefined unless the
// value actually PARSES as an http(s) URL. `??` alone is not enough: it only
// skips null/undefined, and a variable that is declared with no value arrives
// as an empty string. That took a Vercel build down with
// `TypeError: Invalid URL { input: '' }` while prerendering /_not-found,
// because `new URL("")` throws and layout.tsx feeds this straight to
// `metadataBase`. A half-typed value ("kar.studio", no scheme) threw the same
// way. Anything unusable is now ignored rather than shipped.
const origin = (value: string | undefined, scheme = "https://") => {
  const raw = value?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(/^https?:\/\//.test(raw) ? raw : scheme + raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.origin; // drops any path, query and trailing slash
  } catch {
    return undefined;
  }
};

// VERCEL_PROJECT_PRODUCTION_URL is the project's stable production domain;
// VERCEL_URL is this one deployment's hostname, which is the right answer for
// a preview and the wrong one for production. Neither carries a scheme.
const fromEnv = origin(process.env.NEXT_PUBLIC_SITE_URL);
const fromVercel =
  process.env.VERCEL_ENV === "production"
    ? origin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ?? origin(process.env.VERCEL_URL)
    : origin(process.env.VERCEL_URL);

export const site = {
  url: fromEnv ?? fromVercel ?? "http://localhost:3900",
  // Whether crawlers may index this deployment (robots.ts reads it). It cannot
  // be inferred from the URL: a preview's own https://<deployment>.vercel.app
  // passes any "is it https and not localhost" test, so every preview would
  // have opened itself to Google and competed with the real domain. On Vercel
  // only VERCEL_ENV === "production" counts; off Vercel, an explicitly
  // configured https origin does.
  indexable: process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === "production"
    : Boolean(fromEnv?.startsWith("https://")),
  name: "KAR",
  legalName: "KAR — «Kar is Soft»",
  title: "KAR — architecture studio, concept site",
  tagline: "Architecture & interiors · Yerevan",
  description:
    "«Kar is Soft» — a concept site by Vardan Sahakyan for an architecture studio in Yerevan: slow houses in Armenian tuff, timber and light. The studio and its projects are made up.",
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
