"use client";

import { useEffect } from "react";
import Link from "next/link";
import { brand } from "@/lib/content";

// A runtime failure inside a route. Next needs this to be a client component
// with a reset() — without it a thrown error blanks the page entirely.
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // the console is the only sink until error tracking is wired; the digest is
    // what correlates a visitor's report with the server log
    console.error("[kar] route error", error);
  }, [error]);

  return (
    <div className="k-stop">
      <span className="k-stop__code">Error</span>
      <h1 className="k-stop__title">
        <span>SOMETHING</span>
        <span>CAME LOOSE</span>
        <em>here.</em>
      </h1>
      <p className="k-stop__copy">
        This page failed to draw. Trying again usually fixes it — nothing you did caused this, and
        nothing you typed was lost.
      </p>
      <nav className="k-stop__links" aria-label="Recover">
        <button className="k-pill is-ink" type="button" onClick={() => reset()}>
          Try again <span aria-hidden>↻</span>
        </button>
        <Link href="/">The studio</Link>
        <a href={`mailto:${brand.email}?subject=${encodeURIComponent("Something broke on the site")}`}>
          Tell us
        </a>
      </nav>
      {error.digest && (
        <p className="k-stop__digest">
          Reference <code>{error.digest}</code>
        </p>
      )}
    </div>
  );
}
