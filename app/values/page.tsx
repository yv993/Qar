import type { Metadata } from "next";
import Chrome from "@/components/Chrome";
import ValuesView from "@/components/ValuesView";

export const metadata: Metadata = {
  title: "Values",
  description:
    "Stone, light and silence: the ideas behind KAR, a concept site for an architecture studio in Yerevan.",
  alternates: { canonical: "/values" },
  openGraph: {
    type: "website",
    url: "/values",
    title: "Values — KAR",
    description: "Stone, light and silence. A concept site by Vardan Sahakyan.",
    // without its own picture a shared link to this page would have none
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "KAR (concept site)" }],
  },
};

export default function ValuesRoute() {
  return (
    <>
      {/* as on the index: the section rail and the current-section label are
          strip wayfinding, and this page has no tracked strip sections */}
      <Chrome rail={false} current={false} />
      <ValuesView />
    </>
  );
}
