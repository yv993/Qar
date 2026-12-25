"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand, collage, indexPage, outro, pool, projects } from "@/lib/content";
import { revertClipLines, wireClipLines, wireFlip, type FlipDir } from "@/lib/reveal";
import ConceptNote from "@/components/ConceptNote";

// ============================================================================
// /projects — the index. Same anatomy as the reference's proyectos page:
// ONE pinned horizontal strip (ink intro statement → white single image →
// ink italic passage → five full-screen project cards → coral cierre), then a
// normal cream vertical tail (chapter title → paired media → staggered lines →
// contact columns → the mega-word footer). Unlike the home strip nothing here
// changes width mid-pan, so the pan distance is simply the track's width.
// ============================================================================

// flip pairs (top photo wipes away to reveal the one beneath). Chosen so no
// photo repeats within one panel and neighbours don't share an obvious pair.
const SINGLE = { up: collage[0], down: pool[3] };
const CIERRE = { up: pool[1], down: pool[8] };
const SMALLS = [pool[0], pool[2], pool[4], pool[5], pool[6]];
const BIG_UNDER = [pool[4], pool[5], pool[6], pool[7], pool[0]];

export default function ProjectsIndex() {
  const root = useRef<HTMLDivElement | null>(null);
  const section = useRef<HTMLElement | null>(null);
  const track = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    const sec = section.current;
    const tr = track.current;
    if (!el || !sec || !tr) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // Below 861px this page is a plain vertical stack (see the .kx-strip
    // unwrap in globals.css), so the pin, the pan and every reveal that rides
    // containerAnimation must NOT wire there — they would pan a layout that
    // has already been flattened.
    mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
      const ac = new AbortController(); // drops card listeners on revert
      const cleanups: Array<() => void> = [];
      const distance = () => tr.scrollWidth - window.innerWidth;

      // ---- the single pin + pan — fixed widths, so distance is static ----
      const hTween = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          pin: true,
          scrub: 1,
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
        },
      });


      // ---- keyboard: bring the focused panel into view ------------------
      // `.k-strip` is overflow:clip so the browser can no longer scroll the
      // track out from under GSAP (see globals.css). That leaves focus landing
      // on links the viewer cannot see, so move the PAGE to them instead — the
      // pan is 1:1, so a panel's layout offsetLeft IS the scroll position that
      // reveals it.
      const onFocusIn = (e: FocusEvent) => {
        const panel = (e.target as HTMLElement)?.closest?.(".k-sp") as HTMLElement | null;
        if (!panel) return;
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis;
        lenis?.scrollTo(sec.offsetTop + panel.offsetLeft, {});
      };
      sec.addEventListener("focusin", onFocusIn);
      cleanups.push(() => sec.removeEventListener("focusin", onFocusIn));

      // ---- flat chrome over the coral -----------------------------------
      // The fixed wordmark is white on mix-blend-mode:difference, which over
      // #e4574c resolves to cyan at 1.27:1 — invisible. While the coral sheet
      // owns the screen, drop the blend and paint the chrome in ink instead.
      const flat = (on: boolean) => {
        const c = document.documentElement.classList;
        c.toggle("k-flat-l", on);
        c.toggle("k-flat-r", on);
      };
      cleanups.push(() => flat(false));

      // ---- intro — headline lines rise behind the page load ----
      const introH = sec.querySelector<HTMLElement>(".kx-intro h1");
      if (introH) wireClipLines(introH, { delay: 0.4, stagger: 0.1 });
      gsap.from(sec.querySelector(".kx-intro .side"), {
        opacity: 0,
        y: 18,
        duration: 0.8,
        ease: "power2.out",
        delay: 1.0,
      });

      // ---- every flip frame — top photo wipes to the one beneath ----
      sec.querySelectorAll<HTMLElement>(".k-flip").forEach((frame) => {
        wireFlip(frame, {
          container: hTween,
          dir: (frame.dataset.flip as FlipDir) || "rl",
          start: frame.dataset.flipStart,
          end: frame.dataset.flipEnd,
        });
      });

      // the white panel's big frame drifts against the pan (the reference
      // translates its single image a full -15vw across the transit)
      const single = sec.querySelector<HTMLElement>(".kx-single .k-flip");
      if (single) {
        gsap.fromTo(
          single,
          { x: () => window.innerWidth * 0.05 },
          {
            x: () => -window.innerWidth * 0.05,
            ease: "none",
            scrollTrigger: {
              trigger: single.parentElement,
              containerAnimation: hTween,
              start: "left right",
              end: "right left",
              scrub: 1,
            },
          },
        );
      }

      // ---- ink passage — serif lines brighten one after another ----
      const passage = sec.querySelector<HTMLElement>(".kx-passage");
      if (passage) {
        gsap.fromTo(
          passage.querySelectorAll(".kx-tline"),
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.5,
            ease: "none",
            scrollTrigger: {
              trigger: passage,
              containerAnimation: hTween,
              start: "left 78%",
              end: "left 6%",
              scrub: 1,
            },
          },
        );
      }

      // ---- project cards — the name's words rise out of their clips as the
      //      card arrives (side by side, so wireClipLines' block lines don't
      //      fit — each word has its own overflow-hidden holder); the year
      //      slips up out of its clip just after ----
      sec.querySelectorAll<HTMLElement>(".kx-proj").forEach((card) => {
        gsap.from(card.querySelectorAll(".kx-proj__name .w"), {
          yPercent: 120,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            containerAnimation: hTween,
            start: "left 72%",
            toggleActions: "play none none none",
          },
        });
        const yr = card.querySelector<HTMLElement>(".kx-proj__year-in");
        if (yr) {
          gsap.from(yr, {
            yPercent: 120,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              containerAnimation: hTween,
              start: "left 60%",
              toggleActions: "play none none none",
            },
          });
        }

        // "Explore" — a circular button that follows the cursor around the
        // card, the reference's expand_mouse. Pointer devices only; the name
        // itself is the keyboard/touch link, so this one stays out of the
        // tab order.
        const orb = card.querySelector<HTMLElement>(".kx-explore");
        if (orb && window.matchMedia("(pointer: fine)").matches) {
          gsap.set(orb, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.7 });
          const qx = gsap.quickTo(orb, "x", { duration: 0.45, ease: "power3" });
          const qy = gsap.quickTo(orb, "y", { duration: 0.45, ease: "power3" });
          // bound to the media context's own signal: StrictMode's second pass
          // (and any revert) drops these rather than stacking a second set on
          // top of quickTo functions whose tweens have already been killed
          const sig = { signal: ac.signal };
          card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            qx(e.clientX - r.left);
            qy(e.clientY - r.top);
          }, sig);
          card.addEventListener("pointerenter", () => {
            gsap.to(orb, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" });
          }, sig);
          card.addEventListener("pointerleave", () => {
            gsap.to(orb, { opacity: 0, scale: 0.7, duration: 0.3, ease: "power2.in" });
          }, sig);
        }
      });

      // ---- tail — vertical flow: standard clip-line and media reveals ----
      el.querySelectorAll<HTMLElement>(".kx-tail [data-lines]").forEach((h) => {
        wireClipLines(h, { scrub: true });
      });
      el.querySelectorAll<HTMLElement>(".kx-tail .k-media").forEach((frame) => {
        gsap.fromTo(
          frame,
          { "--clip": "12% 0% 12% 0%", "--sc": 1.3 },
          {
            "--clip": "0% 0% 0% 0%",
            "--sc": 1.2,
            ease: "power2.out",
            scrollTrigger: { trigger: frame, start: "top 88%", end: "top 45%", scrub: 1 },
          },
        );
        const img = frame.querySelector("img");
        if (img) {
          gsap.fromTo(
            img,
            { yPercent: 6 },
            {
              yPercent: -6,
              ease: "none",
              scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        }
      });
      // the mega word slides slowly against the scroll, like the finale
      const mega = el.querySelector<HTMLElement>(".kx-mega");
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

      const cierreEl = sec.querySelector<HTMLElement>(".kx-cierre");
      if (cierreEl) {
        ScrollTrigger.create({
          trigger: cierreEl,
          containerAnimation: hTween,
          start: "left 30%",
          end: "right left",
          onToggle: (self) => flat(self.isActive),
        });
      }

      return () => {
        ac.abort();
        cleanups.forEach((fn) => fn());
      };
    });

    return () => {
      mm.revert();
      // wireClipLines re-parents React-owned text nodes — put them back
      // BEFORE React unmounts this view, or navigation throws removeChild
      revertClipLines(el);
    };
  }, []);

  return (
    <div className="kx" ref={root}>
      {/* pin re-parents the section into a spacer; React owns this wrapper */}
      <div className="k-strip-wrap">
        <section className="k-strip kx-strip" ref={section} aria-label="KAR — all projects">
          <div className="k-strip-track" ref={track}>
            {/* 1 · INTRO — ink, the page's statement */}
            <div className="k-sp kx-intro">
              <span className="lbl">{indexPage.label}</span>
              <h1>
                {indexPage.intro.lines.map((l) => (
                  <span className="ln" key={l}>
                    {l}
                  </span>
                ))}
                <em className="accent">{indexPage.intro.accent}</em>
              </h1>
              <p className="side">{indexPage.intro.side}</p>
            </div>

            {/* 2 · SINGLE — white, one big flip frame */}
            <div className="k-sp kx-single" aria-label="A recent interior">
              <figure className="k-media k-flip" data-flip="rl" data-flip-group="x">
                <div className="k-flip__l">
                  <Image placeholder="blur" src={SINGLE.down.src} alt={SINGLE.down.alt} fill sizes="84vw" />
                </div>
                <div className="k-flip__l k-flip__up">
                  <Image placeholder="blur" src={SINGLE.up.src} alt={SINGLE.up.alt} fill sizes="84vw" />
                </div>
              </figure>
            </div>

            {/* 3 · PASSAGE — ink, serif lines that brighten as they cross */}
            <div className="k-sp kx-passage" aria-label="How we work">
              <p>
                {indexPage.passage.map((l) => (
                  <span className="kx-tline" key={l}>
                    {l}
                  </span>
                ))}
              </p>
            </div>

            {/* 4-8 · THE INDEX — one full screen per project */}
            {projects.map((p, i) => (
              <article className={`k-sp kx-proj theme-${indexPage.themes[i]}`} key={p.slug}>
                {/* big image on the left edge — flips right-to-left */}
                <figure className="kx-proj__big k-media k-flip" data-flip="rl" data-flip-group="x">
                  <div className="k-flip__l">
                    <Image placeholder="blur" src={BIG_UNDER[i].src} alt="" fill sizes="37vw" />
                  </div>
                  <div className="k-flip__l k-flip__up">
                    <Image placeholder="blur" src={p.img} alt={p.alt} fill sizes="37vw" />
                  </div>
                </figure>

                <div className="kx-proj__field">
                  {/* small frame above the name — flips the other way */}
                  <figure
                    className="kx-proj__small k-media k-flip"
                    data-flip="lr"
                    data-flip-group="x"
                    data-flip-start="left 55%"
                    data-flip-end="left 8%"
                  >
                    <div className="k-flip__l">
                      <Image placeholder="blur" src={p.img} alt="" fill sizes="12vw" />
                    </div>
                    <div className="k-flip__l k-flip__up">
                      <Image placeholder="blur" src={SMALLS[i].src} alt="" fill sizes="12vw" />
                    </div>
                  </figure>

                  <span className="kx-proj__year hold">
                    <span className="kx-proj__year-in">({p.year})</span>
                  </span>

                  <h2 className="kx-proj__name">
                    <a href={`/projects/${p.slug}`}>
                      {p.name.split(" ").map((w) => (
                        <span className="wh" key={w}>
                          <span className="w">{w}</span>
                        </span>
                      ))}
                    </a>
                  </h2>

                  <p className="kx-proj__blurb">{p.blurb}</p>
                  <span className="kx-proj__num" aria-hidden="true">{`0${i + 1}`}</span>
                  <span className="kx-proj__place">
                    {p.status === "soon" ? "Coming soon" : p.place}
                  </span>
                </div>

                {/* pointer-only twin of the name link — follows the cursor */}
                <a
                  className="kx-explore"
                  href={`/projects/${p.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  Explore
                </a>
              </article>
            ))}

            {/* 9 · CIERRE — coral, one framed flip, the strip's full stop */}
            <div className="k-sp kx-cierre" aria-label="A closing view">
              <figure
                className="kx-cierre__frame k-media k-flip"
                data-flip="bt"
                data-flip-group="x"
                data-flip-start="left 45%"
                data-flip-end="left 4%"
              >
                <div className="k-flip__l">
                  <Image placeholder="blur" src={CIERRE.down.src} alt={CIERRE.down.alt} fill sizes="52vw" />
                </div>
                <div className="k-flip__l k-flip__up">
                  <Image placeholder="blur" src={CIERRE.up.src} alt={CIERRE.up.alt} fill sizes="52vw" />
                </div>
              </figure>
            </div>
          </div>
        </section>
      </div>

      {/* ---- vertical tail — cream, the contact chapter ---- */}
      <div className="kx-tail">
        <section className="kx-chapter">
          <span className="kicker">{indexPage.tail.kicker}</span>
          <h2 data-lines>
            {indexPage.tail.title.lines.map((l) => (
              <span className="ln" key={l}>
                {l}
              </span>
            ))}
            <em className="accent">{indexPage.tail.title.accent}</em>
          </h2>
        </section>

        <section className="kx-double" aria-label="Two pictures">
          <figure className="k-media a">
            <Image placeholder="blur" src={collage[2].src} alt={collage[2].alt} fill sizes="(max-width: 860px) 92vw, 44vw" />
          </figure>
          <figure className="k-media b">
            <Image placeholder="blur" src={pool[4].src} alt={pool[4].alt} fill sizes="(max-width: 860px) 70vw, 26vw" />
          </figure>
        </section>

        <section className="kx-lines">
          <h3 data-lines>
            {indexPage.tail.linesTitle.lines.map((l) => (
              <span className="ln" key={l}>
                {l}
              </span>
            ))}
            <em className="accent">{indexPage.tail.linesTitle.accent}</em>
          </h3>
        </section>

        <section className="kx-cols">
          <div className="col">
            <p>{indexPage.tail.copy}</p>
            <a className="mail" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
            {/* the dialog, not a mailto: the address is made up, and a visitor's
                own mail app would send into nowhere without telling them */}
            <button
              className="k-pill is-ink"
              type="button"
              onClick={() => window.dispatchEvent(new Event("kar:contact"))}
            >
              {indexPage.tail.pill} <span aria-hidden>→</span>
            </button>
          </div>
        </section>

        <section className="kx-center" aria-label="Contact row">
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
        </section>

        <footer className="kx-foot">
          <div className="kx-mega" aria-hidden="true">
            {outro.mega}
          </div>
          <div className="kx-foot__cards">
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
          <div className="kx-foot__row">
            <span>
              {brand.word1} · {brand.year}
            </span>
            <a href="/">Back to the studio</a>
            <a href="#main">To top ↑</a>
          </div>
          <ConceptNote className="is-foot" />
        </footer>
      </div>
    </div>
  );
}
