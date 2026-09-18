"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  hero,
  statement,
  manifesto,
  values,
  projects,
  projectsIntro,
  collage,
  outro,
  pool,
} from "@/lib/content";
import { revertClipLines, wireClipLines, wireMedia, wireFlip, type FlipDir } from "@/lib/reveal";

// ============================================================================
// The whole journey is ONE continuous horizontal pinned strip — intro → hero
// image → statement → manifesto → values band → images → giant value words →
// projects filmstrip → coral cierre — panning left as you scroll. Only AFTER
// this single pin releases does the page become the vertical footer (Outro).
//
// This mirrors normalisboring.es's real anatomy: one pinned `.mod-scroll`
// track, then a normal vertical stack. Every reveal inside the pin is driven by
// the pan tween (containerAnimation) because vertical ScrollTriggers never fire
// while the section is pinned.
// ============================================================================

// Value-word horizontal drift (vw), net across each word's transit:
// STONE slides RIGHT +12, LIGHT slides LEFT −8.4, SILENCE slides RIGHT +20.
const WORD_DELTA = [12, -8.4, 20];

// ---------------------------------------------------------------------------
// THE CLOSE — authored in the numbers the scroll rail shows (page %), because
// this stretch is choreography rather than transit. The rail reads:
//
//   64→66 the last project travels the last of its distance and GLIDES to a
//         stop with its left edge flush against the viewport's (it would get
//         there on its own at ~65.3 — see lastArrival() — so the last stretch
//         is stretched out and eased instead of ending early and idling)
//   66→67 it stands still
//   67→68 the vertical carousel (three photos + "Start yours") rises from below
//   68→69 the blank white half fills with the statement copy
//   70    the coral sheet reaches the right edge — not one point sooner —
//         and sweeps, pushing the rail out of view
//   73    the coral is full-bleed and STOPS; its framed image lands centred
//   73→74→75  the image swaps to the second photo, bottom-to-top: half, then all
// ---------------------------------------------------------------------------
const CLOSE = {
  enter: 64, // last project's closing travel starts here…
  parked: 66, // …and lands flush against the left edge here
  riseFrom: 67,
  riseTo: 68,
  liftTo: 68,
  textFrom: 68,
  textTo: 69,
  coral: 70, // coral's leading edge touches the viewport's right edge
  coralFull: 73, // coral fills the screen, image centred; it stops here
  swapTo: 75, // …and the photo swap runs 73 → 74 (half) → 75 (whole)
} as const;

export default function Strip() {
  const section = useRef<HTMLElement | null>(null);
  const track = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    if (!sec || !tr) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // teardown for anything gsap's context can't revert on its own (global
      // ScrollTrigger listeners); run when the media context reverts
      const cleanups: Array<() => void> = [];
      // ---- FINAL-WIDTH pan distance -------------------------------------
      // The accordion GROWS the track as you scroll — projects arrive at 15vw
      // and expand (two to 60vw, the last to 100vw) and STAY expanded. The pan
      // must travel the FINAL track width − viewport or the strip under/over-
      // shoots. So we measure the track with every project forced to its FINAL
      // width, then restore whatever inline width each one actually has now.
      const projItems = () => Array.from(tr.querySelectorAll<HTMLElement>(".k-sp-project"));
      const finalDistance = () => {
        const items = projItems();
        const saved = items.map((el) => el.style.width); // current inline width (px or vw)
        items.forEach((el, i) => {
          el.style.width = i === items.length - 1 ? "100vw" : "60vw";
        });
        // The cierre is the LAST thing in the track and it waits off-screen on
        // a positive x. A transform DOES enlarge an ancestor's scrollWidth, so
        // measuring with it applied would fold that offset into the very pan
        // distance the offset is solved against — a feedback loop that made
        // this number drift by a few hundred px. Zero it for the read.
        const coral = tr.querySelector<HTMLElement>(".k-sp-cierre");
        const coralX = coral ? (gsap.getProperty(coral, "x") as number) : 0;
        if (coral && coralX) gsap.set(coral, { x: 0 });
        const w = tr.scrollWidth; // forced reflow at final widths
        if (coral && coralX) gsap.set(coral, { x: coralX });
        items.forEach((el, i) => {
          el.style.width = saved[i];
        });
        return w - window.innerWidth;
      };

      // ---- the single pin + pan (travels the FINAL, fully-expanded width) ----
      const hTween = gsap.to(tr, {
        x: () => -finalDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          pin: true,
          scrub: 1,
          end: () => `+=${finalDistance()}`,
          invalidateOnRefresh: true,
          // Nav map: a panel's left edge meets the viewport left when scrollY
          // has advanced by that panel's layout offsetLeft (pan is 1:1). Lets
          // the menu jump into mid-pin panels; recomputed on every refresh.
          onRefresh: () => {
            const stripTop = sec.offsetTop;
            const map: Record<string, number> = {};
            const grab = (href: string, sel: string) => {
              const el = tr.querySelector<HTMLElement>(sel);
              if (el) map[href] = stripTop + el.offsetLeft;
            };
            grab("#studio", ".k-sp-manifesto");
            grab("#values", ".k-sp-words");
            grab("#projects", ".k-sp-project");
            (window as unknown as { __karNav?: Record<string, number> }).__karNav = map;
          },
        },
      });

      // ---- page-percentage windows ---------------------------------------
      // The closing beats are authored against the number the scroll rail
      // shows, not against a panel's transit, so they can be read straight off
      // the page: 66 = statement panel parked, 68→69 = its copy fills, 70 =
      // the coral arrives. Numeric ScrollTrigger start/end ARE absolute scroll
      // positions, so these need no trigger element and no containerAnimation.
      const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
      const at = (pct: number) => (maxScroll() * pct) / 100;
      // last scroll position at which the strip is still pinned — the frame the
      // whole pan lands on. The pan is 1:1 with scroll, so this doubles as the
      // clock the cierre's arrival is solved against. Read off the pin's own
      // trigger: it is already exactly this number, cached, and asking for it
      // costs no reflow (finalDistance() forces one every call).
      const pinEnd = () => hTween.scrollTrigger?.end ?? sec.offsetTop + finalDistance();
      const pageST = (from: number, to: number, scrub: number | boolean = 1): ScrollTrigger.Vars => ({
        start: () => at(from),
        end: () => at(to),
        scrub,
        invalidateOnRefresh: true,
      });
      // Scroll position at which the LAST project's left edge meets the
      // viewport's. The pan is 1:1 with scroll, so this is simply that panel's
      // layout offset — measured with every project forced to its FINAL width,
      // the same trick the pan distance uses. It is ~65.3% at 1440px wide, but
      // it is NOT a fixed percentage: the strip scales with vw while the footer
      // below it does not, so the two drift apart on other viewports. Reading
      // it from layout is what keeps the panel parking exactly flush, and the
      // carousel waiting for it, at any width.
      const lastArrival = () => {
        const items = projItems();
        if (!items.length) return at(CLOSE.riseFrom);
        const saved = items.map((el) => el.style.width);
        items.forEach((el, i) => {
          el.style.width = i === items.length - 1 ? "100vw" : "60vw";
        });
        const l = items[items.length - 1].offsetLeft; // forced reflow
        items.forEach((el, i) => {
          el.style.width = saved[i];
        });
        return sec.offsetTop + l;
      };
      // …and the vertical beats never start before it has arrived
      const riseStart = () => Math.max(at(CLOSE.riseFrom), lastArrival());
      const riseST = (to: number, scrub = 1): ScrollTrigger.Vars => ({
        start: riseStart,
        end: () => riseStart() + at(to) - at(CLOSE.riseFrom),
        scrub,
        invalidateOnRefresh: true,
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

      // ---- Panel 1 · INTRO — headline reveals behind the intro curtain ----
      const introLines = sec.querySelector<HTMLElement>(".k-sp-intro h1");
      if (introLines) wireClipLines(introLines, { delay: 1.7, stagger: 0.1 });
      gsap.from(sec.querySelector(".k-sp-intro .k-sp-sub"), {
        opacity: 0,
        y: 18,
        duration: 0.8,
        ease: "power2.out",
        delay: 2.3,
      });

      // ---- full-bleed images — subtle inner camera-slide as they cross ----
      sec.querySelectorAll<HTMLElement>(".k-sp-full").forEach((frame) => {
        gsap.fromTo(
          frame,
          { "--tx": "6%" },
          {
            "--tx": "-6%",
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              containerAnimation: hTween,
              start: "left right",
              end: "right left",
              scrub: 1,
            },
          },
        );
      });

      // ---- single-photo framed images — clip-wipe reveal + drift on entry ----
      sec.querySelectorAll<HTMLElement>(".k-sp-frame:not(.k-flip)").forEach((frame) => {
        wireMedia(frame, {
          dir: (frame.dataset.dir as "up" | "down" | "left" | "right") || "up",
          axis: "x",
          amount: 5,
          container: hTween,
        });
      });

      // ---- flipMedia frames — top photo wipes away to reveal the one beneath ----
      sec.querySelectorAll<HTMLElement>(".k-flip:not([data-flip-group])").forEach((frame) => {
        wireFlip(frame, {
          container: hTween,
          dir: (frame.dataset.flip as FlipDir) || "rl",
          // a frame may name its own window (the hero's runs from dead centre)
          start: frame.dataset.flipStart,
          end: frame.dataset.flipEnd,
          ease: frame.dataset.flipEase,
          pageFrom: frame.dataset.flipPageFrom ? Number(frame.dataset.flipPageFrom) : undefined,
          pageTo: frame.dataset.flipPageTo ? Number(frame.dataset.flipPageTo) : undefined,
        });
      });
      // (the images panel's two frames share one page-percentage window, 31→33,
      // declared on the elements — so they still change together, and the
      // generic wiring above drives them)

      // ---- Panel 3 · STATEMENT — clip-y line reveal on horizontal entry ----
      // Its LAST line then travels left → right, keyed to the page percentage
      // the rail shows (10% → 12%), and comes to rest exactly where the next
      // image frame begins. Distances are measured at refresh, with x zeroed
      // first so the reading is never polluted by the tween's own offset.
      const accent = sec.querySelector<HTMLElement>(".k-sp-statement .accent");
      // Stop against the panel that CARRIES the next image, not the frame
      // inside it: that panel is opaque and paints over the statement, so
      // resting on the frame's own edge would bury the last few letters.
      const nextFrame = sec.querySelector<HTMLElement>(".k-sp-manifesto");
      if (accent && nextFrame) {
        const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
        // how far left the line can sit before its glyphs leave their column,
        // and how far right it can go before it touches the next frame
        const slack = () => {
          gsap.set(accent, { x: 0 });
          const box = accent.getBoundingClientRect();
          const inner = accent.querySelector(".k-clipline__i") ?? accent;
          const r = document.createRange();
          r.selectNodeContents(inner);
          const textW = r.getBoundingClientRect().width;
          return Math.max(0, box.width - textW);
        };
        const gap = () => {
          gsap.set(accent, { x: 0 });
          // the line is right-aligned, so its glyphs already end at the block's
          // right edge; 18px leaves the italic's overhang a little air
          const textRight = accent.getBoundingClientRect().right;
          return Math.max(0, nextFrame.getBoundingClientRect().left - textRight - 18);
        };
        gsap.fromTo(
          accent,
          { x: () => -slack() },
          {
            x: () => gap(),
            // eases out of rest and back into it, so the line drifts rather
            // than snaps — the same travel spread over a much longer window
            ease: "power1.inOut",
            scrollTrigger: {
              start: () => (maxScroll() * 10) / 100,
              end: () => (maxScroll() * 13.5) / 100,
              // a lagging scrub: the line catches up to the scroll instead of
              // tracking it frame-for-frame
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      const stmt = sec.querySelector<HTMLElement>(".k-sp-statement h2");
      if (stmt) wireClipLines(stmt, { container: hTween, stagger: 0.1 });

      // ---- Panel 4 · MANIFESTO — lines brighten ONE AFTER ANOTHER (top→bottom)
      //      via a single scrubbed timeline with a per-line stagger, so the
      //      colour cascades line by line as the panel crosses (reference). ----
      const mtext = sec.querySelector<HTMLElement>(".k-sp-mtext");
      if (mtext) {
        gsap.fromTo(
          mtext.querySelectorAll(".k-sp-mline"),
          { opacity: 0.18 },
          {
            opacity: 1,
            duration: 0.4,
            ease: "none",
            stagger: 0.3, // each line lags the one above → cascading reveal
            scrollTrigger: {
              trigger: mtext,
              containerAnimation: hTween,
              start: "left 85%",
              end: "left 20%",
              scrub: true,
            },
          },
        );
      }

      // ---- Panel 5 · VALUES BAND — scrubbed drift under the CSS marquee ----
      const valInner = sec.querySelector<HTMLElement>(".k-sp-valinner");
      if (valInner) {
        gsap.fromTo(
          valInner,
          { yPercent: 8 },
          {
            yPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: sec.querySelector(".k-sp-valband"),
              containerAnimation: hTween,
              start: "left right",
              end: "right left",
              scrub: 0.5,
            },
          },
        );
      }

      // ---- Panel 7 · VALUE WORDS — each giant word slides at its own rate ----
      const wordsPanel = sec.querySelector<HTMLElement>(".k-sp-words");
      if (wordsPanel) {
        wordsPanel.querySelectorAll<HTMLElement>(".k-sp-word").forEach((word, i) => {
          const half = (WORD_DELTA[i] ?? 0) / 2; // net = 2×half (signed → direction)
          gsap.fromTo(
            word,
            { x: () => (-half * window.innerWidth) / 100 },
            {
              x: () => (half * window.innerWidth) / 100,
              ease: "power2.out",
              scrollTrigger: {
                trigger: wordsPanel,
                containerAnimation: hTween,
                start: "left right",
                end: "right left",
                scrub: 1,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        // Left caption swaps per active word — scrubbed across the traverse.
        const caps = wordsPanel.querySelectorAll<HTMLElement>(".k-sp-note");
        if (caps.length === 3) {
          gsap.set(caps, { opacity: 0, y: 26 });
          const wtl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: wordsPanel,
              containerAnimation: hTween,
              start: "left 72%",
              end: "right 60%",
              scrub: 1,
            },
          });
          for (let i = 0; i < 3; i++) {
            const t = i * 3;
            wtl.to(caps[i], { opacity: 1, y: 0, duration: 1 }, t + 0.2);
            if (i < 2) wtl.to(caps[i], { opacity: 0, y: -26, duration: 0.8 }, t + 2.6);
          }
        }

        // Cursor-follow imagery (the reference's .follow__mouse): ONE floating
        // box trails the pointer; entering a word's line brings ITS image, the
        // new photo wiping top→bottom over the previous INSIDE the same box.
        // The box persists between lines and hides on leaving the panel.
        const follow = wordsPanel.querySelector<HTMLElement>(".k-follow");
        if (follow && !wordsPanel.dataset.followwired) {
          wordsPanel.dataset.followwired = "1"; // StrictMode: never wire twice
          const fimgs = Array.from(follow.querySelectorAll<HTMLElement>(".k-follow__img"));
          gsap.set(follow, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6 });
          gsap.set(fimgs, { "--fclip": "100% 0% 0% 0%" });
          const qx = gsap.quickTo(follow, "x", { duration: 0.5, ease: "power3" });
          const qy = gsap.quickTo(follow, "y", { duration: 0.5, ease: "power3" });
          wordsPanel.addEventListener("pointermove", (e) => {
            const r = wordsPanel.getBoundingClientRect();
            qx(e.clientX - r.left);
            qy(e.clientY - r.top);
          });
          let active = -1;
          let zTop = 1;
          const show = (i: number) => {
            if (i === active) return;
            active = i;
            gsap.to(follow, { opacity: 1, scale: 1, duration: 0.33, ease: "power2.out" });
            const img = fimgs[i];
            img.style.zIndex = String(++zTop); // new photo covers the previous
            // reference: clip wipes DOWN from the top + a zoom that settles
            gsap.fromTo(
              img,
              { "--fclip": "100% 0% 0% 0%" },
              { "--fclip": "0% 0% 0% 0%", duration: 1.25, ease: "power3.out" },
            );
            const inner = img.querySelector("img");
            if (inner) gsap.fromTo(inner, { scale: 2 }, { scale: 1, duration: 2, ease: "power2.out" });
          };
          wordsPanel.querySelectorAll<HTMLElement>(".k-sp-row").forEach((row, i) => {
            row.addEventListener("pointerenter", () => show(i));
          });
          wordsPanel.addEventListener("pointerleave", () => {
            active = -1;
            gsap.to(follow, { opacity: 0, scale: 0.6, duration: 0.33, ease: "power2.in" });
          });
        }
      }

      // ---- Panel 8 · PROJECTS — accordion + last-item pivot -------------
      // Intro-panel copy: a single line-rise on horizontal entry.
      const introCopy = sec.querySelector<HTMLElement>(".k-projintro-copy .in");
      if (introCopy) {
        gsap.from(introCopy, {
          yPercent: 110,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sec.querySelector(".k-sp-projintro"),
            containerAnimation: hTween,
            start: "left 72%",
            toggleActions: "play none none none",
          },
        });
      }

      // Per-item band reveal — a PAUSED, TIMED timeline (year → place → pill →
      // name chars). The hidden initial states are set HERE (motion block only)
      // so reduced-motion / no-JS never hide the band text. A 0.005 step tween
      // PLAYS it at half-expansion and REVERSES it fast (timeScale 2.5) on the
      // way back — the reference's textProject_tl pattern.
      const buildBandTL = (scope: HTMLElement) => {
        const yr = scope.querySelector<HTMLElement>(".band .year .in");
        const pl = scope.querySelector<HTMLElement>(".band .place .in");
        const pill = scope.querySelector<HTMLElement>(".band .row .k-pill");
        const chars = scope.querySelectorAll<HTMLElement>(".band h3 .ch");
        gsap.set([yr, pl].filter(Boolean) as HTMLElement[], { yPercent: 110 });
        gsap.set(chars, { yPercent: 110 });
        if (pill) gsap.set(pill, { yPercent: 110, opacity: 0 });
        const tl = gsap.timeline({ paused: true });
        if (yr) tl.to(yr, { yPercent: 0, duration: 0.33, ease: "power2.out" }, 0);
        if (pl) tl.to(pl, { yPercent: 0, duration: 0.33, ease: "power2.out" }, 0.2);
        if (pill) tl.to(pill, { yPercent: 0, opacity: 1, duration: 0.33, ease: "power2.out" }, 0.4);
        tl.to(chars, { yPercent: 0, duration: 0.25, ease: "power2.out", stagger: 0.05 }, 0.5);
        return tl;
      };

      // White statement reveal (last item, right side) — PAUSED, TIMED.
      const buildWhiteTL = (white: HTMLElement) => {
        const lbl = white.querySelector<HTMLElement>(".lbl");
        const lines = white.querySelectorAll<HTMLElement>(".stmt .in");
        const sub = white.querySelector<HTMLElement>(".sub .in");
        if (lbl) gsap.set(lbl, { opacity: 0, y: 18 });
        gsap.set(lines, { yPercent: 120 });
        if (sub) gsap.set(sub, { yPercent: 100 });
        const tl = gsap.timeline({ paused: true });
        if (lbl) tl.to(lbl, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0);
        tl.to(lines, { yPercent: 0, duration: 0.62, ease: "power3.out", stagger: 0.09 }, 0.1);
        if (sub) tl.to(sub, { yPercent: 0, duration: 0.5, ease: "power2.out" }, 0.5);
        return tl;
      };

      const items = projItems();
      if (items.length) {
        const last = items[items.length - 1];
        const t = items.length - 1; // timeline position where the pivot begins

        const rail = last.querySelector<HTMLElement>(".rail")!;
        const proj = last.querySelector<HTMLElement>(".proj")!;
        const carousel = last.querySelector<HTMLElement>(".carousel")!;
        const cells = last.querySelectorAll<HTMLElement>(".carousel .cell.img");
        const white = last.querySelector<HTMLElement>(".white")!;
        const whiteTL = buildWhiteTL(white);

        // ONE master timeline drives the accordion AND the last-item pivot,
        // triggered off the FIRST item — its left edge is stable (expansion only
        // pushes rightward), so the beat mapping never DRIFTS. Because every
        // property's tweens sit SEQUENTIALLY on this one timeline, nothing ever
        // fights over `width` (the last item goes 15→60 at the accordion, then
        // 60→100 at the pivot, back to back).
        const master = gsap.timeline({
          scrollTrigger: {
            trigger: items[0], // #projects — stable left edge
            containerAnimation: hTween,
            start: "left 80%",
            // 60% of travel per accordion item + 70% for the last-item pivot
            end: () => "+=" + (60 * items.length + 70) + "%",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        // Accordion — each item expands 15→60vw as it crosses and STAYS open;
        // the image area shrinks so the coloured band grows; the band text plays
        // its timed reveal at half-expansion (the 0.005 step-tween pattern).
        items.forEach((item, i) => {
          const isLast = item === last;
          // for the last item the animated card lives inside .proj (in the rail)
          const scope = isLast ? proj : item;
          const photo = scope.querySelector<HTMLElement>(".photo");
          const bandTL = buildBandTL(scope);
          gsap.set(item, { width: "15vw" });
          if (isLast) gsap.set(rail, { width: "15vw" });
          if (photo) gsap.set(photo, { height: "87svh" });

          master.fromTo(item, { width: "15vw" }, { width: "60vw", duration: 1, ease: "power1.inOut" }, i);
          if (isLast) master.fromTo(rail, { width: "15vw" }, { width: "60vw", duration: 1, ease: "power1.inOut" }, i);
          if (photo) master.fromTo(photo, { height: "87svh" }, { height: "66.6svh", duration: 1, ease: "power1.inOut" }, i);
          master.to({ v: 0 }, {
            v: 1,
            duration: 0.005,
            onComplete: () => bandTL.timeScale(1).play(),
            onReverseComplete: () => bandTL.timeScale(2.5).reverse(),
          }, i + 0.5);
        });

        // Pivot — flows straight out of the last item's expansion (t = index of
        // last). The direction changes to TOP-TO-BOTTOM: a vertical carousel
        // rises from below while the project card lifts away behind it.
        gsap.set(proj, { yPercent: 0 });
        gsap.set(carousel, { yPercent: 100 });
        gsap.set(cells, { height: "30svh" });

        master
          // Wrapper grows 60→100vw and the rail narrows 60→42.5vw, so the white
          // statement slides into view on the right. Kept brisk so the wrapper
          // is a full 100vw before the panel reaches the viewport's left edge.
          .to(last, { width: "100vw", duration: 0.6, ease: "power1.inOut" }, t + 1)
          .to(rail, { width: "42.5vw", duration: 0.6, ease: "power1.inOut" }, t + 1);

        // THE DIRECTION CHANGES to top-to-bottom — and it waits for the panel
        // to ARRIVE. These three sit on page-percentage windows rather than on
        // the master so they fire against the rail's numbers: nothing rises
        // until the last project's left edge is flush with the viewport's.
        gsap.fromTo(
          carousel,
          { yPercent: 100 },
          { yPercent: 0, ease: "power2.out", scrollTrigger: riseST(CLOSE.riseTo) },
        );
        gsap.fromTo(
          cells,
          { height: "30svh" },
          { height: "25svh", ease: "power1.inOut", scrollTrigger: riseST(CLOSE.riseTo) },
        );
        // the project card lifts away behind the rising carousel — spread over
        // a longer window so the beat between the rise and the copy isn't dead
        gsap.fromTo(
          proj,
          { yPercent: 0 },
          { yPercent: -66.6, ease: "none", scrollTrigger: riseST(CLOSE.liftTo) },
        );
        // …then the blank white half FILLS with the statement — label, giant
        // lines, paragraph — scrubbed, so it literally fills as you scroll from
        // 68 to 69 and empties again on the way back up.
        ScrollTrigger.create({
          animation: whiteTL,
          ...pageST(CLOSE.textFrom, CLOSE.textTo, 0.6),
        });

        // The left images drift INSIDE their frames through the dwell —
        // translate only (the CSS overscans them), size untouched. Lives on
        // the master so its beat mapping can't drift with accordion layout.
        cells.forEach((cell, ci) => {
          const im = cell.querySelector("img");
          if (im) {
            master.fromTo(
              im,
              { yPercent: ci % 2 ? 5 : -5 },
              { yPercent: ci % 2 ? -5 : 5, ease: "none", duration: 1.655 },
              t + 1,
            );
          }
        });

        // THE GLIDE + THE HOLD (reference mechanic), in one x-track:
        //   64 → 66  the panel is slowed on its way in so its left edge comes
        //            to REST flush against the viewport's at 66 rather than
        //            arriving early (~65.3) and idling
        //   66 → 70  it STANDS STILL — x adds back exactly the pixels the pan
        //            takes away (the pan is 1:1 with scroll, so the offset is
        //            simply the scroll travelled)
        // It lets go the moment the coral arrives, so from there the coral —
        // which closes faster than the pan — visibly pushes the rail out of
        // view rather than merely following it.
        const parkAt = () => Math.max(at(CLOSE.parked), lastArrival());
        const glideFrom = () => Math.min(at(CLOSE.enter), parkAt() - 1);
        const glide = { p: 0 };
        // eased so the panel decelerates into the edge instead of stopping dead
        const slowIn = gsap.parseEase("power2.in");
        const drive = () => {
          const a = glideFrom();
          const y = a + glide.p * (at(CLOSE.coral) - a);
          const park = parkAt();
          const owed = park - lastArrival(); // px the glide has to give back
          gsap.set(last, {
            x: y <= park ? owed * slowIn((y - a) / (park - a)) : owed + (y - park),
          });
        };
        drive();
        gsap.to(glide, {
          p: 1,
          ease: "none",
          onUpdate: drive,
          scrollTrigger: {
            start: glideFrom,
            end: () => at(CLOSE.coral),
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: drive,
          },
        });
        ScrollTrigger.addEventListener("refresh", drive);
        cleanups.push(() => ScrollTrigger.removeEventListener("refresh", drive));
      }

      // ---- Panel 9 · CIERRE — frame drifts in from the right and lands
      //      CENTERED exactly at pin end, then a final clip-wipe beat ----
      const cierre = sec.querySelector<HTMLElement>(".k-sp-cierre-frame");
      const cierrePanel = sec.querySelector<HTMLElement>(".k-sp-cierre");
      if (cierre && cierrePanel) {
        // ARRIVAL — the coral is parked off the right edge until the rail reads
        // 70, sweeps the whole screen by 73, and then STOPS: from 73 to the pin
        // end its x cancels the pan exactly, so the sheet stands still and the
        // last beats (image centred, then the photo swap) play against a
        // motionless field. Sweeping in three rail points means it closes at
        // ~2.5× the pan — which is what makes it read as pushing the project
        // out of view rather than trailing behind it.
        // Both x's are WRITTEN from live values every frame rather than
        // recorded once into a tween: the sheet's offset depends on the page's
        // own scroll height, and that is only final AFTER the refresh pass
        // that sizes the pin spacer — a value captured during the refresh is a
        // pass behind, and this one has to be exact to the pixel.
        // The frame's own box only moves on resize, so it is cached.
        let home = { left: 0, w: 0 };
        const measure = () => {
          home = { left: cierre.offsetLeft, w: cierre.offsetWidth };
        };
        measure();
        const arrive = { p: 0 };
        const place = () => {
          const a = at(CLOSE.coral);
          const full = at(CLOSE.coralFull);
          const y = a + arrive.p * (pinEnd() - a);
          const k = Math.min(1, Math.max(0, (y - a) / (full - a)));
          // where the sheet's left edge should BE on screen: one viewport out
          // at 70, flush at 73, and there it stays
          const want = window.innerWidth * (1 - k);
          gsap.set(cierrePanel, { x: want - (pinEnd() - y) });
          // counter-pan drift INSIDE the sheet: the frame rides in a little
          // behind the coral's leading edge and lands dead centre of the
          // VIEWPORT — not of the sheet — on the same beat, 73, then holds
          const from = 110 - home.left;
          const to = (window.innerWidth - home.w) / 2 - home.left;
          gsap.set(cierre, { x: from + (to - from) * k });
        };
        place();
        gsap.to(arrive, {
          p: 1,
          ease: "none",
          onUpdate: place,
          scrollTrigger: {
            start: () => at(CLOSE.coral),
            end: () => pinEnd(),
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measure();
              place();
            },
          },
        });
        // fires once the WHOLE refresh cycle is done, so the height is settled
        const settle = () => {
          measure();
          place();
        };
        ScrollTrigger.addEventListener("refresh", settle);
        cleanups.push(() => ScrollTrigger.removeEventListener("refresh", settle));

        // Arrival reveal — the image's left side is still hidden as the sheet's
        // own edge uncovers it, and the zoom settles with it. Short: past this
        // the coral's leading edge is doing the revealing on its own, and a
        // longer wipe would fight it and leave an empty coral hole.
        gsap.fromTo(
          cierre,
          { "--clip": "0% 0% 0% 100%", "--sc": 1.36 },
          {
            "--clip": "0% 0% 0% 0%",
            "--sc": 1.2,
            ease: "power2.out",
            scrollTrigger: pageST(CLOSE.coral, CLOSE.coral + 1),
          },
        );

        // Centred flip — from the beat the image lands centred (73), two more
        // scrolls swap the photo BOTTOM-TO-TOP: the top layer's bottom inset
        // grows so the second photo rises from below. Linear, so the midpoint
        // of the window is exactly the halfway point of the swap: 74 = half
        // the new photo, 75 = all of it.
        const up = cierre.querySelector<HTMLElement>(".k-flip__up");
        if (up) {
          gsap.fromTo(
            up,
            { "--flipclip": "0% 0% 0% 0%" },
            {
              "--flipclip": "0% 0% 100% 0%",
              ease: "none",
              scrollTrigger: pageST(CLOSE.coralFull, CLOSE.swapTo),
            },
          );
        }
      }

      // the coral owns the screen from ~73 to the end of the pin, and stays
      // on screen while the strip scrolls away
      ScrollTrigger.create({
        start: () => at(CLOSE.coralFull - 0.5),
        end: () => pinEnd() + window.innerHeight,
        onToggle: (self) => flat(self.isActive),
      });

      // ---- arriving WITH a #hash (the menu on /projects sends "/#studio") —
      // the browser's own jump is wrong here: inside the pin a panel lives at
      // an x-offset, not a y one. Once the nav map is published, ride the
      // strip there. Under reduced motion the strip is a vertical stack and
      // the native jump already landed right, so this block never runs.
      const hash = window.location.hash;
      if (hash.length > 1) {
        const toHash = () => {
          const w = window as unknown as { __karNav?: Record<string, number>; __lenis?: { scrollTo: (t: number | HTMLElement, o?: object) => void } };
          const mapped = w.__karNav?.[hash];
          if (mapped != null) {
            w.__lenis?.scrollTo(mapped, {});
            return;
          }
          // a hash is arbitrary user-supplied text — "#2024" or "#a:b" are legal
          // URLs but invalid selectors, and querySelector THROWS on those
          try {
            const target = document.querySelector<HTMLElement>(hash);
            if (target) w.__lenis?.scrollTo(target, {});
          } catch {
            /* not a selector — nothing to scroll to */
          }
        };
        // after the first full refresh, when the pin spacer has its true size
        const t = window.setTimeout(toHash, 500);
        cleanups.push(() => window.clearTimeout(t));
      }

      return () => cleanups.forEach((fn) => fn());
    });

    return () => {
      mm.revert();
      // put the DOM back exactly as React rendered it before it unmounts —
      // otherwise navigating to a project page throws removeChild and the
      // whole page render is lost
      revertClipLines(sec);
      delete (window as unknown as { __karNav?: Record<string, number> }).__karNav;
    };
  }, []);

  return (
    // ScrollTrigger's pin MOVES .k-strip into a .pin-spacer it creates. Without
    // this wrapper React would still expect .k-strip directly under <main>, and
    // unmounting (navigating to a project page) would throw removeChild and
    // lose the render. React owns the wrapper, GSAP never touches it, so the
    // deletion boundary stays valid. display:contents keeps layout identical.
    <div className="k-strip-wrap">
      <section className="k-strip" id="top" ref={section} aria-label="KAR — the studio">
      <div className="k-strip-track" ref={track}>
        {/* 1 · INTRO — 80vw */}
        <div className="k-sp k-sp-intro">
          <h1 className="k-hero-lines">
            {hero.lines.map((l) => (
              <span className="ln" key={l}>
                {l}
              </span>
            ))}
            <em className="accent">{hero.accent}</em>
          </h1>
          <p className="k-sp-sub">{hero.sub}</p>
        </div>

        {/* 2 · HERO IMAGE — 91vw · full image + overlapping framed image */}
        <div className="k-sp k-sp-hero" aria-label="Selected interior">
          <figure className="k-sp-full k-media">
            <Image placeholder="blur" src={collage[0].src} alt={collage[0].alt} fill sizes="83vw" priority />
          </figure>
          {/* the small frame swaps its photo TOP→BOTTOM, keyed to how far
              through the page you are — the same number the scroll rail shows:
              it starts at 7%, is half changed at 8% and complete at 9% */}
          <figure
            className="k-sp-frame k-media k-flip"
            data-flip="tb"
            data-flip-page-from="7"
            data-flip-page-to="9"
            data-flip-ease="none"
          >
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[0].src} alt="" fill sizes="43vw" priority />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={collage[1].src} alt={collage[1].alt} fill sizes="43vw" priority />
            </div>
          </figure>
        </div>

        {/* 3 · STATEMENT — 83vw */}
        <div className="k-sp k-sp-statement">
          <h2>
            {statement.lines.map((l) => (
              <span className="ln" key={l}>
                {l}
              </span>
            ))}
            <em className="accent">{statement.accent}</em>
          </h2>
        </div>

        {/* 4 · MANIFESTO — 150vw · dark · stepped-diagonal frames + bright text */}
        <div className="k-sp k-sp-manifesto" id="studio">
          {/* the big frame swaps first — untouched at 17%, half at 18%, whole
              at 19%, all while it sits square in the middle of the screen */}
          <figure
            className="k-sp-frame k-sp-mA k-media k-flip"
            data-flip="rl"
            data-flip-page-from="17"
            data-flip-page-to="19"
            data-flip-ease="none"
          >
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[1].src} alt="" fill sizes="56vw" />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={collage[2].src} alt={collage[2].alt} fill sizes="56vw" />
            </div>
          </figure>
          {/* the small one follows a beat later — half at 21%, whole at 22% */}
          <figure
            className="k-sp-frame k-sp-mB k-media k-flip"
            data-flip="lr"
            data-flip-page-from="20"
            data-flip-page-to="22"
            data-flip-ease="none"
          >
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[2].src} alt="" fill sizes="31vw" />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={collage[3].src} alt={collage[3].alt} fill sizes="31vw" />
            </div>
          </figure>
          <div className="k-sp-mtext" aria-label="Studio manifesto">
            {manifesto.map((line) => (
              <span className="k-sp-mline" key={line}>
                {line}
              </span>
            ))}
          </div>
        </div>

        {/* 5 · VALUES BAND — 15vw · rotated vertical marquee */}
        <div className="k-sp k-sp-valband">
          <div className="k-sp-valinner" aria-hidden="true">
            <div className="k-sp-marquee">
              <span>
                {Array.from({ length: 6 }).map((_, i) => (
                  <span className="unit" key={i}>
                    {values.label} <i>✳</i>{" "}
                  </span>
                ))}
              </span>
            </div>
          </div>
          <span className="k-sp-valband-fallback">{values.label}</span>
        </div>

        {/* 6 · IMAGES — 89vw · full image + overlapping framed image */}
        <div className="k-sp k-sp-images" aria-label="Interior studies">
          {/* both change together over 31%→33% (half at 32%). The big one is
              uncovered from the LEFT... */}
          <figure
            className="k-sp-full k-media k-flip"
            data-flip="rl"
            data-flip-page-from="31"
            data-flip-page-to="33"
            data-flip-ease="none"
          >
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[3].src} alt="" fill sizes="71vw" />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={values.items[0].img} alt={values.items[0].alt} fill sizes="71vw" />
            </div>
          </figure>
          {/* ...and the small one from the RIGHT, so they open against each other */}
          <figure
            className="k-sp-frame k-media k-flip"
            data-flip="lr"
            data-flip-page-from="31"
            data-flip-page-to="33"
            data-flip-ease="none"
          >
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[4].src} alt="" fill sizes="41vw" />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={values.items[1].img} alt={values.items[1].alt} fill sizes="41vw" />
            </div>
          </figure>
        </div>

        {/* 7 · VALUE WORDS — 113vw · three giant words, each in its own face.
            The imagery lives in ONE cursor-follow box (the reference's
            .follow__mouse): it appears at the pointer, trails it, and when the
            cursor reaches the NEXT word line the next image wipes in top→bottom
            over the previous INSIDE the same box. First in the DOM → painted
            behind the words so the glyphs blend through it. */}
        <div className="k-sp k-sp-words" id="values">
          <div className="k-follow" aria-hidden="true">
            {[collage[4].src, pool[5].src, pool[6].src].map((src, i) => (
              <div className={`k-follow__img f${i + 1}`} key={src.src + i}>
                <Image placeholder="blur" src={src} alt="" fill sizes="300px" />
              </div>
            ))}
          </div>
          {values.items.map((v, i) => (
            <div className={`k-sp-row r${i + 1}`} key={v.n}>
              <span className="k-sp-wnum" aria-hidden="true">
                {v.n}
              </span>
              <h3 className={`k-sp-word w${i + 1}`}>{v.word}</h3>
              <div className="k-sp-note">
                <span className="n">{v.n}</span>
                <p>{v.copy}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 8a · PROJECTS INTRO — narrow paper panel; copy parked bottom-left */}
        <div className="k-sp k-sp-projintro" aria-label="Projects">
          <span className="lbl">Projects</span>
          <p className="k-projintro-copy">
            <span className="hold">
              <span className="in">{projectsIntro.intro}</span>
            </span>
          </p>
        </div>

        {/* 8b · PROJECTS — accordion filmstrip. Items arrive collapsed (15vw),
            expand to 60vw as they cross and STAY expanded; the last one then
            pivots to 100vw (rail 42.5vw + white statement 57.5vw) with a
            bottom-to-top carousel rise. */}
        {projects.map((p, i) => {
          const isLast = i === projects.length - 1;
          const num = `0${i + 1}`;
          // shared project card (photo + corner band) — used directly for the
          // first items, and inside the rail for the last (pivoting) item.
          const card = (
            <>
              <div className="photo k-media">
                <Image placeholder="blur" src={p.img} alt={p.alt} fill sizes={isLast ? "43vw" : "60vw"} />
                {/* the photo is the way into the project's own page */}
                <a
                  href={`/projects/${p.slug}`}
                  className="k-sp-open"
                  aria-label={`Open ${p.name}`}
                />
              </div>
              <div className="band">
                <div className="meta">
                  <span className="year">
                    <span className="hold">
                      <span className="in">{p.year}</span>
                    </span>
                  </span>
                  <span className="place">
                    <span className="hold">
                      <span className="in">{p.place}</span>
                    </span>
                  </span>
                </div>
                <h3 aria-label={p.name}>
                  <span className="line" aria-hidden="true">
                    {p.name.split("").map((ch, k) => (
                      <span className="ch" key={k}>
                        {ch === " " ? " " : ch}
                      </span>
                    ))}
                  </span>
                </h3>
                <div className="row">
                  <span className="hold">
                    {p.status === "soon" ? (
                      <span className="k-pill is-static">Coming soon</span>
                    ) : (
                      <a className="k-pill" href="#contact">
                        Enquire <span aria-hidden>→</span>
                      </a>
                    )}
                  </span>
                </div>
              </div>
              <span className="num" aria-hidden>
                {num}
              </span>
            </>
          );

          if (!isLast) {
            return (
              <article
                className={`k-sp k-sp-project theme-${p.theme}`}
                key={p.name}
                id={i === 0 ? "projects" : undefined}
              >
                {card}
              </article>
            );
          }

          // LAST ITEM — wrapper (flex row): the project rail + white statement.
          return (
            <article className={`k-sp k-sp-project is-last theme-${p.theme}`} key={p.name}>
              <div className="rail">
                <div className="proj">{card}</div>
                <div className="carousel" aria-label="Explore more">
                  <div className="cell img k-media">
                    <Image placeholder="blur" src={projects[0].img} alt={projects[0].alt} fill sizes="43vw" />
                  </div>
                  <div className="cell img k-media">
                    <Image placeholder="blur" src={projects[1].img} alt={projects[1].alt} fill sizes="43vw" />
                  </div>
                  <div className="cell img k-media">
                    <Image placeholder="blur" src={projects[2].img} alt={projects[2].alt} fill sizes="43vw" />
                  </div>
                  <a className="cell tile" href="#contact">
                    <span className="arrow" aria-hidden>
                      ↗
                    </span>
                    <span className="tile-label">Start yours</span>
                  </a>
                </div>
              </div>
              <div className="white" aria-label="Projects statement">
                <span className="lbl">Projects</span>
                <h2 className="stmt">
                  {projectsIntro.lines.map((l) => (
                    <span className="ln" key={l}>
                      <span className="in">{l}</span>
                    </span>
                  ))}
                  <em className="accent">
                    <span className="in">{projectsIntro.accent}</span>
                  </em>
                </h2>
                <p className="sub">
                  <span className="in">{projectsIntro.sub}</span>
                </p>
              </div>
            </article>
          );
        })}

        {/* 9 · CIERRE — 150vw · coral · single framed image, final beat */}
        <div className="k-sp k-sp-cierre" aria-label="A closing view">
          {/* two stacked photos: the top reveals from its hidden LEFT side on
              arrival, then — once centered — flips bottom-to-top to the second
              (data-flip-group keeps the generic flip wiring off; bespoke below) */}
          <figure className="k-sp-cierre-frame k-media k-flip" data-flip-group="cierre">
            <div className="k-flip__l">
              <Image placeholder="blur" src={pool[8].src} alt="" fill sizes="52vw" loading="eager" />
            </div>
            <div className="k-flip__l k-flip__up">
              <Image placeholder="blur" src={pool[7].src} alt={pool[7].alt} fill sizes="52vw" loading="eager" />
            </div>
          </figure>
        </div>
        </div>
      </section>
    </div>
  );
}
