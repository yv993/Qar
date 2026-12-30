import { deviceSizes, imageSizes } from "./scripts/picture-widths.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Photography is self-hosted (assets/photos, static imports) — no remote
  // image hosts. Every size is made before the build by scripts/pictures.mjs and
  // served as a plain file: Vercel's own conversion stops at 5,000 a month on
  // the free plan, then answers 402 and the picture is missing.
  images: {
    loader: "custom",
    loaderFile: "./lib/pictureLoader.ts",
    deviceSizes,
    imageSizes,
  },
  async rewrites() {
    return {
      // same address, lighter file, for every browser that can read AVIF
      beforeFiles: [
        {
          source: "/pics/:name.webp",
          has: [{ type: "header", key: "accept", value: ".*image/avif.*" }],
          destination: "/pics/:name.avif",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        // ready-made sizes; the address carries the picture's own hash
        source: "/pics/:path*",
        headers: [
          // one address, two formats: caches must keep them apart
          { key: "Vary", value: "Accept" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
