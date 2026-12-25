"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { brand, type Project } from "@/lib/content";
import type { Block, Chapter, Img, ProjectPage } from "@/lib/projectPages";
import { revertClipLines, wireClipLines, wireMediaScope } from "@/lib/reveal";
import ConceptNote from "@/components/ConceptNote";

// One project, told as a chaptered story — the reference's project template:
// header → pinned full-bleed image → statement → two columns → numbered
// chapters alternating cream and ink, carrying paired and gridded images,
// centred passages and the spec list, then the next project.
//
// A page can opt into the "nb" variant (ProjectPage.variant) — the
// normalisboring.es grammar, measured on their La Solana and Rúa Pexegueiro
// pages and reproduced in the .nb block of globals.css. Same reveal primitives
// (lib/reveal.ts is already their clip-wipe + inner-parallax + line masks);
// what changes is the hierarchy: hero photograph with a caption, chapter-intro
// trio, giant centred chapter names, statement lines that alternate alignment,
// right-column copy in two tiers, 6/4 pairs, featured cards and a gallery.

function Media({
  img,
  sizes,
  dir,
  zoom,
  priority,
}: {
  img: Img;
  sizes: string;
  dir: string;
  zoom?: number;
  priority?: boolean;
}) {
  return (
    <figure
      className="kp-fig k-media"
      data-media
      data-dir={dir}
      data-axis="y"
      data-amount="6"
      // the reference's --scale is 1: the frame wipes open with no zoom. The
      // 1.2 base overscan stays (the inner parallax needs it), so "no zoom"
      // is a start value equal to the settle value.
      data-zoom={zoom}
    >
      <Image placeholder="blur" src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} />
    </figure>
  );
}

// The nb wordmark, one line per word. The LONGEST word carries the full size and
// every other line sits at 0.72em — the reference's own lockup is a small "RÚA"
// over a huge "PEXEGUEIRO". That was first written as `:last-child`, which held
// for DILIJAN RIDGE by luck and inverted on SARYAN 12: the 2-character "12" took
// the full size and never cleared the photograph, and the device depends on the
// letters running past it on both sides. Measured, so it is keyed on the word.
function heroLines(name: string) {
  const words = name.split(" ");
  const lead = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return words.map((w) => (
    <span className={`ln${w === lead ? " is-lead" : ""}`} key={w} aria-hidden="true">
      {w}
    </span>
  ));
}

function BlockView({ b, nb }: { b: Block; nb?: boolean }) {
  // nb frames wipe with no zoom (see Media); the original template keeps its
  // zoom-settle
  const z = nb ? 1.2 : undefined;
  switch (b.t) {
    case "full":
      return (
        <div className="kp-full">
          <Media img={b.img} sizes="100vw" dir="up" zoom={z} />
        </div>
      );
    case "double":
      return (
        <div className="kp-double">
          {b.imgs.map((im, i) => (
            <Media key={i} img={im} sizes="(max-width: 860px) 92vw, 46vw" dir={i ? "down" : "up"} zoom={z} />
          ))}
        </div>
      );
    case "multi":
      return (
        <div className="kp-multi">
          {b.imgs.map((im, i) => (
            <Media key={i} img={im} sizes="(max-width: 860px) 92vw, 30vw" dir={i % 2 ? "down" : "up"} zoom={z} />
          ))}
        </div>
      );
    case "lines":
      return (
        <h3 className="kp-lines">
          {b.lines.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
          {b.accent && <em className="accent">{b.accent}</em>}
        </h3>
      );
    case "cols":
      return (
        <div className="kp-cols">
          {b.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      );
    case "center":
      return (
        <div className="kp-center">
          {b.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      );
    case "facts":
      return (
        <div className="kp-facts">
          {b.groups.map((g) => (
            <dl key={g.title}>
              <p className="ttl">{g.title}</p>
              {g.rows.map(([k, v]) => (
                <div className="row" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      );

    // ── nb blocks ──
    case "statement":
      // Each line is its own row. Default: full width, left. `right` pushes
      // the text to the right edge; `half` narrows the row to the right half
      // — the reference's col-12 align-left / col-6 align-right rhythm.
      return (
        <h2 className="nb-st">
          {b.lines.map((l) => (
            <span
              className={`ln${l.right ? " is-right" : ""}${l.half ? " is-half" : ""}`}
              key={l.text}
            >
              {l.text}
            </span>
          ))}
        </h2>
      );
    case "text":
      return (
        <div className={`nb-text is-${b.tier}`}>
          <div className="nb-text__col">
            {b.heading && <p className="nb-text__h">{b.heading}</p>}
            {b.body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
      );
    case "pair":
      return (
        <div className="nb-pair">
          <Media img={b.imgs[0]} sizes="(max-width: 860px) 56vw, 48vw" dir="up" zoom={z} />
          <Media img={b.imgs[1]} sizes="(max-width: 860px) 38vw, 32vw" dir="up" zoom={z} />
        </div>
      );
    case "cards":
      return (
        <div className="nb-cards">
          <div className="nb-pre">
            <span className="nb-pre__lb">{b.label}</span>
            <h3 className="nb-pre__t nb-st">
              <span className="ln">{b.title}</span>
            </h3>
          </div>
          <div className="nb-cards__grid">
            {b.items.map((c, i) => (
              <article className="nb-card" key={c.title} style={{ "--i": i } as React.CSSProperties}>
                <div className="nb-card__img">
                  <Media img={c.img} sizes="(max-width: 860px) 70vw, 40vw" dir="up" zoom={z} />
                </div>
                <h4 className="nb-card__t">{c.title}</h4>
                <p className="nb-card__p">{c.body}</p>
              </article>
            ))}
          </div>
        </div>
      );
    case "gallery":
      return (
        <div className="nb-gal">
          <div className="nb-pre">
            <span className="nb-pre__lb">{b.label}</span>
            <h3 className="nb-pre__t nb-st">
              <span className="ln">{b.title}</span>
            </h3>
          </div>
          {/* a native horizontal scroller with snap — touch and trackpad get it
              for free; the effect below adds grab-to-drag for a mouse, which
              is what the reference's Swiper gives */}
          <div className="nb-gal__track" data-gal>
            {b.imgs.map((im, i) => (
              <div className="nb-gal__item" key={`${im.src.src}-${i}`}>
                <Media img={im} sizes="(max-width: 860px) 84vw, 64vw" dir="up" zoom={z} />
              </div>
            ))}
          </div>
        </div>
      );
  }
}

function NbChapterHead({ ch }: { ch: Chapter }) {
  return (
    <div className="nb-chhead">
      {/* the trio: kicker (italic), chapter name, number — one thin editorial
          serif at three sizes, exactly the reference's f-edit block */}
      <div className="nb-trio">
        <span className="nb-trio__k">{ch.kicker}</span>
        <span className="nb-trio__t">{ch.title}</span>
        <span className="nb-trio__n">({ch.n})</span>
      </div>
      {ch.big && (
        <h2 className="nb-big">
          {ch.big.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
        </h2>
      )}
    </div>
  );
}

export default function ProjectView({
  project,
  page,
  next,
}: {
  project: Project;
  page: ProjectPage;
  next: Project;
}) {
  const root = useRef<HTMLElement | null>(null);
  const nb = page.variant === "nb";

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Arriving from the index: start at the top, whichever scroller is driving.
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    // Grab-to-drag on the gallery strip. Pointer events, so a mouse can drag
    // the way a finger can; a click that did not move still reaches the image.
    const drags: Array<() => void> = [];
    el.querySelectorAll<HTMLElement>("[data-gal]").forEach((track) => {
      let down = false;
      let startX = 0;
      let startLeft = 0;
      let moved = false;
      const onDown = (e: PointerEvent) => {
        down = true;
        moved = false;
        startX = e.clientX;
        startLeft = track.scrollLeft;
        track.classList.add("is-drag");
        track.setPointerCapture(e.pointerId);
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 3) moved = true;
        track.scrollLeft = startLeft - dx;
      };
      const onUp = (e: PointerEvent) => {
        down = false;
        track.classList.remove("is-drag");
        try {
          track.releasePointerCapture(e.pointerId);
        } catch {
          /* already released */
        }
      };
      const onClick = (e: MouseEvent) => {
        // a drag must not also count as a click on the image beneath it
        if (moved) e.preventDefault();
      };
      track.addEventListener("pointerdown", onDown);
      track.addEventListener("pointermove", onMove);
      track.addEventListener("pointerup", onUp);
      track.addEventListener("pointercancel", onUp);
      track.addEventListener("click", onClick, true);
      drags.push(() => {
        track.removeEventListener("pointerdown", onDown);
        track.removeEventListener("pointermove", onMove);
        track.removeEventListener("pointerup", onUp);
        track.removeEventListener("pointercancel", onUp);
        track.removeEventListener("click", onClick, true);
      });
    });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.registerPlugin(ScrollTrigger);

      // every framed image gets the shared reveal + parallax primitive
      wireMediaScope(el);

      // headline + statements reveal line by line. The reference triggers its
      // titles at "top 80%" (measured off its own ScrollTriggers); the original
      // template's default is 82%.
      const h1 = el.querySelector<HTMLElement>(".kp-title");
      if (h1) wireClipLines(h1, { delay: 0.25, stagger: 0.1 });
      el.querySelectorAll<HTMLElement>(".kp-lines").forEach((h) =>
        wireClipLines(h, { stagger: 0.1 }),
      );
      el.querySelectorAll<HTMLElement>(".nb-st, .nb-big").forEach((h) =>
        wireClipLines(h, { stagger: 0.12, start: "top 80%" }),
      );

      // chapter headings arrive with their number (both templates)
      el.querySelectorAll<HTMLElement>(".kp-chhead, .nb-trio").forEach((head) => {
        gsap.from(head.children, {
          yPercent: 60,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: head, start: "top 85%" },
        });
      });

      // THE HERO'S ENTRANCE, read frame by frame off the reference's own load
      // recording (30fps; times below are from the moment the page appears):
      //   +0.0s  the photograph is already FULL-BLEED. It does not fade in.
      //   +1.6s  it has pulled back to its ~33vw resting frame
      //   +2.6s  the wordmark reveals, a single line sweeping DOWN the block —
      //          the upper line completes before the lower one starts
      //   +3.2s  caption, then scroll cue
      // Scale, not width: a transform costs no reflow, and the resting box is
      // already centred, so transform-origin: center is exact. The factor is
      // read at run time so it holds at any viewport.
      const heroImg = el.querySelector<HTMLElement>(".nb-hero__img");
      const heroTitle = el.querySelector<HTMLElement>(".nb-hero__title");
      const heroText = el.querySelectorAll<HTMLElement>(".nb-hero__cap, .nb-hero__cue");

      if (heroImg) {
        // Where the zoom-out STARTS — a detail OF the photograph, so it is
        // per page: ProjectPage.heroFocus, carried on the box as data-focus
        // as [x, y] percent of the resting box (what the viewer sees after
        // object-fit: cover). Saryan's is the loungers by the pool (56/62),
        // Dilijan's the fountain at the end of the path (50/58). Keeping that
        // point fixed while the box scales is what makes the viewport open ON
        // it — transform-origin is the whole mechanism.
        const [fx, fy] = (heroImg.dataset.focus ?? "56 62")
          .split(/\s+/)
          .map((v) => Math.min(0.95, Math.max(0.05, Number(v) / 100)));
        gsap.set(heroImg, { transformOrigin: `${fx * 100}% ${fy * 100}%` });
        const tl = gsap.timeline();
        tl.from(heroImg, {
          scale: () => {
            const r = heroImg.getBoundingClientRect();
            if (!r.width || !r.height) return 4;
            // the detail is ~half the box's width; showing half the box across
            // the viewport is this scale.
            const detail = window.innerWidth / r.width / 0.5;
            // The floor: the smallest scale at which NO ground shows at t=0.
            // Scaling about an off-centre origin grows the box unevenly — from
            // a 62% origin only 38% of the height extends downward — so a
            // centre-based cover ratio is wrong. Measured: on a 357×516 pane
            // it left 97px of blue under the photograph. Each edge gets its
            // own ratio: the distance from the origin's screen point to that
            // viewport edge, over the box's reach in that direction.
            const ox = r.left + r.width * fx;
            const oy = r.top + r.height * fy;
            const cover = Math.max(
              ox / (r.width * fx),
              (window.innerWidth - ox) / (r.width * (1 - fx)),
              oy / (r.height * fy),
              (window.innerHeight - oy) / (r.height * (1 - fy)),
            );
            return Math.max(detail, cover);
          },
          duration: 2.2,
          // out, not inOut: the tween leaves its most-magnified frames at
          // once and spends its time settling into the frame — which is also
          // where the source has the most pixels per screen pixel.
          ease: "power3.out",
        });
        if (heroTitle) {
          // the bottom inset walks 100% → its resting negative value, so the
          // reveal runs top-to-bottom across BOTH lines as one sweep. The
          // resting insets are negative so nothing clips a descender.
          tl.from(heroTitle, {
            clipPath: "inset(-12% -4% 100% -4%)",
            duration: 1.2,
            ease: "power2.out",
          }, "-=0.5");
        }
        if (heroText.length) {
          tl.from(heroText, {
            y: 18,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.12,
          }, "-=0.45");
        }
      } else if (heroText.length) {
        // the original template's hero: caption and cue only. Timed, never a
        // scroll trigger — on a phone that left the caption at opacity 0 until
        // the first scroll (measured).
        gsap.from(heroText, {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.12,
          delay: 0.55,
        });
      }

      // body text rises as it comes up
      el.querySelectorAll<HTMLElement>(
        ".kp-cols p, .kp-center p, .kp-lead, .nb-text p, .nb-pre__lb",
      ).forEach((p) => {
        gsap.from(p, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: p, start: "top 88%" },
        });
      });

      // featured cards: the text under each image follows the image's wipe
      el.querySelectorAll<HTMLElement>(".nb-card").forEach((card) => {
        gsap.from(card.querySelectorAll(".nb-card__t, .nb-card__p"), {
          y: 20,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: { trigger: card, start: "top 80%" },
        });
      });

      // the full-bleed images drift inside their frame as they pass
      el.querySelectorAll<HTMLElement>(".kp-full .kp-fig").forEach((fig) => {
        gsap.fromTo(
          fig,
          { scale: 1.06 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: 1 },
          },
        );
      });
    });
    // revert GSAP, then put the DOM back exactly as React rendered it
    return () => {
      drags.forEach((off) => off());
      mm.revert();
      revertClipLines(el);
    };
  }, []);

  // On the nb surfaces the route mounts <Chrome/>: its fixed wordmark already
  // sits in the top-left corner and its Menu pill — the overlay that lists the
  // projects — replaces the "All projects" link, exactly as on the home page.
  // No bar at all: the hero starts at the top of the page (a blank 60px paper
  // band was left here for a while; the user asked for it gone, and the
  // reference has no such strip either — its hero owns the viewport).
  const chromeOwnsTheCorners = page.heroStyle === "nb" || page.variant === "nb";
  const bar = chromeOwnsTheCorners ? null : (
    <div className="kp-bar">
      <a href="/" className="kp-home">
        {brand.word1}
      </a>
      <a href="/#projects" className="kp-back">
        All projects
      </a>
    </div>
  );

  const tail = (
    <>
      <a href={`/projects/${next.slug}`} className="kp-next">
        <span className="lb">Next project</span>
        <span className="nm">{next.name}</span>
        <span className="pl">
          {next.place} · {next.year}
        </span>
      </a>

      <footer className="kp-foot">
        <span>
          {brand.word1} {brand.join} {brand.word2} · {brand.tagline}
        </span>
        <a href={`mailto:${brand.email}`}>{brand.email}</a>
        <ConceptNote />
      </footer>
    </>
  );

  if (nb) {
    return (
      <article className="kp nb" ref={root}>
        {bar}
        {/* the reference hero: a full-viewport photograph, the project named
            once beneath it in the editorial serif, and the scroll cue */}
        {/* The reference ships this wordmark as a transparent PNG laid over the
            composition with mix-blend-mode: difference — which is why it reads
            dark over the pale blue and inverts over the photograph. Ours is
            LIVE TEXT with the same treatment: same effect, but it stays real
            text for search, for selection, and for a screen reader. */}
        <header className="nb-hero">
          <h1 className="nb-hero__title" aria-label={project.name}>
            {heroLines(project.name)}
          </h1>
          {/* same hero as the heroStyle branch below: 200vw is the opening
              frame's real display width, and data-focus is where it opens.
              (Indented two spaces less than that branch — a replace-all on
              the other markup silently missed this one: measured, Dilijan was
              being handed a 750px source and Saryan's loungers as its origin.) */}
          <div className="nb-hero__img" data-focus={(page.heroFocus ?? [56, 62]).join(" ")}>
            <Media img={page.hero} sizes="200vw" dir="up" zoom={1.2} priority />
          </div>
          <p className="nb-hero__cap">{page.heroCaption ?? page.caption} (concept)</p>
          <span className="nb-hero__cue" aria-hidden="true">
            (Scroll down)
          </span>
        </header>

        {page.opening && (
          <section className="nb-open">
            {page.opening.map((b, i) => (
              <BlockView key={i} b={b} nb />
            ))}
          </section>
        )}

        {page.chapters.map((ch) => (
          <section className={`nb-ch${ch.dark ? " is-dark" : ""}`} key={ch.n}>
            <NbChapterHead ch={ch} />
            {ch.blocks.map((b, i) => (
              <BlockView key={i} b={b} nb />
            ))}
          </section>
        ))}

        {tail}
      </article>
    );
  }

  return (
    <article className="kp" ref={root}>
      {page.heroStyle === "nb" ? (
        // the nb hero on the original template: same markup as the nb page's,
        // so the entrance timeline above finds the same classes and the
        // .nb-hero rules carry their own token fallbacks outside .nb
        <header className="kp-head">
          {bar}
          <div className="nb-hero">
            <h1 className="nb-hero__title" aria-label={project.name}>
              {heroLines(project.name)}
            </h1>
            <div className="nb-hero__img" data-focus={(page.heroFocus ?? [56, 62]).join(" ")}>
              {/* 100vw, not the box's 34vw: this photograph opens zoomed into
                  a detail of itself and pulls back, and a transform never
                  re-requests pixels — sized for the box, next/image handed
                  over a ~490px source that the entrance stretched across the
                  whole viewport (measured: that was the blur). */}
              {/* 200vw is not a hack — it is the truth about the opening
                  frame: at t=0 the photograph is displayed at ~2 viewport
                  widths (490px × scale 5.9 ≈ 2900px on a 1440 screen), and
                  next/image picks its candidate from that. It resolves to
                  the master's full 2752px on desktop; a phone still gets a
                  ~1080 source. The rest of the tween only ever shows less. */}
              <Media img={page.hero} sizes="200vw" dir="up" zoom={1.2} priority />
            </div>
            <p className="nb-hero__cap">{page.heroCaption ?? page.caption} (concept)</p>
            <span className="nb-hero__cue" aria-hidden="true">
              (Scroll down)
            </span>
          </div>
        </header>
      ) : (
        <header className="kp-head">
          {bar}

          <p className="kp-pre">{page.pretitle}</p>
          <h1 className="kp-title">
            <span className="ln">{project.name}</span>
          </h1>

          <div className="kp-hero">
            <Media img={page.hero} sizes="100vw" dir="up" />
          </div>

          <div className="kp-meta">
            <span>{page.caption}</span>
            <span>{project.year}</span>
          </div>
          <span className="kp-scroll" aria-hidden="true">
            (Scroll down)
          </span>
        </header>
      )}

      <section className="kp-open">
        <h2 className="kp-lines">
          {page.intro.lines.map((l) => (
            <span className="ln" key={l}>
              {l}
            </span>
          ))}
          <em className="accent">{page.intro.accent}</em>
        </h2>
        <p className="kp-lead">{page.lead}</p>
      </section>

      {page.chapters.map((ch) => (
        <section className={`kp-ch${ch.dark ? " is-dark" : ""}`} key={ch.n}>
          <div className="kp-chhead">
            <span className="n">({ch.n})</span>
            <h2>{ch.title}</h2>
          </div>
          {ch.blocks.map((b, i) => (
            <BlockView key={i} b={b} />
          ))}
        </section>
      ))}

      {tail}
    </article>
  );
}
