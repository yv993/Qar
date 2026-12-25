"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { brand, contactModal, nav, projects } from "@/lib/content";
import ConceptNote from "@/components/ConceptNote";
import type Lenis from "lenis";

// Persistent chrome: wordmark, menu pill + overlay, rotated section rail,
// the mirrored brand sign-off, and the travelling teal dot. The blend-mode
// styling keeps everything legible as sections swap themes beneath it.

// Two of the four sections are their OWN PAGES now; the other two are panels
// inside the home strip and stay hash jumps. Both the fixed rail and the menu
// read this map, so a link can never mean two different things in two places.
const PAGE_FOR: Record<string, string> = {
  "#values": "/values",
  "#projects": "/projects",
};

// A word as a row of letter windows — the menu's one roll idiom (globals.css
// ".k-lw"): each character holds the visible glyph and an identical twin
// waiting below, delayed per index so a roll runs first letter → last. The
// same pair does the opening reveal AND the hover flip. Purely visual, so it
// is aria-hidden; the control that wraps it carries the readable label.
// Spaces are no-break spaces: a plain space alone in an inline-block is
// "leading whitespace" and collapses to nothing, which glued "SARYAN 12".
function Letters({ text }: { text: string }) {
  return (
    <span className="nm" aria-hidden="true">
      {[...text].map((ch, ci) => (
        <span className="ch" key={ci} style={{ "--i": ci } as CSSProperties}>
          <span className="a">{ch === " " ? " " : ch}</span>
          <span className="b">{ch === " " ? " " : ch}</span>
        </span>
      ))}
    </span>
  );
}

export default function Chrome({
  rail = true,
  current = "Home",
}: {
  rail?: boolean;
  /* false omits the label entirely — pages that are not the strip have no
     sections for it to track, and it would just sit on top of their copy */
  current?: string | false;
}) {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState(false); // the contact dialog
  // "idle" | "sending" | "sent" | "logged" (accepted but no delivery configured)
  // | "error"; `fieldErrors` mirrors the server's own validation verdict
  const [cmState, setCmState] = useState<"idle" | "sending" | "sent" | "logged" | "error">("idle");
  const [cmErrors, setCmErrors] = useState<Record<string, string>>({});
  const openedAt = useRef(0);
  const [pv, setPv] = useState(0); // project previewed in the menu's left pane
  const [cta, setCta] = useState(true); // the availability note, until dismissed
  const dotRef = useRef<HTMLDivElement | null>(null);
  const firstLink = useRef<HTMLAnchorElement | null>(null);
  const menuBtn = useRef<HTMLButtonElement | null>(null);
  const wasOpen = useRef(false); // guards the mount run of the [open] effect
  const cmRef = useRef<HTMLDivElement | null>(null);
  const cmFirst = useRef<HTMLInputElement | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Travelling dot — WIRED TO THE CURSOR: it trails the pointer with a soft
  // ease, so it reads as the page's own marker rather than a scroll gauge.
  // Only where there is a real pointer (a touch device would never move it),
  // and never under reduced motion.
  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    gsap.set(dot, { xPercent: -50, yPercent: -50, opacity: 0 });
    const qx = gsap.quickTo(dot, "x", { duration: 0.55, ease: "power3" });
    const qy = gsap.quickTo(dot, "y", { duration: 0.55, ease: "power3" });
    let seen = false;

    const move = (e: PointerEvent) => {
      if (!seen) {
        // first sighting: jump to the cursor, then fade in — no flight in
        // from a stale corner
        seen = true;
        gsap.set(dot, { x: e.clientX, y: e.clientY });
        gsap.to(dot, { opacity: 1, duration: 0.3, ease: "power2.out" });
      }
      qx(e.clientX);
      qy(e.clientY);
    };
    const hide = () => gsap.to(dot, { opacity: 0, duration: 0.25 });
    const show = () => seen && gsap.to(dot, { opacity: 1, duration: 0.25 });

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("pointerenter", show);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("pointerenter", show);
      gsap.killTweensOf(dot);
    };
  }, []);

  // Section rail — the four labels stand VERTICALLY, SIDE BY SIDE, tucked so
  // their right edge is flush with the END OF THE WHITE (the intro panel is
  // 80vw, so a rail parked at the screen edge floats out on the hero
  // photograph where a difference blend has nothing dependable to work
  // against). It belongs to the FIRST SCREEN only: as the strip pans on it
  // fades out and goes `visibility: hidden` — off the screen and out of the
  // tab order — because past the intro it would be sitting on photography
  // half the time. Navigation from there on is the Menu's job.
  const railRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!rail) return; // pages other than home carry no section rail
    const railEl = railRef.current;
    if (!railEl) return;
    // How far in the white ends. Measured from LAYOUT (the intro is the first
    // panel, so its own width is its right edge at rest) against the rail's
    // untransformed box — no dependence on where the page happens to be.
    const tuck = () => {
      const intro = document.querySelector<HTMLElement>(".k-sp-intro");
      if (!intro) return 0; // project pages have no strip: stay at the edge
      gsap.set(railEl, { x: 0 });
      return Math.max(0, railEl.getBoundingClientRect().right - intro.offsetWidth);
    };
    // the tuck is a position, not motion — it applies whatever the preference
    const seat = () => gsap.set(railEl, { x: -tuck() });
    seat();
    const reduced = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (reduced) {
      // nothing pans, so the first screen is the only screen: leave it showing
      return () => gsap.set(railEl, { clearProps: "x,opacity,visibility" });
    }
    gsap.registerPlugin(ScrollTrigger); // Chrome can mount before Strip does
    const fade = gsap.to(railEl, {
      autoAlpha: 0, // opacity AND visibility, so it leaves the tab order too
      ease: "power1.in",
      scrollTrigger: {
        start: 0,
        // a little over half a screen of scrolling — by then the 80vw intro is
        // nearly gone. Deliberately NOT a share of page height: this effect
        // mounts before the strip has built its pin, so the document is still
        // short when the window is first measured and a percentage would
        // resolve to a fraction of itself.
        end: () => window.innerWidth * 0.6,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    ScrollTrigger.addEventListener("refresh", seat);
    return () => {
      ScrollTrigger.removeEventListener("refresh", seat);
      fade.scrollTrigger?.kill();
      fade.kill();
      gsap.set(railEl, { clearProps: "x,opacity,visibility" });
    };
  }, [rail]);

  // Current-section label (left edge). IntersectionObserver, not GSAP: a text
  // swap is not motion, so this also works under prefers-reduced-motion.
  const currentRef = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = currentRef.current;
    if (!el) return;
    const labels: Array<{ id: string; label: string }> = [
      { id: "top", label: "Home" },
      { id: "studio", label: "Studio" },
      { id: "values", label: "Values" },
      { id: "projects", label: "Projects" },
      { id: "contact", label: "Contact" },
    ];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const hit = labels.find((l) => l.id === (e.target as HTMLElement).id);
          if (hit) el.textContent = hit.label;
        });
      },
      // a section "owns" the label while it crosses the middle band
      { rootMargin: "-45% 0px -45% 0px" },
    );
    labels.forEach((l) => {
      const t = document.getElementById(l.id);
      if (t) io.observe(t);
    });
    return () => io.disconnect();
  }, []);

  // Opening remembers WHICH control did it, so closing can hand focus back to
  // exactly that control. Reading document.activeElement at open time is not
  // enough — a programmatic open leaves it on <body>.
  const openContact = (trigger?: HTMLElement | null) => {
    lastFocus.current = trigger ?? (document.activeElement as HTMLElement | null);
    setCmState("idle");
    setCmErrors({});
    openedAt.current = Date.now();
    setContact(true);
  };

  // Any CTA anywhere can ask for the contact dialog without importing Chrome.
  useEffect(() => {
    // through openContact, so a second visit never opens on the last answer
    // and the server gets a real "how long was it open"
    const openIt = () => openContact();
    window.addEventListener("kar:contact", openIt);
    return () => window.removeEventListener("kar:contact", openIt);
  }, []);

  // The contact dialog: a STAGED arrival (backdrop → card → kicker → title →
  // one field after another → the send row), plus the things a real dialog
  // owes a keyboard: focus in, focus TRAPPED, Escape out, focus returned.
  useEffect(() => {
    const el = cmRef.current;
    if (!contact || !el) return;
    // an event-driven open records nothing — fall back to whatever had focus
    if (!lastFocus.current) lastFocus.current = document.activeElement as HTMLElement | null;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((n) => n.offsetParent !== null);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setContact(false);
        return;
      }
      if (e.key !== "Tab") return;
      // trap: the dialog owns the screen, so Tab must not walk out behind it
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !el.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    let ctx: gsap.Context | undefined;
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(".k-cm__veil", { opacity: 0 }, { opacity: 1, duration: 0.28 })
          .fromTo(
            ".k-cm__card",
            { yPercent: 3, opacity: 0, clipPath: "inset(46% 0% 46% 0%)" },
            { yPercent: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.6 },
            0.06,
          )
          .fromTo(".k-cm__stage", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.055 }, 0.3);
      }, el);
    }
    // focus the first field once it is actually on screen
    const t = window.setTimeout(() => cmFirst.current?.focus({ preventScroll: true }), 420);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      ctx?.revert();
      lenis?.start();
      document.body.style.overflow = "";
      lastFocus.current?.focus?.({ preventScroll: true });
      lastFocus.current = null; // never restore a stale trigger next time
    };
  }, [contact]);

  // Sends the enquiry to /api/contact. The server reports whether it could
  // actually DELIVER it — if no mail provider is configured it says so, and the
  // dialog offers the direct address rather than implying the message flew off.
  const sendContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cmState === "sending") return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setCmState("sending");
    setCmErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          phone: get("phone"),
          email: get("email"),
          message: get("message"),
          consent: f.get("consent") !== null,
          company: get("company"), // honeypot
          elapsed: Date.now() - openedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        delivered?: boolean;
        errors?: Record<string, string>;
        error?: string;
      };
      if (res.status === 422 && data.errors) {
        setCmErrors(data.errors);
        setCmState("idle");
        // focus the first field the server rejected
        const first = Object.keys(data.errors)[0];
        form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      if (!res.ok || !data.ok) {
        setCmErrors(data.error ? { form: data.error } : {});
        setCmState("error");
        return;
      }
      setCmState(data.delivered ? "sent" : "logged");
      form.reset();
    } catch {
      setCmState("error");
    }
  };

  // Menu behaviour: scroll lock, Escape to close, focus hand-off both ways.
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (open) {
      wasOpen.current = true;
      lenis?.stop();
      document.body.style.overflow = "hidden"; // native-scroll fallback (PRM)
      // the menu owns the screen: hide the fixed scroll rail so its "To top"
      // can't scroll the page behind the overlay (and restart Lenis) while
      // the menu is meant to be holding it still
      document.documentElement.classList.add("k-menu-open");
      firstLink.current?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        lenis?.start();
        document.body.style.overflow = "";
        document.documentElement.classList.remove("k-menu-open");
      };
    }
    // Return focus only after a real close — this effect also runs on mount,
    // and stealing focus there would bury the skip link behind Shift+Tab.
    if (wasOpen.current) {
      wasOpen.current = false;
      menuBtn.current?.focus({ preventScroll: true });
    }
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    // Defer one frame: closing the menu restarts Lenis in an effect cleanup,
    // and a stopped Lenis silently ignores scrollTo.
    requestAnimationFrame(() => {
      const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
      // Mid-pin panels live inside one pinned horizontal strip, so their DOM
      // position isn't their scroll position. Strip.tsx publishes the scrollY
      // that pans each labelled panel on-screen; use it when present. #top and
      // #contact aren't in the map (real vertical positions), and with JS off /
      // reduced motion the strip is a plain vertical stack, so the element
      // fallback below scrolls correctly there too.
      const navMap = (window as unknown as { __karNav?: Record<string, number> }).__karNav;
      const target = document.querySelector(href);
      // off the home page (the index, say) these anchors don't exist at all —
      // carry the visitor home WITH the hash; Strip consumes it after its
      // first refresh and pans the strip to the right panel
      if (!target && (!navMap || navMap[href] == null)) {
        window.location.assign("/" + href);
        return;
      }
      if (lenis && navMap && navMap[href] != null) {
        lenis.start();
        lenis.scrollTo(navMap[href], { offset: 0 });
        return;
      }
      if (lenis && target) {
        lenis.start();
        lenis.scrollTo(target as HTMLElement, { offset: 0 });
      } else target?.scrollIntoView();
    });
  };

  return (
    <div className="k-chrome">
      <a href="#top" className="k-wordmark" onClick={(e) => { e.preventDefault(); go("#top"); }}>
        {brand.word1}
      </a>

      {/* The label ROLLS on hover: two stacked copies in a clipped box — the
          visible one rises out, the second rises in from below in the
          opposite colour while the pill inverts ink→paper. Same idiom as the
          menu's project-name letter roll. Only the first copy is exposed to
          assistive tech, so the accessible name stays "Menu"/"Close", not
          "MenuMenu". User: "when user hover menu part its flipped procedurally
          from bottom to top add give opposite color and same text". */}
      <button
        ref={menuBtn}
        type="button"
        className="k-menu-btn"
        aria-expanded={open}
        aria-controls="k-menu"
        onClick={() => setOpen(!open)}
      >
        <span className="k-roll">
          <span className="k-roll__a">{open ? "Close" : "Menu"}</span>
          <span className="k-roll__b" aria-hidden="true">
            {open ? "Close" : "Menu"}
          </span>
        </span>
      </button>

      {rail && (
        <nav className="k-rail" ref={railRef} aria-label="Sections">
          {/* the rotation lives on this inner element, never on .k-rail: the
              tuck above writes gsap.set(railEl, {x}), and a CSS transform on
              the same node is the clobber this project has already paid for */}
          <div className="k-rail__in">
          {nav.map((n) =>
            PAGE_FOR[n.href] ? (
              <a key={n.href} href={PAGE_FOR[n.href]}>
                {n.label}
              </a>
            ) : n.href === "#contact" ? (
              <button key={n.href} type="button" onClick={(e) => openContact(e.currentTarget)}>
                {n.label}
              </button>
            ) : (
              <a
                key={n.href}
                href={n.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.href);
                }}
              >
                {n.label}
              </a>
            ),
          )}
          </div>
        </nav>
      )}

      <div className="k-flip-mark" aria-hidden="true">
        <span className="is">{brand.join}</span>
        <span className="flip">{brand.word2}</span>
      </div>

      <div className="k-dot" ref={dotRef} aria-hidden="true" />

      {current !== false && (
        <span className="k-current" ref={currentRef} aria-hidden="true">
          {current}
        </span>
      )}

      <div id="k-menu" className={`k-menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="k-menu__grid">
          {/* left — a preview of whichever project is under the cursor */}
          <div className="k-menu__left">
            <figure className="k-menu__pv" aria-hidden="true">
              <Image placeholder="blur"                 key={projects[pv].slug}
                src={projects[pv].img}
                alt=""
                fill
                sizes="(max-width: 900px) 90vw, 44vw"
              />
              <figcaption>{projects[pv].name}</figcaption>
            </figure>
            <span className="tag">{brand.tagline}</span>

            {/* the four sections, UNDER the preview — big, stacked, one per
                line, and they arrive letter by letter. This is where the
                reference keeps its CONÓCENOS / CONTACTO: bottom-left of the
                menu, flush with the gutter, in the same big uppercase sans
                as its titles (33.75px at 1440, one weight). Contact is a
                <button> (it opens the dialog, it goes nowhere) and is styled
                as one of the four — it used to fall through to default
                button chrome, a grey Arial pill beside three links. User:
                "contact part must go to image below part like in second
                image and have text font size and appearance letter by
                letter". */}
            <nav className="k-menu__sections" aria-label="Sections">
              {nav.map((n, i) =>
                PAGE_FOR[n.href] ? (
                  <a
                    key={n.href}
                    className="k-lw"
                    href={PAGE_FOR[n.href]}
                    ref={i === 0 ? firstLink : undefined}
                    tabIndex={open ? 0 : -1}
                    aria-label={n.label}
                    style={{ "--w": i } as CSSProperties}
                    onClick={() => setOpen(false)}
                  >
                    <Letters text={n.label} />
                  </a>
                ) : n.href === "#contact" ? (
                  <button
                    key={n.href}
                    className="k-lw"
                    type="button"
                    tabIndex={open ? 0 : -1}
                    aria-label={n.label}
                    style={{ "--w": i } as CSSProperties}
                    onClick={() => {
                      setOpen(false);
                      openContact(menuBtn.current);
                    }}
                  >
                    <Letters text={n.label} />
                  </button>
                ) : (
                  <a
                    key={n.href}
                    className="k-lw"
                    href={n.href}
                    ref={i === 0 ? firstLink : undefined}
                    tabIndex={open ? 0 : -1}
                    aria-label={n.label}
                    style={{ "--w": i } as CSSProperties}
                    onClick={(e) => {
                      e.preventDefault();
                      go(n.href);
                    }}
                  >
                    <Letters text={n.label} />
                  </a>
                ),
              )}
            </nav>
          </div>

          {/* right — the project index, the address, and the invitation
              parked at the column's foot (it used to sit absolute in the
              bottom-left corner, which is the sections' place now) */}
          <div className="k-menu__right">
            <div className="k-menu__head">
              <h2>Projects</h2>
              <a
                className="seeall"
                href="/projects"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
              >
                See all
              </a>
            </div>

            {/* every project routes to the filmstrip — there are no separate
                project pages, so no link here promises one */}
            <ul className="k-menu__list">
              {projects.map((p, i) => (
                <li key={p.name}>
                  <a
                    className="k-lw"
                    href={`/projects/${p.slug}`}
                    tabIndex={open ? 0 : -1}
                    aria-label={`${p.name} — ${p.status === "soon" ? "Coming soon" : p.place}`}
                    onMouseEnter={() => setPv(i)}
                    onFocus={() => setPv(i)}
                    onClick={() => setOpen(false)}
                  >
                    <span className="n">({i + 1})</span>
                    {/* the name as letter windows (see Letters above) — the
                        link carries the readable name in its aria-label */}
                    <Letters text={p.name} />
                    <span className="pl">{p.status === "soon" ? "Coming soon" : p.place}</span>
                  </a>
                </li>
              ))}
            </ul>

            <a className="mail" href={`mailto:${brand.email}`} tabIndex={open ? 0 : -1}>
              {brand.email}
            </a>

            {/* the invitation — dismissable, stays closed for the visit */}
            {cta && (
            <div className="k-menu__cta">
              <button
                type="button"
                className="k-menu__ctax"
                aria-label="Dismiss availability note"
                tabIndex={open ? 0 : -1}
                onClick={() => setCta(false)}
              >
                <span aria-hidden>×</span>
              </button>
              <span>Ask about availability</span>
              <button
                className="k-pill"
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setOpen(false);
                  openContact(menuBtn.current);
                }}
              >
                Enquire <span aria-hidden>→</span>
              </button>
            </div>
            )}
          </div>
        </div>
      </div>

      {/* CONTACT — a real dialog: labelled, focus-trapped, Escape-closable.
          It arrives in stages rather than all at once. */}
      {contact && (
        <div className="k-cm" ref={cmRef} role="dialog" aria-modal="true" aria-labelledby="k-cm-title">
          <button
            type="button"
            className="k-cm__veil"
            aria-label={contactModal.close}
            onClick={() => setContact(false)}
          />
          <div className="k-cm__card">
            <button
              type="button"
              className="k-cm__x"
              onClick={() => setContact(false)}
              aria-label={contactModal.close}
            >
              <span aria-hidden>✕</span>
            </button>

            <span className="k-cm__kicker k-cm__stage">{contactModal.kicker}</span>
            <h2 id="k-cm-title" className="k-cm__title k-cm__stage">
              {contactModal.title.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </h2>

            {/* what actually happened, announced to screen readers too */}
            {cmState === "sent" && (
              <p className="k-cm__ok k-cm__stage" role="status">
                {contactModal.okDelivered}
              </p>
            )}
            {/* nothing is set up to receive mail: not the visitor's mistake,
                so it is not dressed as an error */}
            {cmState === "logged" && (
              <p className="k-cm__ok k-cm__stage" role="status">
                {contactModal.okUndelivered}
              </p>
            )}
            {/* no address to fall back on: the studio's is made up */}
            {cmState === "error" && (
              <p className="k-cm__warn" role="alert">
                {contactModal.failed}
              </p>
            )}
            {cmErrors.form && (
              <p className="k-cm__warn" role="alert">
                {cmErrors.form}
              </p>
            )}

            <form className="k-cm__form" onSubmit={sendContact} noValidate>
              {/* honeypot: off-screen, never announced, never tabbable */}
              <div className="k-cm__pot" aria-hidden="true">
                <label htmlFor="k-cm-company">Company</label>
                <input id="k-cm-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <label className="k-cm__field k-cm__stage">
                <input ref={cmFirst} name="name" type="text" placeholder=" " required autoComplete="name" aria-invalid={!!cmErrors.name} />
                <span className="lbl">{contactModal.fields.name}</span>
                {cmErrors.name && <em className="err">{cmErrors.name}</em>}
              </label>
              <label className="k-cm__field k-cm__stage">
                <input name="phone" type="tel" placeholder=" " autoComplete="tel" inputMode="tel" aria-invalid={!!cmErrors.phone} />
                <span className="lbl">{contactModal.fields.phone}</span>
                {cmErrors.phone && <em className="err">{cmErrors.phone}</em>}
              </label>
              <label className="k-cm__field k-cm__stage">
                <input name="email" type="email" placeholder=" " required autoComplete="email" inputMode="email" aria-invalid={!!cmErrors.email} />
                <span className="lbl">{contactModal.fields.email}</span>
                {cmErrors.email && <em className="err">{cmErrors.email}</em>}
              </label>
              <label className="k-cm__field k-cm__stage is-area">
                <textarea name="message" rows={2} placeholder=" " />
                <span className="lbl">{contactModal.fields.message}</span>
                {cmErrors.message && <em className="err">{cmErrors.message}</em>}
              </label>

              <div className="k-cm__row k-cm__stage">
                <label className="k-cm__consent">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    aria-invalid={!!cmErrors.consent}
                    aria-describedby={cmErrors.consent ? "k-cm-consent-err" : undefined}
                  />
                  <span>
                    {contactModal.consent} —{" "}
                    <a href="/privacy" onClick={() => setContact(false)}>
                      privacy
                    </a>
                    {cmErrors.consent && (
                      <em className="err" id="k-cm-consent-err">
                        {cmErrors.consent}
                      </em>
                    )}
                  </span>
                </label>
                {/* stays enabled until it is actually in flight (playbook rule) */}
                <button className="k-pill is-ink" type="submit" disabled={cmState === "sending"}>
                  {cmState === "sending" ? contactModal.sending : contactModal.send}{" "}
                  <span aria-hidden>{cmState === "sending" ? "…" : "→"}</span>
                </button>
              </div>
              <ConceptNote form className="k-cm__stage" />
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
