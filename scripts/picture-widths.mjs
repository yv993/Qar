// The widths every picture is saved in. next.config.mjs and scripts/pictures.mjs
// both read this file, so the site can never ask for a size that was not made.
//
// Next's own defaults, plus the width of the client's La Solana masters (2752):
// the nb hero serves at 100vw and OPENS zoomed into a detail of the render, so it
// needs every pixel the master has. Without this entry the largest candidate
// under 3840 is 2048, and a 1440×1.375 screen would be handed a 2048 source to
// stretch across ~4000 device pixels.
export const deviceSizes = [640, 750, 828, 1080, 1200, 1920, 2048, 2752, 3840];
export const imageSizes = [32, 48, 64, 96, 128, 256, 384];
