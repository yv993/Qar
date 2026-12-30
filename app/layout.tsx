import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Poppins, Playfair_Display } from "next/font/google";
import "./globals.css";
import ScriptsOn from "@/components/ScriptsOn";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollRail from "@/components/ScrollRail";
import { abs, site } from "@/lib/site";

// Geometric sans for the big staggered headlines and UI.
const sans = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

// High-contrast serif for the giant display words and italic accents.
const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

// Thin editorial serif, upright and italic, for the chapter-intro trio on the
// normal-is-boring project layout ("Chapter one / THE RIDGE / (1)"). The
// reference sets that role in PP Editorial New Ultralight, which is commercial;
// Instrument Serif is the closest open face — same high-contrast, narrow
// didone flavour at a single regular weight, which is all the reference uses.
const editorial = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

// metadataBase is what makes every relative canonical/OG url in the app
// resolve to an absolute one — without it Next warns and social cards break.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
    title: site.title,
    description: site.description,
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: `${site.name} — ${site.tagline} (concept site)` }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/opengraph-image.png"],
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

// viewport-fit=cover lets the theme bands paint edge-to-edge on notched
// phones (no paper letterbox in landscape); fixed chrome compensates with
// env(safe-area-inset-*) in globals.css.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: site.themeColor,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Adds .js before first paint so motion-only styles (intro overlay, dimmed
  // manifesto lines) never apply for no-JS visitors — content stays visible.
  // It is taken off again when one of our script files fails, or when React has
  // not started 3 s after the page loaded (this line waits for the stylesheet,
  // so a file can fail before the listener is there). ScriptsOn ends the watch.
  const jsFlag = "(function(d){function off(){d.hasAttribute('data-on')||d.classList.remove('js')}d.classList.add('js');addEventListener('error',function(e){var t=e.target;/\\/_next\\//.test((t&&t.tagName==='SCRIPT'?t.src:e.filename)||'')&&off()},true);addEventListener('load',function(){setTimeout(off,3000)})})(document.documentElement);";

  // A WebSite by a person, NOT a ProfessionalService: there is no such studio,
  // and structured data that says otherwise is a false claim to a search engine.
  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": abs("/#site"),
    name: site.name,
    description: site.description,
    url: site.url,
    creator: { "@type": "Person", name: "Vardan Sahakyan" },
  };

  return (
    // suppressHydrationWarning: the inline script adds .js before hydration on
    // purpose — it gates motion-only CSS away from no-JS visitors.
    <html lang={site.lang} className={`${sans.variable} ${serif.variable} ${editorial.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }}
        />
        {/* Speculation Rules: Chromium prerenders a link's page when the
            visitor hovers it (moderate eagerness), so the full-document
            navigation — and its view transition — starts from an already-
            rendered page. Other engines ignore this script entirely. */}
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prerender: [
                {
                  where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/api/*" } }] },
                  eagerness: "moderate",
                },
              ],
              prefetch: [
                { where: { href_matches: "/*" }, eagerness: "moderate" },
              ],
            }),
          }}
        />
      </head>
      <body>
        <a href="#main" className="k-skip">
          Skip to content
        </a>
        <ScriptsOn />
        <SmoothScroll />
        <main id="main">{children}</main>
        {/* every page gets the where-am-I rail + back-to-top */}
        <ScrollRail />
      </body>
    </html>
  );
}
