// Shared scroll-motion primitives — a faithful reimplementation of the
// reference theme's exact logic (GSAP + ScrollTrigger), so every image and
// heading across KAR behaves identically.
//
// Reference primitive (their main.css + animations.js):
//   .media { clip-path: inset(var(--clipPath)); }         // frame wipe
//   .media__source { transform: translateY(calc(var(--transY) * -1))
//                              scale(var(--scale)); }       // inner parallax
//
//   • reveal  = TIMED clip-path wipe (power3.out ~1.2s) + inner slide, on enter
//   • parallax = SCRUBBED --transY (scrub .5), independent of the reveal
//   • headings = SplitText lines with a clip-y class (per-line vertical reveal)
"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// inset() order is TOP RIGHT BOTTOM LEFT. A "100%" on one side collapses the
// frame toward the opposite edge, so the reveal wipes IN from that side.
const WIPES = {
  up: "100% 0% 0% 0%", // collapsed to bottom → wipes upward
  down: "0% 0% 100% 0%", // collapsed to top → wipes downward
  right: "0% 0% 0% 100%", // collapsed to right → wipes rightward
  left: "0% 100% 0% 0%", // collapsed to left → wipes leftward
} as const;
type Dir = keyof typeof WIPES;

type MediaOpts = {
  dir?: Dir;
  // "y" = scrubbed vertical inner parallax (reference default, vertical flow)
  // "x" = horizontal inner camera-slide (for the pinned horizontal pans)
  // "none" = frame is already driven by a bespoke tween (skip parallax)
  axis?: "y" | "x" | "none";
  amount?: number; // parallax travel in %
  // inner zoom at the START of the reveal; settles to the 1.2 base overscan.
  // Mirrors the reference's timed --scale 1.4→1 zoom-on-entry.
  zoom?: number;
  // ScrollTrigger for the scrubbed parallax; omit to use the frame's own scroll
  parallaxTrigger?: gsap.DOMTarget;
  // containerAnimation — when the frame lives inside a PINNED horizontal track,
  // vertical ScrollTriggers never fire; pass the pan tween so both the reveal
  // and the parallax are driven by the frame's HORIZONTAL transit instead.
  container?: gsap.core.Tween;
  revealStart?: string; // override the reveal's ScrollTrigger start
  parallaxStart?: string;
  parallaxEnd?: string;
};

// Wire one media frame: the img inside gets the two-part treatment. The frame
// element carries the CSS vars (they inherit down to the img via CSS).
export function wireMedia(frame: HTMLElement, opts: MediaOpts = {}) {
  const { dir = "up", axis = "y", amount = 12, zoom = 1.36, container } = opts;

  // (1) reveal — timed directional clip wipe + zoom-settle, plays once on enter.
  // The inner image zooms from `zoom` → the 1.2 base overscan as the frame wipes
  // open, exactly like the reference's timed --scale 1.4→1 on entry. Both the
  // clip and the scale ride the same power3.out so they land together. Inside a
  // pin we hand ScrollTrigger the pan tween (containerAnimation) so the wipe
  // fires on horizontal entry instead of a vertical scroll that never happens.
  gsap.fromTo(
    frame,
    { "--clip": WIPES[dir], "--sc": zoom },
    {
      "--clip": "0% 0% 0% 0%",
      "--sc": 1.2,
      duration: 1.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: frame,
        containerAnimation: container,
        start: opts.revealStart ?? (container ? "left 82%" : "top 88%"),
        toggleActions: "play none none none", // once revealed, stays (reference)
      },
    },
  );

  // (2) parallax — scrubbed inner drift, negated like the reference's --transY.
  if (axis !== "none") {
    const from = axis === "y" ? { "--ty": `${amount}%` } : { "--tx": `${amount}%` };
    const to = axis === "y" ? { "--ty": `${-amount}%` } : { "--tx": `${-amount}%` };
    gsap.fromTo(frame, from, {
      ...to,
      ease: "none",
      scrollTrigger: {
        trigger: opts.parallaxTrigger ?? frame,
        containerAnimation: container,
        start: opts.parallaxStart ?? (container ? "left right" : "top bottom"),
        end: opts.parallaxEnd ?? (container ? "right left" : "bottom top"),
        scrub: container ? 1 : 0.5,
      },
    });
  }
}

// flipMedia — two stacked photos in ONE frame. As the frame crosses the pinned
// track, the TOP photo wipes away horizontally, handing the frame's space to the
// photo beneath (the reference's flipMedia hand-off). The frame must contain a
// `.k-flip__up` child (top layer) stacked over a plain `.k-flip__l` (bottom).
// Which edge the TOP photo collapses toward — i.e. the direction the photo
// beneath is uncovered from. inset() order is TOP RIGHT BOTTOM LEFT.
const FLIP_TO = {
  rl: "0% 0% 0% 100%", // collapses right → new photo appears left → right
  lr: "0% 100% 0% 0%", // collapses left  → new photo appears right → left
  tb: "100% 0% 0% 0%", // collapses down  → new photo appears TOP → BOTTOM
  bt: "0% 0% 100% 0%", // collapses up    → new photo appears bottom → top
} as const;
export type FlipDir = keyof typeof FLIP_TO;

export function wireFlip(
  frame: HTMLElement,
  opts: {
    container?: gsap.core.Tween;
    dir?: FlipDir;
    start?: string;
    end?: string;
    // "none" maps the swap linearly to scroll — halfway through the window is
    // exactly half-changed. The default eases in and out instead.
    ease?: string;
    // shared trigger — pass the same element to two frames so they wipe in SYNC
    trigger?: gsap.DOMTarget;
    // Window pinned to how far through the PAGE you are (percent, 0–100) —
    // the same measure the scroll rail reports — instead of to the frame's
    // travel. Recomputed on refresh, since the strip changes the page height.
    pageFrom?: number;
    pageTo?: number;
  } = {},
) {
  const {
    container,
    dir = "rl",
    start = "left 70%",
    end = "left 20%",
    ease = "power2.inOut",
    trigger,
  } = opts;
  const up = frame.querySelector<HTMLElement>(".k-flip__up");
  if (!up) return;
  const to = FLIP_TO[dir] ?? FLIP_TO.rl;

  // A page-percentage window keys to absolute scroll, so it needs no trigger
  // element and no containerAnimation — numeric start/end ARE scroll positions.
  const byPage = opts.pageFrom != null && opts.pageTo != null;
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  const st: ScrollTrigger.Vars = byPage
    ? {
        start: () => (maxScroll() * (opts.pageFrom as number)) / 100,
        end: () => (maxScroll() * (opts.pageTo as number)) / 100,
        scrub: true,
        invalidateOnRefresh: true,
      }
    : { trigger: trigger ?? frame, containerAnimation: container, start, end, scrub: true };

  gsap.fromTo(up, { "--flipclip": "0% 0% 0% 0%" }, { "--flipclip": to, ease, scrollTrigger: st });
}

// Wire every [data-media] frame within a scope.
export function wireMediaScope(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>("[data-media]").forEach((frame) => {
    wireMedia(frame, {
      dir: (frame.dataset.dir as Dir) || "up",
      axis: (frame.dataset.axis as "y" | "x" | "none") || "y",
      amount: frame.dataset.amount ? Number(frame.dataset.amount) : 12,
      zoom: frame.dataset.zoom ? Number(frame.dataset.zoom) : undefined,
    });
  });
}

// Heading clip-reveal: each line becomes an overflow-hidden mask with an inner
// span lifted in from below — the reference's SplitText lines + clip-y, timed
// power3.out with stagger. Builds the mask/inner wrappers itself (like
// SplitText) so headings need no special markup.
export function wireClipLines(
  el: HTMLElement,
  opts: {
    stagger?: number;
    start?: string;
    delay?: number; // timed mode (e.g. gated behind the intro) — no ScrollTrigger
    container?: gsap.core.Tween; // containerAnimation for elements that enter horizontally
    // scrub mode: reveal maps to scroll position — deterministic even when the
    // page jumps straight past the trigger (play-once can race such jumps)
    scrub?: boolean;
  } = {},
) {
  const { stagger = 0.12, start, delay, container, scrub } = opts;
  // Idempotent: StrictMode double-invokes effects, and we must not wrap twice.
  if (el.dataset.clipwired) return;
  el.dataset.clipwired = "1";
  const lines = Array.from(el.children) as HTMLElement[];
  if (!lines.length) return;
  const inners: HTMLElement[] = [];
  lines.forEach((line) => {
    line.classList.add("k-clipline");
    const inner = document.createElement("span");
    inner.className = "k-clipline__i";
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
    inners.push(inner);
  });
  const base = { yPercent: 118, duration: 0.95, ease: "power3.out", stagger } as const;
  if (delay != null) {
    // play once after `delay` (used for the above-the-fold hero, behind the intro)
    gsap.from(inners, { ...base, delay });
  } else if (scrub) {
    gsap.from(inners, {
      ...base,
      scrollTrigger: {
        trigger: el,
        start: start ?? "top 90%",
        end: "top 55%",
        scrub: 1,
      },
    });
  } else {
    gsap.from(inners, {
      ...base,
      scrollTrigger: {
        trigger: el,
        start: start ?? (container ? "left 78%" : "top 82%"),
        containerAnimation: container,
        toggleActions: "play none none none",
      },
    });
  }
}

// Undo what wireClipLines did to the DOM. This MUST run before React unmounts
// a view that used it: the helper moves React-owned text nodes into wrapper
// spans, and if they are still moved when React removes the subtree it throws
// "removeChild: the node to be removed is not a child of this node" and the
// whole render is lost. Call it from the same cleanup that reverts GSAP.
export function revertClipLines(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>(".k-clipline").forEach((line) => {
    const inner = line.querySelector<HTMLElement>(":scope > .k-clipline__i");
    if (inner) {
      while (inner.firstChild) line.insertBefore(inner.firstChild, inner);
      inner.remove();
    }
    line.classList.remove("k-clipline");
    line.style.removeProperty("overflow");
  });
  scope.querySelectorAll<HTMLElement>("[data-clipwired]").forEach((el) => {
    delete el.dataset.clipwired;
  });
  if (scope.dataset.clipwired) delete scope.dataset.clipwired;
}

export { ScrollTrigger };
