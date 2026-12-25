import type { Metadata } from "next";
import { brand, projects } from "@/lib/content";
import ConceptNote from "@/components/ConceptNote";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// A wrong URL used to drop the visitor onto Next's bare default page. This one
// belongs to the site: same paper, same type, and three real ways onward.
export default function NotFound() {
  return (
    <div className="k-stop">
      <span className="k-stop__code">404</span>
      <h1 className="k-stop__title">
        <span>NOTHING</span>
        <span>STANDS HERE</span>
        <em>yet.</em>
      </h1>
      <p className="k-stop__copy">
        The page you asked for has moved, or was never built. The studio, the projects and the way to
        reach us are all one click away.
      </p>
      <nav className="k-stop__links" aria-label="Where to go instead">
        <a className="k-pill is-ink" href="/">
          The studio <span aria-hidden>→</span>
        </a>
        <a href="/projects">All projects</a>
        <a href="/values">Values</a>
        <a href={`mailto:${brand.email}`}>{brand.email}</a>
      </nav>
      <ul className="k-stop__recent">
        {projects.slice(0, 3).map((p) => (
          <li key={p.slug}>
            <a href={`/projects/${p.slug}`}>
              <span className="nm">{p.name}</span>
              <span className="pl">{p.status === "soon" ? "Coming soon" : p.place}</span>
            </a>
          </li>
        ))}
      </ul>
      <ConceptNote />
    </div>
  );
}
