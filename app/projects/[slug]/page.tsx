import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, projects } from "@/lib/content";
import { abs, site } from "@/lib/site";
import { projectPages } from "@/lib/projectPages";
import ProjectView from "@/components/ProjectView";
import Chrome from "@/components/Chrome";

// Every project is known at build time — the whole site stays static.
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

// …and ONLY those: an unknown slug is a real HTTP 404, not a soft 404 that
// answers 200 with not-found content (measured: without this, /projects/nope
// returned 200 — search engines index that as a page).
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const url = `/projects/${project.slug}`;
  const title = `${project.name} — ${site.name}`;
  return {
    title: project.name, // the layout's template appends the studio name
    description: project.blurb,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description: project.blurb,
      // the project's own photograph makes a far better card than the brand mark
      images: [{ url: project.img.src, alt: project.alt }],
    },
    twitter: { card: "summary_large_image", title, description: project.blurb, images: [project.img.src] },
  };
}

export default async function ProjectRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  const project = projects[i];
  const page = projectPages[slug];
  if (!project || !page) notFound();

  // wraps around, so the story always continues
  const next = projects[(i + 1) % projects.length];

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": abs(`/projects/${project.slug}`),
    name: project.name,
    description: project.blurb,
    url: abs(`/projects/${project.slug}`),
    image: abs(project.img.src),
    dateCreated: project.year,
    locationCreated: { "@type": "Place", name: `${project.place}, Armenia` },
    creator: { "@type": "Organization", name: site.legalName, url: site.url, email: `mailto:${brand.email}` },
    ...(project.status === "soon" ? { creativeWorkStatus: "Published" } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {/* the site's own chrome — fixed wordmark, the Menu pill and its overlay
          (which is where "all projects" lives, as on the home page), the
          contact dialog and the sign-off mark. No section rail or current-
          section label: those track the home strip, which this page is not.
          Off the home page, go() sends every anchor to "/" + hash itself. */}
      <Chrome rail={false} current={false} />
      <ProjectView project={project} page={page} next={next} />
    </>
  );
}
