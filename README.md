# Qar

**KAR** — «Kar is Soft» (քար, *stone*) — the site of an architecture and interior
studio in Yerevan. A scroll-choreographed one-pager with its own project pages.

## Stack

- **Next.js 15** (App Router, React 19, TypeScript)
- **GSAP + ScrollTrigger** for the pinned horizontal pan and every scrubbed reveal
- **Lenis** for smooth scrolling
- Plain CSS in `app/globals.css` — no utility framework
- Poppins (300/400/500) and Playfair Display (400/500/600)

## Running it

```bash
npm install
npm run dev
```

The dev server listens on **port 3900** (`.claude/launch.json` starts it under that
name). `npm run build` then `npm start` serves the production build — worth doing
before a deploy, since the production Content-Security-Policy is stricter than dev.

## Environment

Copy `.env.example` to `.env.local` and fill it in. Nothing is required to run the
site locally:

- `NEXT_PUBLIC_SITE_URL` — the canonical origin. Absolute canonical/OG URLs and
  `robots.txt` key off it; without it they fall back to localhost and robots blocks
  every crawler.
- Contact delivery for `/api/contact` — either a Resend key or a JSON webhook. With
  neither, the endpoint still validates and accepts the enquiry, logs it server-side,
  and the dialog tells the visitor to email directly. It never claims a message was
  delivered when it was not.

## Layout

```
app/
  page.tsx                 the scroll strip: intro → studio → values → projects → contact
  values/page.tsx          the values chapter as its own page
  projects/page.tsx        project index
  projects/[slug]/page.tsx a project, driven by lib/projectPages.ts
  privacy/page.tsx
  api/contact/route.ts     enquiry endpoint (validation, honeypot, delivery)
  robots.ts, sitemap.ts
components/                Chrome (wordmark, menu, rail), Strip, ProjectView, Media…
lib/                       content.ts (all copy), projectPages.ts (per-project data)
assets/                    photography and the client's renders
```

Copy lives in `lib/content.ts` and per-project data in `lib/projectPages.ts`, so text
and imagery change without touching a component.

## Motion and access

Every animation sits behind `prefers-reduced-motion`. With motion reduced the
horizontal pan becomes a plain vertical stack, the letter rolls stop, and nothing is
hidden behind a transition. Interactive targets are 44px or larger, the contact dialog
traps focus and returns it, and the menu is keyboard-operable throughout.
