/** @type {import('next').NextConfig} */
const nextConfig = {
  // Photography is self-hosted (assets/photos, static imports) — no remote
  // image hosts. If a remote source ever returns, it must be declared here.
  images: {
    formats: ["image/avif", "image/webp"],
    // the defaults, plus the width of the client's La Solana masters (2752):
    // the nb hero serves at 100vw and OPENS zoomed into a detail of the
    // render, so it needs every pixel the master has. Without this entry the
    // largest candidate under 3840 is 2048, and a 1440×1.375 screen would be
    // handed a 2048 source to stretch across ~4000 device pixels.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2752, 3840],
  },
};

export default nextConfig;
