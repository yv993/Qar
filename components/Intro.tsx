"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { brand } from "@/lib/content";
import type Lenis from "lenis";

// Opening mark: the wordmark assembles centre-screen (second word mirrored),
// holds a beat, then the curtain lifts. CSS gates this to JS + full motion —
// no-JS and reduced-motion visitors never see an overlay at all.
export default function Intro() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    lenis?.stop();

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        el.style.display = "none";
        lenis?.start();
      },
    });
    tl.from(el.querySelector(".w1"), { yPercent: 60, opacity: 0, duration: 0.55 }, 0.1)
      .from(el.querySelector(".is"), { opacity: 0, duration: 0.35 }, 0.45)
      .from(
        el.querySelector(".w2"),
        { rotate: 168, yPercent: -40, opacity: 0, duration: 0.6 },
        0.55,
      )
      .to(el.querySelector(".lockup"), { scale: 0.96, duration: 0.5, ease: "power2.inOut" }, 1.25)
      .to(el, { yPercent: -100, duration: 0.7, ease: "power3.inOut" }, 1.45);

    return () => {
      tl.kill();
      lenis?.start();
    };
  }, []);

  return (
    <div className="k-intro" ref={root} aria-hidden="true">
      <div className="lockup">
        <span className="w1">{brand.word1}</span>
        <span className="is">{brand.join}</span>
        <span className="w2">{brand.word2}</span>
      </div>
    </div>
  );
}
