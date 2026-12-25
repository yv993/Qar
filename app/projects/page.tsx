import type { Metadata } from "next";
import Chrome from "@/components/Chrome";
import ProjectsIndex from "@/components/ProjectsIndex";
import { projects } from "@/lib/content";
import { abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Five places where stone learns to be soft — houses in tuff, timber and light across Armenia. A concept site: the projects are made up.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    url: "/projects",
    title: "Projects — KAR",
    description: "Five made-up houses in Armenian tuff, timber and light. A concept site by Vardan Sahakyan.",
    images: [{ url: projects[0].img.src, alt: projects[0].alt }],
  },
};

export default function ProjectsRoute() {
  return (
    <>
      {/* the fixed chrome travels with the index page too. The section rail
          and the current-section label are both strip wayfinding — this page
          has no tracked sections, and once the layout unwraps the label sits
          on top of the intro copy, so both stay off here. */}
      {/* the index IS a list — say so, so results can carry the five names */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "KAR projects",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: abs(`/projects/${p.slug}`),
              name: p.name,
            })),
          }),
        }}
      />
      <Chrome rail={false} current={false} />
      <ProjectsIndex />
    </>
  );
}
