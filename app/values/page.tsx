import type { Metadata } from "next";
import Chrome from "@/components/Chrome";
import ValuesView from "@/components/ValuesView";

export const metadata: Metadata = {
  title: "Values — KAR, architecture & interiors",
  description:
    "Stone, light and silence: how KAR builds slow houses in Armenian tuff and timber, one bench of craftspeople at a time.",
  alternates: { canonical: "/values" },
  openGraph: {
    type: "website",
    url: "/values",
    title: "Values — KAR",
    description: "Stone, light and silence — how the studio works.",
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
