"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, collage, outro, pool, projects, values, valuesPage } from "@/lib/content";
import { revertClipLines, wireClipLines } from "@/lib/reveal";
import ConceptNote from "@/components/ConceptNote";

// ============================================================================
// /values — the studio page. Anatomy taken from the reference's "conócenos":
// a VERTICAL page, not a strip. Three pinned beats open it (offset display
// statements → mission paragraph → full-bleed image), then it flows: lines
// title, the workshop column pair, paired media, the three values, and a
// coral gallery that slides horizontally as you pass it.
// ============================================================================

const GALLERY = [collage[0], collage[1], collage[2], collage[3], collage[4], pool[3], pool[7], pool[8]];

export default function ValuesView() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s);

    // The three opening beats HOLD the section in place while something
    // resolves inside it. That only reads on a wide screen: below 861px the
    // page is a single stacked column, and pinning there just eats scroll and
    // drags the header sideways. Desktop only.
    mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
      // ---- 1 · the header holds while its two statements offset apart ----
      const head = q(".kv-head");
      if (head) {
        const a = head.querySelector<HTMLElement>(".a");
        const b = head.querySelector<HTMLElement>(".b");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: head, start: "top top", end: "+=60%", pin: true, scrub: 1 },
        });
        // they drift apart as it holds — the reference's offset pair
        if (a) tl.to(a, { xPercent: -6, ease: "none" }, 0);
        if (b) tl.to(b, { xPercent: 8, ease: "none" }, 0);
        tl.to(head.querySelector(".kv-head__note"), { opacity: 0, ease: "none" }, 0);
      }

      // ---- 2 · the mission holds while its lines brighten ----
      const mission = q(".kv-mission");
      if (mission) {
        gsap.fromTo(
          mission.querySelectorAll(".kv-mline"),
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.4,
            ease: "none",
            scrollTrigger: { trigger: mission, start: "top top", end: "+=55%", pin: true, scrub: 1 },
          },
        );
      }

      // ---- 3 · the full-bleed image holds and settles out of its overscan --
      const full = q(".kv-full");
      if (full) {
        const img = full.querySelector("img");
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.24 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: full, start: "top top", end: "+=70%", pin: true, scrub: 1 },
            },
          );
        }
      }

    });

    // Everything below is a plain in-flow reveal — it works at every width.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // the two display statements rise on load at every width
      const hd = q(".kv-head");
      if (hd) {
        const a = hd.querySelector<HTMLElement>(".a");
        const b = hd.querySelector<HTMLElement>(".b");
        if (a) wireClipLines(a, { delay: 0.35, stagger: 0.1 });
        if (b) wireClipLines(b, { delay: 0.6, stagger: 0.1 });
      }

      // ---- flowing sections — line reveals + framed media ----
      el.querySelectorAll<HTMLElement>("[data-lines]").forEach((h) => wireClipLines(h, { scrub: true }));
      el.querySelectorAll<HTMLElement>(".kv .k-media:not(.kv-full__fig)").forEach((frame) => {
        gsap.fromTo(
          frame,
          { "--clip": "14% 0% 14% 0%", "--sc": 1.3 },
          {
            "--clip": "0% 0% 0% 0%",
            "--sc": 1.2,
            ease: "power2.out",
            scrollTrigger: { trigger: frame, start: "top 88%", end: "top 42%", scrub: 1 },
          },
        );
        const im = frame.querySelector("img");
        if (im) {
          gsap.fromTo(
            im,
            { yPercent: 6 },
            {
              yPercent: -6,
              ease: "none",
              scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        }
      });

      // ---- the three values — each row's word rises as it arrives ----
      el.querySelectorAll<HTMLElement>(".kv-value").forEach((row) => {
        gsap.from(row.querySelector(".w"), {
          yPercent: 118,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 82%", toggleActions: "play none none none" },
        });
      });

      // ---- the coral gallery slides as you pass it (the reference sliders) --
      const gal = q(".kv-gal");
      const track = q(".kv-gal__track");
      if (gal && track) {
        gsap.fromTo(
          track,
          { x: () => window.innerWidth * 0.12 },
          {
            x: () => -(track.scrollWidth - window.innerWidth * 0.88),
            ease: "none",
            scrollTrigger: {
              trigger: gal,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      // ---- the mega word drifts against the scroll ----
      const mega = q(".kv-mega");
      if (mega) {
        gsap.fromTo(
          mega,
          { xPercent: 4 },
          {
            xPercent: -4,
            ease: "none",
            scrollTrigger: { trigger: mega, start: "top bottom", end: "bottom top", scrub: 1 },
          },
        );
      }
    });

    return () => {
      mm.revert();
      // wireClipLines re-parents React-owned text nodes — restore them before
      // React unmounts this view or navigating away throws removeChild
      revertClipLines(el);
    };
  }, []);

  return (
    <div className="kv" ref={root}>
      {/* 1 · HEADER — two display statements, offset, held while they drift */}
      <section className="kv-head">
        <span className="lbl">{valuesPage.label}</span>
        <h1 className="a" data-lines-static>
          {valuesPage.head.a.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
        </h1>
        <h2 className="b">
          {valuesPage.head.b.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
        </h2>
        <figure className="kv-head__fig k-media">
          <Image placeholder="blur" src={pool[0].src} alt={pool[0].alt} fill sizes="26vw" />
        </figure>
        <span className="kv-head__note">{valuesPage.head.scroll}</span>
      </section>

      {/* 2 · MISSION — image left, paragraph right, held while it brightens */}
      <section className="kv-mission">
        <figure className="k-media col-img">
          <Image placeholder="blur" src={collage[0].src} alt={collage[0].alt} fill sizes="(max-width: 860px) 92vw, 40vw" />
        </figure>
        <p className="col-txt">
          {valuesPage.mission.split(" — ").map((half, i, arr) => (
            <span className="kv-mline" key={i}>
              {half}
              {i < arr.length - 1 ? " —" : ""}
            </span>
          ))}
        </p>
      </section>

      {/* 3 · FULL — one held, full-bleed photograph */}
      <section className="kv-full" aria-label="A full-width photograph">
        <figure className="kv-full__fig k-media">
          <Image placeholder="blur" src={projects[1].img} alt={projects[1].alt} fill sizes="100vw" priority />
        </figure>
      </section>

      {/* 4 · LINES — the staggered title, third line pushed to mid-page */}
      <section className="kv-lines">
        <h2 data-lines>
          {valuesPage.lines.lines.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
          <em className="accent">{valuesPage.lines.accent}</em>
        </h2>
      </section>

      {/* 5 · THE WORKSHOP — image left, label + copy right */}
      <section className="kv-cols">
        <figure className="k-media col-img">
          <Image placeholder="blur" src={pool[6].src} alt={pool[6].alt} fill sizes="(max-width: 860px) 92vw, 40vw" />
        </figure>
        <div className="col-txt">
          <h3 className="kv-cols__label">
            {valuesPage.emblem.label.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </h3>
          <p>{valuesPage.emblem.copy}</p>
        </div>
      </section>

      {/* 6 · DOUBLE — a wide frame and a narrow one, side by side */}
      <section className="kv-double" aria-label="Two rooms">
        <figure className="k-media wide">
          <Image placeholder="blur" src={collage[3].src} alt={collage[3].alt} fill sizes="(max-width: 860px) 92vw, 48vw" />
        </figure>
        <figure className="k-media narrow">
          <Image placeholder="blur" src={pool[2].src} alt={pool[2].alt} fill sizes="(max-width: 860px) 92vw, 31vw" />
        </figure>
      </section>

      {/* 7 · THE THREE VALUES — numbered rows in the right column */}
      <section className="kv-cols kv-cols--values">
        <div className="col-txt">
          <p className="kv-detail">{valuesPage.detail}</p>
          <ol className="kv-values">
            {values.items.map((v) => (
              <li className="kv-value" key={v.n}>
                <span className="n">{v.n}</span>
                <h3>
                  <span className="wh">
                    <span className="w">{v.word}</span>
                  </span>
                </h3>
                <p>{v.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 8-9 · GALLERY — coral, a title then a track that slides as you pass */}
      <section className="kv-pretitle">
        <span className="kicker">{valuesPage.gallery.kicker}</span>
        <h2 data-lines>
          {valuesPage.gallery.lines.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
          <em className="accent">{valuesPage.gallery.accent}</em>
        </h2>
      </section>

      <section className="kv-gal" aria-label="Gallery">
        <div className="kv-gal__track">
          {GALLERY.map((g, i) => (
            <figure className="kv-gal__slide" key={g.src.src + i}>
              <Image placeholder="blur" src={g.src} alt={g.alt} fill sizes="74vw" />
            </figure>
          ))}
        </div>
      </section>

      {/* 10 · FOOTER — coral, contact row, mega word, a way onward */}
      <footer className="kv-foot">
        <div className="kv-foot__row">
          {brand.social[0] && (
            <>
              <a href={brand.social[0].href} target="_blank" rel="noreferrer noopener">
                {brand.social[0].label}
              </a>
              <span className="sep" aria-hidden>
                |
              </span>
            </>
          )}
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
        </div>
        <div className="kv-mega" aria-hidden="true">
          {outro.mega}
        </div>
        <div className="kv-foot__cards">
          {[projects[0], projects[2]].map((p) => (
            <a href={`/projects/${p.slug}`} className="card" key={p.slug}>
              <span className="k-media th">
                <Image placeholder="blur" src={p.img} alt={p.alt} fill sizes="220px" />
              </span>
              <span className="yr">({p.year})</span>
              <span className="nm">{p.name}</span>
              <span className="bl">{p.blurb}</span>
            </a>
          ))}
        </div>
        <div className="kv-foot__end">
          <span>
            {brand.word1} · {brand.year}
          </span>
          <a href="/projects">All projects</a>
          <a href="/">Back to the studio</a>
        </div>
        <ConceptNote className="is-foot" />
      </footer>
    </div>
  );
}
