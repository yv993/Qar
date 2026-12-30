// READY-MADE PICTURE SIZES.
//
//   node scripts/pictures.mjs   → public/pics/<name>-<width>.avif and .webp
//
// Runs before every build (see package.json). The site used to ask Vercel
// to convert pictures on the fly. The free plan allows 5,000 a month; past that
// Vercel answers 402 and the picture is missing. These are plain files, so there
// is no limit to run out of.
//
// lib/pictureLoader.ts turns a picture and a width into the .webp name, and a
// rewrite in next.config.mjs hands the lighter .avif to every browser that says it
// can read it.
//
// A picture smaller than the asked width is saved at its own size, never blown
// up. AVIF is slow to make, so finished files are kept in .next/cache, which
// Vercel brings back for the next build: only new or changed pictures cost time.
import fs from "node:fs";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { deviceSizes, imageSizes } from "./picture-widths.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "pics");
const CACHE = path.join(ROOT, ".next", "cache", "pics");
// where the pictures live, and the folder each gets inside public/pics
const SOURCES = [
  { dir: "assets/photos", to: "" },
  { dir: "assets/sol", to: "" },
];
// the same numbers Next itself used here, so nothing looks or weighs different.
// They are part of the kept file's name: change them and every file is remade
const FORMATS = {
  avif: { key: "avif47-e3", make: (img) => img.avif({ quality: 47, effort: 3 }) },
  webp: { key: "webp75", make: (img) => img.webp({ quality: 75 }) },
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(CACHE, { recursive: true });

const widths = [...imageSizes, ...deviceSizes];
const jobs = [];
const seen = new Map();
for (const { dir, to } of SOURCES) {
  fs.mkdirSync(path.join(OUT, to), { recursive: true });
  for (const file of fs.readdirSync(path.join(ROOT, dir))) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
    const name = path.join(to, file.replace(/\.[^.]+$/, ""));
    if (seen.has(name)) throw new Error(`Two pictures share the name "${name}": ${seen.get(name)} and ${dir}/${file}`);
    seen.set(name, `${dir}/${file}`);
    const source = fs.readFileSync(path.join(ROOT, dir, file));
    const hash = createHash("sha1").update(source).digest("hex").slice(0, 16);
    const natural = (await sharp(source).metadata()).width;
    for (const [format, { key, make }] of Object.entries(FORMATS)) {
      // every width at or above the picture's own size is the same file
      for (const real of new Set(widths.map((w) => Math.min(w, natural)))) {
        jobs.push({
          source, real, make,
          kept: path.join(CACHE, `${hash}-${real}-${key}.${format}`),
          names: widths.filter((w) => Math.min(w, natural) === real).map((w) => `${name}-${w}.${format}`),
        });
      }
    }
  }
}
if (!jobs.length) throw new Error("pictures: no pictures were found, the build would have none");

let next = 0;
let made = 0;
let files = 0;
let bytes = 0;
// a kept file counts only if it opens as a picture of the right width: once a
// computer went down mid-build and left one that was all zeros (2026-12-30)
const sound = async (j) => {
  if (!fs.existsSync(j.kept)) return false;
  try {
    return (await sharp(j.kept).metadata()).width === j.real;
  } catch {
    return false;
  }
};
const worker = async () => {
  while (next < jobs.length) {
    const j = jobs[next++];
    if (!(await sound(j))) {
      const data = await j.make(sharp(j.source).rotate().resize({ width: j.real, withoutEnlargement: true })).toBuffer();
      // written under another name first and pushed to the disk before the rename, so
      // neither a stopped build nor a computer that goes down leaves a broken file
      const fd = fs.openSync(`${j.kept}.part`, "w");
      fs.writeSync(fd, data);
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      fs.renameSync(`${j.kept}.part`, j.kept);
      made++;
    }
    for (const n of j.names) {
      fs.copyFileSync(j.kept, path.join(OUT, n));
      bytes += fs.statSync(j.kept).size;
      files++;
    }
  }
};
sharp.concurrency(1);
await Promise.all(Array.from({ length: Math.min(8, os.availableParallelism()) }, worker));

// forget kept files no picture uses any more
const used = new Set(jobs.map((j) => path.basename(j.kept)));
for (const f of fs.readdirSync(CACHE)) if (!used.has(f)) fs.rmSync(path.join(CACHE, f));

console.log(`pictures: ${seen.size} pictures, ${files} files (${made} newly made), ${(bytes / 1048576).toFixed(1)} MB in public/pics`);
