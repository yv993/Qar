"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, outro, projects } from "@/lib/content";
import { revertClipLines, wireClipLines, wireMediaScope } from "@/lib/reveal";
import ConceptNote from "@/components/ConceptNote";

// Cream closing suite: a two-photo collage the statement overlaps, the staged
// "BUILD slow." reveal, a black CTA pill, the contact row, and the finale —
// the brand's second word at colossal scale, cropped past the viewport, with a
// small photo floating over the letterforms. Image behaviour = shared
// reference primitive (clip-wipe reveal + inner parallax) via wireMediaScope.
export default function Outro() {
  const root = useRef<HTMLElement | null>(null);
  const finale = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLDivElement | null>(null);
  const [idx, setIdx] = useState(0);
  const active = projects[idx % projects.length];

  // The card's project changes on a slow rotation — only while it's on screen,
  // and never under reduced motion (auto-changing content is motion too).
  useEffect(() => {
    const el = card.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting) {
          timer = setInterval(() => setIdx((i) => (i + 1) % projects.length), 5200);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.registerPlugin(ScrollTrigger);

      // all framed images — exact reference logic
      wireMediaScope(el);

      // Title above the collage — per-line clip-mask reveal, scrubbed so the
      // state is deterministic at any scroll position (menu jumps included).
      const title = el.querySelector<HTMLElement>(".k-outro-title");
      if (title) wireClipLines(title, { stagger: 0.12, scrub: true });

      // Staged, scroll-scrubbed statement reveal — reverses on the way back.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el.querySelector(".k-bstmt"), start: "top 92%", end: "top 40%", scrub: 1 },
        defaults: { ease: "none" },
      });
      // scoped to .k-bstmt — an unscoped ".accent" would grab the TITLE's accent
      // (it comes first in the section) and leave it stuck at opacity 0.
      tl.from(el.querySelector(".k-bstmt .w-main"), { yPercent: 55, opacity: 0 }).from(
        el.querySelector(".k-bstmt .accent"),
        { yPercent: 40, opacity: 0 },
        0.35,
      );

      // Collage FRAMES drift apart as they cross the viewport (the inner photos
      // reveal + parallax via the shared primitive).
      el.querySelectorAll<HTMLElement>(".k-outro-collage figure").forEach((f, i) => {
        gsap.fromTo(
          f,
          { yPercent: i ? 16 : 8, rotate: i ? 1.8 : -1.4, scale: 0.94 },
          {
            yPercent: i ? -10 : -4,
            rotate: i ? -0.6 : 0.8,
            scale: 1.02,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 1.2 },
          },
        );
      });

      // The mega word is the finale gesture. In the reference this colossal
      // footer word MORPHS its letterforms on a scrub-2 scroll (their MorphSVG
      // logo) with an alternating char drop-in. We reproduce the MECHANIC with
      // KAR's own word: each letter reshapes into place — alternating rise +
      // scaleY grow-from-baseline + settle — scrubbed at 2, its floating photo
      // counter-drifting above, the whole word still sliding across its crop.
      // The finale sticks for its own height, so scroll position inside it
      // drives two beats in sequence: the letters fly in, then the card rises.
      const fin = finale.current;
      const mega = el.querySelector(".k-mega");
      if (fin && mega) {
        // Beat 1 — the name's letters fly/flow into place over ~3 scroll turns,
        // alternating up/down with a scaleY stretch that settles.
        gsap.from(mega.querySelectorAll(".ltr__i"), {
          yPercent: (i: number) => (i % 2 ? 130 : -130),
          scaleY: 0.55,
          rotate: (i: number) => (i % 2 ? 3 : -3),
          opacity: 0,
          ease: "power3.out",
          stagger: 0.14,
          scrollTrigger: {
            trigger: fin,
            start: "top top",
            end: "top top-=120%",
            scrub: 1.5,
          },
        });
        // As the card arrives the name drifts LEFT until its letters clear the
        // card's column — the reference ends on fragments of the giant word
        // beside the card, and it keeps the two from overprinting each other.
        gsap.fromTo(
          mega.querySelector(".word"),
          { xPercent: 0 },
          {
            xPercent: -42,
            ease: "none",
            scrollTrigger: {
              trigger: fin,
              start: "top top-=100%",
              end: "top top-=195%",
              scrub: 1,
            },
          },
        );

        // Beat 2 — the card's FRAME opens from its bottom edge upward over the
        // next ~2 scroll turns. Only the frame's clip moves; the photo inside
        // is never transformed, so it sits perfectly still as it's uncovered.
        const frame = card.current?.querySelector<HTMLElement>(".k-procard__frame");
        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: fin,
                start: "top top-=115%",
                end: "top top-=195%",
                scrub: 1,
              },
            },
          );
          // Fade the whole card in just before its frame opens. Targets the
          // STABLE container (the year/meta nodes re-mount on every cycle, so
          // a tween on them would be orphaned) and touches opacity only — any
          // translate here would move the photo, which must stay put.
          gsap.fromTo(
            card.current,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: fin,
                start: "top top-=100%",
                end: "top top-=125%",
                scrub: 1,
              },
            },
          );
        }
      }

      // Closing-parallax: the very last line tight-follows into place as the
      // page bottoms out — the reference's scrub-.1 closing gesture.
      const foot = el.querySelector(".k-footer");
      if (foot) {
        gsap.fromTo(
          foot,
          { yPercent: 34 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: foot, start: "top bottom", end: "bottom bottom", scrub: 0.1 },
          },
        );
      }
    });
    // revert GSAP, then put the DOM back exactly as React rendered it
    return () => {
      mm.revert();
      revertClipLines(el);
    };
  }, []);

  return (
    <section className="k-outro" id="contact" ref={root}>
      <span className="kicker">{outro.kicker}</span>

      {/* the invitation — colossal serif above the images */}
      <h2 className="k-outro-title">
        {outro.title.lines.map((l) => (
          <span className="ln" key={l}>
            {l}
          </span>
        ))}
        <em className="accent">{outro.title.accent}</em>
      </h2>

      <div className="k-outro-collage">
        <figure className="oc1 k-media" data-media data-dir="up" data-axis="y" data-amount="7">
          <Image placeholder="blur"             src={outro.collage[0].src}
            alt={outro.collage[0].alt}
            fill
            sizes="(max-width: 860px) 90vw, 46vw"
          />
        </figure>
        <figure className="oc2 k-media" data-media data-dir="down" data-axis="y" data-amount="8">
          <Image placeholder="blur"             src={outro.collage[1].src}
            alt={outro.collage[1].alt}
            fill
            sizes="(max-width: 860px) 70vw, 30vw"
          />
        </figure>
      </div>

      <h2 className="k-bstmt">
        {outro.lines.map((l) => (
          <span className="w-main" key={l}>
            {l}
          </span>
        ))}
        <em className="accent">{outro.accent}</em>
      </h2>
      <p>{outro.copy}</p>

      <button
        className="k-cta-pill"
        type="button"
        onClick={() => window.dispatchEvent(new Event("kar:contact"))}
      >
        {outro.pill}
      </button>

      <div className="k-contact-row">
        <span>{outro.rowPlace}</span>
        <span className="sep" aria-hidden>
          |
        </span>
        {brand.social.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener">
            {s.label}
          </a>
        ))}
        <span className="sep" aria-hidden>
          |
        </span>
        <a href={`mailto:${brand.email}`}>{brand.email}</a>
      </div>

      {/* Finale: the studio's name at colossal scale, cropped past the frame.
          The stage sticks for the section's height, so the letters fly in over
          the first stretch of scroll and the project card rises after them. */}
      <div className="k-finale" ref={finale}>
        <div className="k-finale__stage">
          <div className="k-mega" aria-hidden="true">
            <span className="word">
              {outro.mega.split("").map((ch, i) => (
                <span className="ltr" key={i}>
                  <span className="ltr__i">{ch}</span>
                </span>
              ))}
            </span>
          </div>

          {/* Closing project card — the frame opens upward to uncover a photo
              that never itself moves; the project on show cycles. */}
          <div className="k-procard" ref={card} aria-label={outro.cardLabel}>
            <span className="k-procard__year">({active.year})</span>
            <figure className="k-procard__frame">
              <div className="k-procard__swap" key={active.name}>
                <Image placeholder="blur"                   src={active.img}
                  alt={active.alt}
                  fill
                  sizes="(max-width: 860px) 56vw, 30vw"
                />
              </div>
            </figure>
            <div className="k-procard__meta" key={`${active.name}-m`}>
              <span className="nm">{active.name}</span>
              <span className="bl">{active.blurb}</span>
            </div>
          </div>
        </div>
      </div>

      <footer className="k-footer">
        <span>
          {brand.word1} {brand.join} {brand.word2} · {brand.tagline}
        </span>
        <span>© {brand.year}</span>
        <ConceptNote />
      </footer>
    </section>
  );
}
