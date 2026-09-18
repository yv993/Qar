// KAR — «Kar is Soft» (քար = stone). An original studio identity: Armenian
// tuff-stone architecture and interiors, built slow, made to feel warm.
// The scroll grammar is inspired by editorial one-page studio sites; every
// line of copy here is ours, written for this brand.

// Photography is SELF-HOSTED (assets/photos, pulled from Unsplash's licensed-
// free library once). Static imports give next/image the real dimensions and
// an automatic blur placeholder — every frame paints a soft preview instantly
// instead of popping in from nothing.
import type { StaticImageData } from "next/image";
import ph_1512917774080_9991f1c4c750 from "@/assets/photos/photo-1512917774080-9991f1c4c750.jpg";
import ph_1523217582562_09d0def993a6 from "@/assets/photos/photo-1523217582562-09d0def993a6.jpg";
import ph_1600047509358_9dc75507daeb from "@/assets/photos/photo-1600047509358-9dc75507daeb.jpg";
import ph_1600047509807_ba8f99d2cdde from "@/assets/photos/photo-1600047509807-ba8f99d2cdde.jpg";
import ph_1600210491892_03d54c0aaf87 from "@/assets/photos/photo-1600210491892-03d54c0aaf87.jpg";
import ph_1600210492486_724fe5c67fb0 from "@/assets/photos/photo-1600210492486-724fe5c67fb0.jpg";
import ph_1600566752229_250ed79470f8 from "@/assets/photos/photo-1600566752229-250ed79470f8.jpg";
import ph_1600566752355_35792bedcfea from "@/assets/photos/photo-1600566752355-35792bedcfea.jpg";
import ph_1600566753086_00f18fb6b3ea from "@/assets/photos/photo-1600566753086-00f18fb6b3ea.jpg";
import ph_1600566753190_17f0baa2a6c3 from "@/assets/photos/photo-1600566753190-17f0baa2a6c3.jpg";
import ph_1600573472592_401b489a3cdc from "@/assets/photos/photo-1600573472592-401b489a3cdc.jpg";
import ph_1600585154084_4e5fe7c39198 from "@/assets/photos/photo-1600585154084-4e5fe7c39198.jpg";
import ph_1600585154340_be6161a56a0c from "@/assets/photos/photo-1600585154340-be6161a56a0c.jpg";
import ph_1600585154526_990dced4db0d from "@/assets/photos/photo-1600585154526-990dced4db0d.jpg";
import ph_1600596542815_ffad4c1539a9 from "@/assets/photos/photo-1600596542815-ffad4c1539a9.jpg";
import ph_1600607687920_4e2a09cf159d from "@/assets/photos/photo-1600607687920-4e2a09cf159d.jpg";
import ph_1600607687939_ce8a6c25118c from "@/assets/photos/photo-1600607687939-ce8a6c25118c.jpg";
import ph_1600607688969_a5bfcd646154 from "@/assets/photos/photo-1600607688969-a5bfcd646154.jpg";
import ph_1613490493576_7fde63acd811 from "@/assets/photos/photo-1613490493576-7fde63acd811.jpg";

export const brand = {
  word1: "KAR",
  join: "is",
  word2: "SOFT", // rendered mirrored/flipped — the logo trick
  tagline: "Architecture & interiors · Yerevan",
  email: "hello@kar.studio",
  year: "2026",
  // EMPTY ON PURPOSE. These were placeholder handles that resolved to nothing —
  // a dead link on a client site is worse than no link. Every consumer renders
  // this list conditionally, so adding a real profile here is the only edit
  // needed to make it appear:
  //   { label: "Instagram", href: "https://instagram.com/<real-handle>" }
  social: [] as Array<{ label: string; href: string }>,
};

// Hero — staggered display lines; the last line is the italic serif accent.
export const hero = {
  lines: ["ARCHITECTURE", "THAT MAKES", "STONE FEEL"],
  accent: "soft.",
  sub: "In a fast world we build slow houses — Armenian tuff, timber and light, shaped into homes that outlast trends and keep their calm for generations.",
};

// Second statement (end of the horizontal pan).
export const statement = {
  lines: ["HOUSES", "THAT TEACH", "THE DAY"],
  accent: "to move slower.",
};

// Dark manifesto — revealed line by line as scroll passes.
export const manifesto = [
  "We carve homes from the oldest material this land knows —",
  "volcanic tuff, rose and black, cut open to the sun.",
  "Volumes stay quiet. Edges stay clean.",
  "Every room keeps a window on the mountains.",
  "Comfort first, spectacle never —",
  "beauty that works for the people inside it.",
];

// Values — three giant sliding words with numbered notes. Each carries a
// photo that the word weaves over/under as both move (alternating depths).
export const values = {
  label: "VALUES",
  items: [
    {
      n: "01",
      word: "STONE",
      copy: "Rose and black tuff from Armenian quarries — mass, texture and thermal calm that age into character instead of decay.",
      dir: 1, // slide direction
      img: ph_1600566753190_17f0baa2a6c3,
      alt: "Bathroom detail in warm stone tones",
    },
    {
      n: "02",
      word: "LIGHT",
      copy: "South courtyards, deep reveals and clerestories that move the sun across a room like a quiet clock.",
      dir: -1,
      img: ph_1600607687939_ce8a6c25118c,
      alt: "Daylight falling across a bright stairwell",
    },
    {
      n: "03",
      word: "SILENCE",
      copy: "Acoustic mass, garden buffers, honest materials — rooms that lower your pulse the moment the door closes.",
      dir: 1,
      img: ph_1600047509807_ba8f99d2cdde,
      alt: "Reading chair beside a tall garden window",
    },
  ],
};

// Projects — fictional but plausibly Armenian; photography is Unsplash.
export const projectsIntro = {
  // Narrow paper intro panel before the filmstrip — its own quiet voice.
  intro:
    "Luxury, for us, is quiet — a house that never has to raise its voice. We take one project at a time and build it slowly, so the calm is cut into the stone rather than staged for a photograph.",
  lines: ["WHO SAID", "CALM CAN'T BE"],
  accent: "bold?",
  sub: "Spaces that ignore trends and follow craft — local workshops, honest materials, rooms made first for the people who live in them.",
};

export type Project = {
  name: string;
  slug: string;
  place: string;
  year: string;
  img: StaticImageData;
  alt: string;
  // two-line caption under the closing project card
  blurb: string;
  theme: "paper" | "coral" | "ink" | "sky" | "slate";
  // "soon" renders a static Coming-soon pill instead of the Enquire link
  status?: "soon";
};

export const projects: Project[] = [
  {
    name: "SARYAN 12",
    slug: "saryan-12",
    place: "Yerevan",
    year: "2025",
    img: ph_1600585154340_be6161a56a0c,
    alt: "Sunlit living room with pale sofas and floor-to-ceiling windows",
    blurb: "Rose tuff and deep reveals in the heart of the city",
    theme: "paper",
  },
  {
    name: "DILIJAN RIDGE",
    slug: "dilijan-ridge",
    place: "Dilijan",
    year: "2024",
    img: ph_1512917774080_9991f1c4c750,
    alt: "Modern white house with a pool terrace surrounded by trees",
    blurb: "A long house that follows the ridge and the light",
    theme: "sky",
  },
  {
    name: "SEVAN SHORE",
    slug: "sevan-shore",
    place: "Sevan",
    year: "2023",
    img: ph_1600596542815_ffad4c1539a9,
    alt: "White volumes stepping toward the water, pool in the foreground",
    blurb: "White volumes stepping down toward still water",
    theme: "paper",
  },
  {
    name: "GARNI TERRACE",
    slug: "garni-terrace",
    place: "Garni",
    year: "2026",
    img: ph_1600585154084_4e5fe7c39198,
    alt: "House of stacked terraces over the gorge, morning light",
    blurb: "Stacked terraces reading the gorge, morning to dusk",
    theme: "slate",
    status: "soon", // upcoming — the reference closes with two of these
  },
  {
    name: "TUFF COURT",
    slug: "tuff-court",
    place: "Gyumri",
    year: "2026",
    img: ph_1523217582562_09d0def993a6,
    alt: "Stone house facade with warm evening light in the windows",
    blurb: "Black tuff and timber around a quiet inner court",
    theme: "ink",
    status: "soon", // under construction — mirrors the reference's upcoming card
  },
];

// Contact outro — collage pair, overlapping statement, CTA pill, contact row,
// then the colossal brand word the page scrolls through.
export const outro = {
  kicker: "(Contact)",
  // colossal invitation above the collage — the reference's "unlock your
  // dream" beat, in KAR's voice
  title: { lines: ["A CALM HOME"], accent: "starts here." },
  lines: ["BUILD"],
  accent: "slow.",
  copy: "One project at a time, from first sketch to the last door handle. Tell us about your site, your rooms, your pace — we answer within two days.",
  pill: "Request information",
  rowPlace: "Yerevan · Armenia",
  mega: "KAR", // the finale word — the studio's name, cropped past the viewport
  cardLabel: "Selected work",
  collage: [
    {
      src: ph_1600210492486_724fe5c67fb0,
      alt: "Living room corner in soft daylight",
    },
    {
      src: ph_1600566753086_00f18fb6b3ea,
      alt: "Kitchen island in pale wood and black stone",
    },
  ],
};

// Collage imagery for the horizontal pan (Unsplash, licensed-free).
export const collage = [
  {
    src: ph_1600607687939_ce8a6c25118c,
    alt: "Bright interior with wooden stairs and soft daylight",
  },
  {
    src: ph_1600566753190_17f0baa2a6c3,
    alt: "Minimal bathroom in warm stone tones",
  },
  {
    src: ph_1600210492486_724fe5c67fb0,
    alt: "Living room corner with linen sofa and oak side table",
  },
  {
    src: ph_1600566753086_00f18fb6b3ea,
    alt: "Kitchen island in pale wood with black stone counter",
  },
  {
    src: ph_1600047509807_ba8f99d2cdde,
    alt: "Reading chair by a tall window with garden view",
  },
];

// Second-layer pool — unique photos for the flip hand-offs, the cursor-follow
// box and the closing image, so no photo repeats across nearby beats.
export const pool = [
  {
    src: ph_1600210491892_03d54c0aaf87,
    alt: "Lounge in muted tones with low oak table",
  },
  {
    src: ph_1600585154526_990dced4db0d,
    alt: "Modern house opening onto a still pool at dusk",
  },
  {
    src: ph_1600566752355_35792bedcfea,
    alt: "Stone bathroom with a freestanding tub",
  },
  {
    src: ph_1600607687920_4e2a09cf159d,
    alt: "Double-height living space in soft daylight",
  },
  {
    src: ph_1600573472592_401b489a3cdc,
    alt: "Quiet bedroom corner in linen and timber",
  },
  {
    src: ph_1600566752229_250ed79470f8,
    alt: "Washbasin in pale stone under a round mirror",
  },
  {
    src: ph_1600607688969_a5bfcd646154,
    alt: "Hallway of light wood and shadow",
  },
  {
    src: ph_1600047509358_9dc75507daeb,
    alt: "House lit warm against the evening garden",
  },
  {
    src: ph_1613490493576_7fde63acd811,
    alt: "House of glass and timber glowing at dusk over still water",
  },
];

// /projects — the index page. Its grammar mirrors the reference's proyectos
// page: a pinned horizontal strip (ink intro statement → white single image →
// ink italic passage → five full-screen project cards → coral cierre) and then
// a cream vertical tail (chapter title → paired media → staggered lines →
// contact columns → mega-word footer). All copy here is ours, KAR's voice.
export const indexPage = {
  label: "(Projects)",
  intro: {
    lines: ["PLACES WHERE", "STONE LEARNS"],
    accent: "to be soft.",
    side: "No hard line between inside and out — open volumes in tuff and timber, rooms that keep their calm. One project at a time, built slowly with local workshops, so every house can afford to be patient.",
  },
  // ink passage — serif lines that brighten one after another as the panel
  // crosses (authored as lines so the stagger reads like the reference)
  passage: [
    "For years we have cut, matched and re-matched —",
    "rose tuff against oak, black stone against linen —",
    "until a room settles into quiet. That patience",
    "shows in the houses: landscapes of natural",
    "material and handmade calm, where wood,",
    "restraint and warmth build the shelter",
    "everyone needs to breathe.",
  ],
  // per-card field colours, in strip order (reference: beige/grey/blue/grey/beige)
  themes: ["cream", "slate", "blue", "slate", "cream"] as const,
  tail: {
    kicker: "(Contact)",
    title: { lines: ["UNLOCK YOUR"], accent: "slow home." },
    linesTitle: { lines: ["CALM IN ITS", "FULLEST"], accent: "expression." },
    copy: "Our priority is a close, personal service — one team, one project at a time, from the first walk of the site to the last door handle. Tell us what calm means to you, and we answer within two days.",
    pill: "Request information",
  },
};

// /values — the studio page. Its grammar mirrors the reference's "conócenos":
// a VERTICAL page (no horizontal strip) that opens with three pinned beats —
// offset display statements, a mission paragraph, a full-bleed image — then
// flows through a lines title, two column blocks, paired media, and closes on
// a coral gallery. All copy is ours.
export const valuesPage = {
  label: "(Values)",
  head: {
    a: ["THE MARK", "OF THE HAND"],
    b: ["SUBSTANCE", "WITHOUT COSTUME"],
    scroll: "(Scroll down)",
  },
  mission:
    "KAR began with one stubborn idea: that a house can be luxurious and quiet at the same time. We build slowly, in tuff and timber, with workshops from our own city — architecture that respects the ground it stands on and the people who will wake up in it.",
  lines: { lines: ["STONE WITH A MEMORY,", "CUT"], accent: "into calm." },
  // deliberately the bench, not a named founder — the studio's signature is
  // the hands on the work, and inventing a person would read as a real one
  emblem: {
    label: ["THE WORKSHOP.", "OUR SIGNATURE."],
    copy: "Behind every KAR house is a small bench of stonecutters, joiners and glaziers we have worked with for years. Nothing is drawn that they cannot make by hand, and nothing leaves the bench until it feels right under the palm. That is slower. It is also the whole point.",
  },
  detail:
    "Every detail is chosen so a house is not merely occupied but felt as an extension of how you live. Thick walls hold the temperature, deep reveals hold the light, and the machinery of the building stays out of sight — comfort that works quietly instead of announcing itself.",
  gallery: { kicker: "(Gallery)", lines: ["FIND"], accent: "the feeling." },
};

// Contact dialog — opened from the Contact link in the rail and the menu, and
// from the outro's pill. NOTE: there is no backend here, so it does not pretend
// to submit: it composes a message and hands it to the visitor's own mail app.
// That is also why there is no consent checkbox — the site stores nothing, and
// a checkbox would have to link to a privacy policy that doesn't exist.
export const contactModal = {
  kicker: "(Contact)",
  title: ["A CALM HOME", "STARTS HERE"],
  fields: {
    name: "Name",
    phone: "Phone",
    email: "Email",
    message: "Tell us about your site, your rooms, your pace",
  },
  send: "Send",
  sending: "Sending",
  consent: "I've read how KAR handles this message",
  // states, all truthful about what actually happened
  okDelivered: "Thank you — your message is with us. We answer within two days.",
  okUndelivered:
    "Saved, but email delivery isn't switched on for this build yet — please send it directly so nothing is lost:",
  failed: "That didn't send. Please email us directly:",
  close: "Close",
};

export const nav = [
  { label: "Studio", href: "#studio" },
  { label: "Values", href: "#values" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];
