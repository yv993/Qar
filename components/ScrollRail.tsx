"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

// Where-am-I rail, mounted on every page: a track that fills as you read, the
// percentage through the page, and a way back to the top. Deliberately NOT
// GSAP-driven — this is information, not decoration, so it keeps working
// under reduced motion where the rest of the choreography is switched off.
export default function ScrollRail() {
  const fill = useRef<HTMLSpanElement | null>(null);
  const pct = useRef<HTMLSpanElement | null>(null);
  const rail = useRef<HTMLDivElement | null>(null);
  // Project pages set their body text against the LEFT gutter, where the rail
  // would rule a hairline straight through the paragraphs; their right gutter
  // is empty (no section rail, no flip mark), so the rail moves over there.
  const onProject = (usePathname() ?? "").startsWith("/projects");

  useEffect(() => {
    const f = fill.current;
    const p = pct.current;
    const r = rail.current;
    if (!f || !p || !r) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 8 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      f.style.transform = `scaleY(${ratio})`;
      p.textContent = String(Math.round(ratio * 100));
      // hide the rail on pages too short to scroll — nothing to report
      r.classList.toggle("is-idle", max <= 8);
      // phones show only the button, and only once there is a way back up
      r.classList.toggle("is-top", window.scrollY < window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // the strip's pinned sections change the page height as they build
    const t = window.setTimeout(update, 1200);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const toTop = () => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.start(); // the menu may have stopped it
      lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className={`k-prog is-top${onProject ? " is-right" : ""}`} ref={rail}>
      <span className="track" aria-hidden="true">
        <span className="fill" ref={fill} />
      </span>
      <span className="pct" aria-hidden="true" ref={pct}>
        0
      </span>
      <button type="button" className="totop" onClick={toTop} aria-label="Back to top">
        <span className="ar" aria-hidden="true">
          ↑
        </span>
        <span className="lb" aria-hidden="true">
          To top
        </span>
      </button>
    </div>
  );
}
