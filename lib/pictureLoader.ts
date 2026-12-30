"use client";

// Points every next/image at a ready-made file from scripts/pictures.mjs
// instead of Vercel's on-the-fly conversion, which stops at a monthly limit.
//
// The address says .webp; browsers that read AVIF get that instead (the
// rewrite in next.config.mjs).
//
// A static import arrives as /_next/static/media/<name>.<hash>.<ext>, on Vercel
// (Next 16.5) as /_next/static/immutable/media/<name>.<hash>.<ext>. The hash
// changes when the picture changes, so it goes into the address and the files
// can be cached for a year. In `next dev` the original file is shown.
export default function pictureLoader({ src, width }: { src: string; width: number }): string {
  const m = src.match(/\/_next\/static\/(?:immutable\/)?media\/([^/]+)\.([^./]+)\.(?:jpe?g|png|webp)$/i);
  if (!m || process.env.NODE_ENV === "development") return `${src}?w=${width}`;
  return `/pics/${m[1]}-${width}.webp?v=${m[2]}`;
}
