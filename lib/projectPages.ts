// Project case-study pages. The reference's project template is a chaptered
// story: header → pinned full-bleed image → statement lines → two-column text
// → numbered chapters that alternate cream and ink, carrying paired and
// gridded images, centred passages and a spec list. This models that grammar
// as typed blocks so every project page reads with the same rhythm.
//
// All copy here is ours, written for these (fictional) KAR projects.

import { collage, outro, pool, projects, values } from "./content";

import type { StaticImageData } from "next/image";

// Dilijan Ridge and Saryan 12 used to carry another architecture firm's
// renders (normalisboring.es/lasolana). They were removed on 2026-12-17: a
// studio site may only show its own work or freely licensed photographs, so
// both pages now draw on the shared Unsplash pool in assets/photos/ until our
// own generated renders arrive (media-studio/generate-later/kar.md).
import ph_1523217582562 from "@/assets/photos/photo-1523217582562-09d0def993a6.jpg";
import ph_1600047509358 from "@/assets/photos/photo-1600047509358-9dc75507daeb.jpg";
import ph_1600210491892 from "@/assets/photos/photo-1600210491892-03d54c0aaf87.jpg";
import ph_1600210492486 from "@/assets/photos/photo-1600210492486-724fe5c67fb0.jpg";
import ph_1600566752229 from "@/assets/photos/photo-1600566752229-250ed79470f8.jpg";
import ph_1600566752355 from "@/assets/photos/photo-1600566752355-35792bedcfea.jpg";
import ph_1600566753086 from "@/assets/photos/photo-1600566753086-00f18fb6b3ea.jpg";
import ph_1600566753190 from "@/assets/photos/photo-1600566753190-17f0baa2a6c3.jpg";
import ph_1600573472592 from "@/assets/photos/photo-1600573472592-401b489a3cdc.jpg";
import ph_1600585154084 from "@/assets/photos/photo-1600585154084-4e5fe7c39198.jpg";
import ph_1600585154340 from "@/assets/photos/photo-1600585154340-be6161a56a0c.jpg";
import ph_1600585154526 from "@/assets/photos/photo-1600585154526-990dced4db0d.jpg";
import ph_1600596542815 from "@/assets/photos/photo-1600596542815-ffad4c1539a9.jpg";
import ph_1600607687920 from "@/assets/photos/photo-1600607687920-4e2a09cf159d.jpg";
import ph_1600607687939 from "@/assets/photos/photo-1600607687939-ce8a6c25118c.jpg";
import ph_1600607688969 from "@/assets/photos/photo-1600607688969-a5bfcd646154.jpg";
import ph_1613490493576 from "@/assets/photos/photo-1613490493576-7fde63acd811.jpg";
// Sevan Shore's hero: a pool below a glass-walled house on a lawn, daylight.
// 3310×1280 — very wide (2.59:1): the 1.42:1 hero box shows only the central
// 55% of its width at rest, so the loungers at the far right are outside the
// frame until the zoom-out is at its widest.
import sevanPoolLawn from "@/assets/sol/sevan-pool-lawn.jpg";
// Garni Terrace's hero: terraced glass houses stepping up a wooded hill above
// a pool court. 3168×1344 (2.36:1) — the 1.42:1 box shows its central 60%.
import garniTerracesPool from "@/assets/sol/garni-terraces-pool.jpg";
// Tuff Court's hero: a lit courtyard at dusk between stepped terrace houses,
// string lights over a dining terrace, a koi rill in the paving. 2752×1536
// (1.79:1) — the 1.42:1 box shows its central 79% of width.
import tuffCourtDusk from "@/assets/sol/tuff-court-dusk.jpg";

export type Img = { src: StaticImageData; alt: string };

export type Block =
  | { t: "full"; img: Img } // pinned full-bleed image
  | { t: "double"; imgs: [Img, Img] } // a pair, side by side
  | { t: "multi"; imgs: Img[] } // a small grid
  | { t: "lines"; lines: string[]; accent?: string } // giant statement
  | { t: "cols"; lead?: string; body: string[] } // two-column body text
  | { t: "center"; body: string[] } // narrow centred passage
  | { t: "facts"; groups: { title: string; rows: [string, string][] }[] }
  // ── the "nb" grammar, measured off normalisboring.es (see ProjectPage.variant)
  | { t: "statement"; lines: StatementLine[] } // 6.5rem serif, lines alternating alignment
  | { t: "text"; tier: "big" | "normal"; heading?: string; body: string[] } // right-column copy
  | { t: "pair"; imgs: [Img, Img] } // 6/4 asymmetric pair, one shared height
  | { t: "cards"; label: string; title: string; items: Card[] } // "(Details)" staggered cards
  | { t: "gallery"; label: string; title: string; imgs: Img[] }; // horizontal 16:9 strip

// One line of a statement. The reference sets each line as its own flex row:
// `col-12 align-left` by default, and the closing line(s) as `col-6 align-right`
// — a half-width row pushed to the right edge — or `col-12 align-right`.
export type StatementLine = { text: string; right?: boolean; half?: boolean };
export type Card = { img: Img; title: string; body: string };

export type Chapter = {
  n: string;
  title: string;
  dark?: boolean; // ink section, like the reference's black chapters
  blocks: Block[];
  // nb chapter head — the trio "Chapter one / THE RIDGE / (1)" in the thin
  // editorial serif, then the chapter name huge and centred (12rem at 1440)
  kicker?: string;
  big?: string[];
};

export type ProjectPage = {
  pretitle: string;
  caption: string;
  hero: Img;
  intro: { lines: string[]; accent: string };
  lead: string;
  chapters: Chapter[];
  // "nb" — the normalisboring.es project layout, applied to Dilijan Ridge only:
  // a full-viewport hero photograph with an editorial caption, beige and black
  // grounds instead of paper, the chapter-intro trio and giant chapter names,
  // statement lines with alternating alignment, body copy in two tiers in the
  // right-hand column, 6/4 image pairs, featured cards and a horizontal gallery.
  // Every value the view uses for it was measured on the reference at 1440 and
  // 390 (see the .nb block in globals.css). The other four projects keep the
  // original template untouched.
  variant?: "nb";
  heroCaption?: string;
  opening?: Block[]; // nb: the blocks between the hero and chapter one
  // The nb HERO on its own — pale-blue ground, a small centred photograph and
  // the project name as a giant difference-blended wordmark that runs past it
  // on both sides, arriving full-bleed and pulling back — on a page that
  // otherwise keeps the original template. First applied to Saryan 12.
  heroStyle?: "nb";
  // Where the nb hero's zoom-out OPENS, as [x, y] percent of the resting box
  // (i.e. of what the viewer sees at rest, after object-fit: cover has cropped
  // the photograph). The entrance keeps this point fixed on screen while the
  // box scales down, so the viewport opens on it. Per page, because it is a
  // detail OF the photograph: Saryan's is the loungers by the pool, Dilijan's
  // the fountain at the end of the path. Default 56/62 (Saryan) if omitted.
  heroFocus?: [number, number];
};

// The shared photo pool, DE-DUPLICATED by src: collage/values/outro overlap
// heavily, and without this two neighbouring picks can land on the same photo
// (a paired block would show one image twice).
// Keyed on the PHOTO ID — the local filename keeps the original photo-… slug
// (assets/photos/photo-….jpg), so it survives in the bundled path and remains
// the stable identity even if the same photo ever ships at several sizes.
const photoId = (img: StaticImageData) => (img.src.match(/photo-[a-z0-9-]+/) ?? [img.src])[0];
const LIB: Img[] = Array.from(
  new Map(
    [
      ...pool,
      ...collage,
      ...outro.collage,
      ...values.items.map((v) => ({ src: v.img, alt: v.alt })),
      ...projects.map((p) => ({ src: p.img, alt: p.alt })),
    ].map((img) => [photoId(img.src), img]),
  ).values(),
);
// Sequential from a per-project offset — distinct as long as n <= LIB.length.
const pick = (offset: number, n: number): Img[] =>
  Array.from({ length: n }, (_, i) => LIB[(offset + i) % LIB.length]);

type Seed = {
  slug: string;
  pretitle: string;
  intro: { lines: string[]; accent: string };
  lead: string;
  offset: number;
  chapters: {
    title: string;
    dark?: boolean;
    statement?: { lines: string[]; accent?: string };
    body: string[];
    centre?: string[];
  }[];
  facts: { title: string; rows: [string, string][] }[];
};

const SEEDS: Seed[] = [
  {
    slug: "saryan-12",
    pretitle: "A house in the city that keeps its own quiet",
    intro: { lines: ["ROSE TUFF", "AND DEEP"], accent: "reveals." },
    lead:
      "A narrow city plot on a loud street, turned inward. The rooms face a courtyard cut into the middle of the plan, so the house borrows its light from above rather than from the traffic.",
    offset: 0,
    chapters: [
      {
        title: "The plot",
        statement: { lines: ["A STREET", "THAT NEVER"], accent: "stops." },
        body: [
          "The site is eleven metres wide and hemmed on both sides. Everything the neighbours built here turns its face to the road; we turned ours away from it and cut a court into the centre of the plan instead.",
          "That single move set the rest. Living rooms open onto the court, bedrooms sit above it, and the street sees only a wall of rose tuff with three deep openings in it.",
        ],
      },
      {
        title: "The section",
        dark: true,
        statement: { lines: ["LIGHT ARRIVES", "FROM"], accent: "above." },
        body: [
          "Because the court is narrow, the light had to be helped down into it. The upper floor steps back, the court walls are lime-washed pale, and a clerestory catches the last of the western sun and throws it onto the kitchen wall.",
          "The stair is the one place the two halves of the house meet. It runs along the party wall in a single flight, lit from a rooflight the whole length of it.",
        ],
        centre: [
          "By four in the afternoon the court is the brightest room in the house, and the street is still just a sound behind a wall.",
        ],
      },
      {
        title: "The material",
        statement: { lines: ["ROSE TUFF,", "CUT AND"], accent: "left alone." },
        body: [
          "Tuff from a quarry two hours north, cut into deep blocks and laid without cladding. It carries the weight, holds the warmth of the afternoon, and will darken slowly at the edges where hands touch it.",
          "Inside, oak and lime plaster. No paint on the stone. Nothing here needs replacing on a cycle.",
        ],
      },
    ],
    facts: [
      {
        title: "Project",
        rows: [
          ["Type", "Private house"],
          ["Status", "Concept, not built"],
          ["Area", "240 m²"],
          ["Plot", "11 × 32 m"],
        ],
      },
      {
        title: "Materials",
        rows: [
          ["Structure", "Rose tuff, concrete"],
          ["Floors", "Oak, honed basalt"],
          ["Walls", "Lime plaster"],
          ["Joinery", "Local oak"],
        ],
      },
    ],
  },
  {
    slug: "dilijan-ridge",
    pretitle: "A long house that follows the ridge and the light",
    intro: { lines: ["A LINE DRAWN", "ALONG THE"], accent: "hillside." },
    lead:
      "A single long volume set into the slope above Dilijan, sitting with the contour rather than across it, so the forest keeps running past the house on both sides.",
    offset: 4,
    chapters: [
      {
        title: "The ridge",
        statement: { lines: ["THE GROUND", "CAME"], accent: "first." },
        body: [
          "We walked the slope for a season before drawing anything. The house ended up where the ridge flattens for about forty metres — the only place a long plan could sit without cutting into the hill.",
          "Nothing was levelled. The floor steps down twice along its length, following the ground, which is why the far end of the living room sits a metre lower than the entrance.",
        ],
      },
      {
        title: "The long room",
        dark: true,
        statement: { lines: ["ONE ROOM,", "FORTY METRES"], accent: "long." },
        body: [
          "The plan is a single depth, so every room has the valley on one side and the forest on the other. Cross-ventilation comes free; so does the light, which moves the whole length of the house across the day.",
          "The glazing is set deep behind the timber structure, so in summer the frame shades it entirely and in winter the low sun reaches the back wall.",
        ],
        centre: [
          "In August the house stays cool without a single machine running. That was the brief, stated once, on the first day.",
        ],
      },
      {
        title: "Timber",
        statement: { lines: ["CUT NEARBY,", "LEFT"], accent: "raw." },
        body: [
          "Beech and pine from managed forest within the region, dressed at a mill twenty minutes away. The structure is visible everywhere; there is no lining hiding it.",
          "Outside, the boards are left untreated. They have already gone silver on the weather side and will keep going.",
        ],
      },
    ],
    facts: [
      {
        title: "Project",
        rows: [
          ["Type", "Private house"],
          ["Status", "Concept, not built"],
          ["Area", "310 m²"],
          ["Altitude", "1,240 m"],
        ],
      },
      {
        title: "Materials",
        rows: [
          ["Structure", "Beech frame"],
          ["Cladding", "Untreated pine"],
          ["Floors", "Wide-board oak"],
          ["Roof", "Standing-seam zinc"],
        ],
      },
    ],
  },
  {
    slug: "sevan-shore",
    pretitle: "White volumes stepping down toward still water",
    intro: { lines: ["THREE VOLUMES", "WALKING TO"], accent: "the water." },
    lead:
      "A summer house broken into three pieces so the slope could stay as it was. Each volume holds one part of the day, and the gaps between them frame the lake.",
    offset: 8,
    chapters: [
      {
        title: "Three pieces",
        statement: { lines: ["BROKEN UP", "SO THE HILL"], accent: "could stay." },
        body: [
          "One building here would have needed a retaining wall four metres high. Three smaller ones, stepped, needed almost nothing — each sits on its own shelf of ground.",
          "The pieces hold sleeping, gathering and bathing. You cross open ground between them, which sounds inconvenient and turns out to be the best part of the house.",
        ],
      },
      {
        title: "The water",
        dark: true,
        statement: { lines: ["EVERY ROOM", "ENDS AT"], accent: "the lake." },
        body: [
          "The volumes are turned a few degrees off each other, so no window looks at another window and every opening ends on water rather than on the neighbours.",
          "The pool sits between the lower two, at the level of the lake beyond it, so from the terrace the two surfaces read as one.",
        ],
      },
      {
        title: "White and shade",
        statement: { lines: ["LIME WHITE,", "DEEP"], accent: "shadow." },
        body: [
          "Lime render over blockwork, brushed on by hand. It keeps the volumes reading as one material and reflects the light coming off the lake back up into the rooms.",
          "Every opening is deep-set. The shadows do the work that a colour would otherwise have to do.",
        ],
        centre: ["Nothing on this site is air-conditioned. The shade and the water do it."],
      },
    ],
    facts: [
      {
        title: "Project",
        rows: [
          ["Type", "Summer house"],
          ["Status", "Concept, not built"],
          ["Area", "265 m²"],
          ["Volumes", "Three"],
        ],
      },
      {
        title: "Materials",
        rows: [
          ["Structure", "Block, concrete"],
          ["Finish", "Hand-brushed lime"],
          ["Floors", "Poured lime"],
          ["Openings", "Bronzed aluminium"],
        ],
      },
    ],
  },
  {
    slug: "garni-terrace",
    pretitle: "Stacked terraces reading the gorge, morning to dusk",
    intro: { lines: ["TERRACES CUT", "INTO THE"], accent: "gorge." },
    lead:
      "A house that is mostly outdoor room. Four terraces stack down the cliff edge above Garni, each one shaded at a different hour, so the family moves down the house as the day goes on.",
    offset: 12,
    chapters: [
      {
        title: "The edge",
        statement: { lines: ["BUILDING ON", "A CLIFF"], accent: "edge." },
        body: [
          "The plot ends in a forty-metre drop. Everything structural happens at the back, against solid rock, so the terraces can cantilever out with nothing under them.",
          "The lowest terrace hangs almost two metres past the last column. Standing on it, the gorge starts directly beneath your feet.",
        ],
      },
      {
        title: "Following the sun",
        dark: true,
        statement: { lines: ["A HOUSE YOU", "MOVE THROUGH"], accent: "by the hour." },
        body: [
          "The upper terrace takes the morning; by noon it is unusable and the middle one is in full shade. The family moves down through the day and ends on the lowest terrace at dusk.",
          "It sounds like a diagram. In practice you just follow the shade without thinking about it, which is what we were after.",
        ],
        centre: [
          "The interior is small on purpose. Most of the year the house is the terraces, and the rooms are only where you sleep.",
        ],
      },
      {
        title: "Basalt",
        statement: { lines: ["BLACK STONE", "FROM THE"], accent: "same gorge." },
        body: [
          "Basalt from the gorge below, the same stone the cliff is made of. Split-faced on the walls, honed underfoot.",
          "Against it, pale oak and a lot of glass. The house reads as one dark line from the far side of the valley.",
        ],
      },
    ],
    facts: [
      {
        title: "Project",
        rows: [
          ["Type", "Private house"],
          ["Status", "Concept, not built"],
          ["Area", "280 m²"],
          ["Terraces", "Four"],
        ],
      },
      {
        title: "Materials",
        rows: [
          ["Structure", "Concrete, rock anchors"],
          ["Cladding", "Split-faced basalt"],
          ["Floors", "Honed basalt, oak"],
          ["Rails", "Blackened steel"],
        ],
      },
    ],
  },
  {
    slug: "tuff-court",
    pretitle: "Black tuff and timber around a quiet inner court",
    intro: { lines: ["A COURT", "IN THE MIDDLE"], accent: "of everything." },
    lead:
      "Four small houses around one shared court in Gyumri, built from the black tuff the city is made of. A single project, but read as a piece of street rather than a building.",
    offset: 16,
    chapters: [
      {
        title: "Four houses",
        statement: { lines: ["NOT ONE", "BUILDING BUT"], accent: "four." },
        body: [
          "The brief asked for four dwellings on a corner plot. Making them one block would have been simpler and would have produced exactly the object the street did not need.",
          "Instead, four narrow houses hold the two street edges and turn their backs to form a court. Each has its own door from the street and its own door to the court.",
        ],
      },
      {
        title: "The court",
        dark: true,
        statement: { lines: ["SHARED, BUT", "NOT"], accent: "public." },
        body: [
          "The court is reached through a single passage under the corner house, so it belongs clearly to the four families and to nobody else.",
          "One tree, one long bench, a water point. Everything else was left out on purpose — it fills up with whatever the families bring to it.",
        ],
        centre: [
          "Gyumri has been building courts like this for two centuries. We did not invent anything here; we measured what was already working.",
        ],
      },
      {
        title: "Black tuff",
        statement: { lines: ["THE CITY'S", "OWN"], accent: "stone." },
        body: [
          "Black tuff, laid in the coursing the city has always used, by masons who have been cutting it their whole lives. The detailing is deliberately ordinary.",
          "Timber balconies face the court, painted the deep red that survives on the older houses nearby.",
        ],
      },
    ],
    facts: [
      {
        title: "Project",
        rows: [
          ["Type", "Four dwellings"],
          ["Status", "Concept, not built"],
          ["Area", "620 m² total"],
          ["Court", "18 × 14 m"],
        ],
      },
      {
        title: "Materials",
        rows: [
          ["Structure", "Black tuff"],
          ["Balconies", "Painted timber"],
          ["Floors", "Oak, tuff paving"],
          ["Roofs", "Clay tile"],
        ],
      },
    ],
  },
];

// Compose each seed into the reference's block rhythm.
function build(seed: Seed): ProjectPage {
  const imgs = pick(seed.offset, 12);
  let k = 0;
  const next = () => imgs[k++ % imgs.length];

  const chapters: Chapter[] = seed.chapters.map((c, ci) => {
    const blocks: Block[] = [{ t: "full", img: next() }];
    if (c.statement) blocks.push({ t: "lines", lines: c.statement.lines, accent: c.statement.accent });
    blocks.push({ t: "cols", body: c.body });
    blocks.push({ t: "double", imgs: [next(), next()] });
    if (c.centre) blocks.push({ t: "center", body: c.centre });
    // the last chapter closes on the spec list and a grid, like the reference
    if (ci === seed.chapters.length - 1) {
      blocks.push({ t: "multi", imgs: [next(), next(), next()] });
      blocks.push({ t: "facts", groups: seed.facts });
    }
    return { n: `0${ci + 1}`, title: c.title, dark: c.dark, blocks };
  });

  const p = projects.find((x) => x.slug === seed.slug)!;
  return {
    pretitle: seed.pretitle,
    caption: `${p.name} — ${p.place}`,
    hero: { src: p.img, alt: p.alt },
    intro: seed.intro,
    lead: seed.lead,
    chapters,
  };
}

// ── Dilijan Ridge, told in the normalisboring.es grammar ──────────────────
// Written out explicitly rather than seeded: the nb layout carries its own
// block kinds, and every image is one the client chose for this house. The
// copy is the seed's — the same story, now paced the way the reference paces
// La Solana: hero → statement → intro → three chapters, each opened by a full
// image, a statement and a right-column text, closed by cards or a gallery.
const s = (text: string, right = false, half = false): StatementLine => ({ text, right, half });
const im = (src: StaticImageData, alt: string): Img => ({ src, alt });

// Alt text written from the photographs themselves (2026-12-17, rechecked
// 2026-12-26 together with the ALT list in content.ts).
const dilijan = {
  houseDay: im(ph_1600607688969, "Timber and black-clad house under a tall gum tree, a lawn in front, daylight"),
  houseDusk: im(ph_1600585154340, "The same house at dusk, the glazed living room lit under the tree"),
  cornerDusk: im(ph_1600585154526, "Dark timber-clad corner of the house at dusk, warm light in the windows"),
  entrance: im(ph_1600566753190, "Timber and glass house front beside a black-clad wall, a woman walking a dog past the door"),
  timberFront: im(ph_1600047509358, "Front of a white house with a timber-clad upper volume, lawn and stepping stones"),
  longPool: im(ph_1600573472592, "Long pool beside the house under a perforated white screen, timber deck beyond"),
  overhang: im(ph_1613490493576, "White house with a deep timber-lined overhang above a pool"),
  openRoom: im(ph_1600585154084, "Living room with a grey tiled fireplace wall, open along one side to a covered terrace"),
  oakWall: im(ph_1600607687939, "Living room with a timber-panelled wall, a pale grey sofa and a round table"),
  stairRoom: im(ph_1600566753086, "Living room with blue sofas and an open timber stair beside a wall of tall windows"),
  galleryWall: im(ph_1600210492486, "Living corner with a wall of framed prints, a leather sofa and plants"),
  kitchen: im(ph_1600566752229, "White kitchen with a marble splashback and three oak stools"),
  bath: im(ph_1600566752355, "Dark-tiled bathroom with a freestanding tub under a high window"),
  beams: im(ph_1600210491892, "Bright living room under timber beams, arched windows either side of the fireplace"),
  dining: im(ph_1600607687920, "Dining table by a glass wall, a steel stair rising behind"),
  water: im(ph_1600596542815, "White three-storey villa with glass balconies above a curved pool"),
};

const DILIJAN_NB: ProjectPage = {
  variant: "nb",
  pretitle: "A long house that follows the ridge and the light",
  caption: "Dilijan Ridge — Dilijan",
  heroCaption: "Dilijan Ridge — Dilijan, 1,240 m",
  hero: dilijan.houseDay,
  // the glazed living room under the tree trunk, ~45% / 55% of the photograph
  heroFocus: [45, 55],
  intro: { lines: ["A LINE DRAWN", "ALONG THE"], accent: "hillside." },
  lead:
    "A single long volume set into the slope above Dilijan, sitting with the contour rather than across it, so the forest keeps running past the house on both sides.",
  opening: [
    {
      t: "statement",
      lines: [s("THE GROUND"), s("CAME FIRST,"), s("THE HOUSE FOLLOWED", true, true)],
    },
    {
      t: "text",
      tier: "big",
      body: [
        "A single long volume set into the slope above Dilijan, sitting with the contour rather than across it, so the forest keeps running past the house on both sides. Nothing was levelled: the floor steps down twice along its length, following the ground.",
      ],
    },
  ],
  chapters: [
    {
      n: "1",
      kicker: "Chapter one",
      title: "THE RIDGE",
      big: ["THE FOREST", "KEPT RUNNING"],
      blocks: [
        { t: "full", img: dilijan.houseDusk },
        { t: "statement", lines: [s("A LINE DRAWN"), s("ALONG THE"), s("HILLSIDE", true, true)] },
        {
          t: "text",
          tier: "normal",
          heading: "Do you feel the quiet?",
          body: [
            "We walked the slope for a season before drawing anything. The house ended up where the ridge flattens for about forty metres — the only place a long plan could sit without cutting into the hill.",
            "Nothing was levelled. The floor steps down twice along its length, following the ground, which is why the far end of the living room sits a metre lower than the entrance.",
          ],
        },
        { t: "pair", imgs: [dilijan.cornerDusk, dilijan.entrance] },
        {
          t: "text",
          tier: "normal",
          body: [
            "The approach is on foot, along a paved path between the planting, so the car is left at the road and the house is reached the way the forest is. By the time you arrive the sound of the road has gone.",
          ],
        },
        { t: "pair", imgs: [dilijan.timberFront, dilijan.longPool] },
        { t: "statement", lines: [s("QUIET LUXURY,"), s("IN LEAGUE WITH THE PLACE", true)] },
        {
          t: "center",
          body: [
            "The volumes settle into the slope rather than standing on it, so from the valley the house reads as one low line under the trees.",
          ],
        },
        {
          t: "cards",
          label: "(Details)",
          title: "SIMPLE ELEGANCE",
          items: [
            {
              img: dilijan.overhang,
              title: "South-facing, all day",
              body: "The long side faces the valley and the sun. The terraces catch the last of it, which is when the house is at its best.",
            },
            {
              img: dilijan.openRoom,
              title: "Shade you can adjust",
              body: "Timber blinds and sheer curtains between the room and the terrace, so the same opening works in July and in October.",
            },
            {
              img: dilijan.oakWall,
              title: "Every bedroom opens out",
              body: "No room is only inside. Each bedroom has its own piece of terrace and its own view along the ridge.",
            },
          ],
        },
        {
          t: "gallery",
          label: "(Gallery)",
          title: "SPACES THAT INSPIRE",
          imgs: [dilijan.stairRoom, dilijan.galleryWall, dilijan.kitchen, dilijan.bath, dilijan.beams, dilijan.dining],
        },
      ],
    },
    {
      n: "2",
      kicker: "Chapter two",
      title: "THE LONG ROOM",
      dark: true,
      big: ["ONE ROOM,", "FORTY METRES"],
      blocks: [
        { t: "full", img: dilijan.dining },
        { t: "statement", lines: [s("ROOMS THAT"), s("BREATHE"), s("THE FOREST", true, true)] },
        {
          t: "text",
          tier: "normal",
          heading: "Light and air",
          body: [
            "The plan is a single depth, so every room has the valley on one side and the forest on the other. Cross-ventilation comes free; so does the light, which moves the whole length of the house across the day.",
            "The glazing is set deep behind the timber structure, so in summer the frame shades it entirely and in winter the low sun reaches the back wall.",
          ],
        },
        { t: "pair", imgs: [dilijan.galleryWall, dilijan.kitchen] },
        { t: "statement", lines: [s("WE BUILD WHAT"), s("WE LIKE."), s("THAT IS THE DIFFERENCE", true)] },
        {
          t: "center",
          body: [
            "In August the house stays cool without a single machine running. That was the brief, stated once, on the first day.",
          ],
        },
        { t: "full", img: dilijan.water },
        {
          t: "text",
          tier: "big",
          body: [
            "Nothing on show. Storage disappears into the timber lining, the kitchen is one long counter facing the view, and the only things left out are the ones you use every day.",
          ],
        },
      ],
    },
    {
      n: "3",
      kicker: "Chapter three",
      title: "TIMBER",
      big: ["CUT NEARBY,", "LEFT RAW"],
      blocks: [
        { t: "statement", lines: [s("BEECH AND PINE"), s("FROM THE VALLEY", true, true)] },
        {
          t: "text",
          tier: "big",
          body: [
            "Beech and pine from managed forest within the region, dressed at a mill twenty minutes away. The structure is visible everywhere; there is no lining hiding it.",
          ],
        },
        { t: "pair", imgs: [dilijan.oakWall, dilijan.entrance] },
        {
          t: "text",
          tier: "normal",
          heading: "Outside, untreated",
          body: [
            "The boards are left as they came off the saw. They have already gone silver on the weather side and will keep going; in ten years the house will be the colour of the rocks above it.",
          ],
        },
        {
          t: "facts",
          groups: [
            {
              title: "Project",
              rows: [
                ["Type", "Private house"],
                ["Status", "Concept, not built"],
                ["Area", "310 m²"],
                ["Altitude", "1,240 m"],
              ],
            },
            {
              title: "Materials",
              rows: [
                ["Structure", "Beech frame"],
                ["Cladding", "Untreated pine"],
                ["Floors", "Wide-board oak"],
                ["Roof", "Standing-seam zinc"],
              ],
            },
          ],
        },
      ],
    },
  ],
};

const seeded = Object.fromEntries(SEEDS.map((sd) => [sd.slug, build(sd)])) as Record<
  string,
  ProjectPage
>;

export const projectPages: Record<string, ProjectPage> = {
  ...seeded,
  // the explicit page wins over the seeded one for the same slug
  "dilijan-ridge": DILIJAN_NB,
  // Saryan 12 keeps its seeded body but takes the nb hero (the La Solana
  // fire-pit render it used was swapped out on 2026-12-17, see the imports).
  "saryan-12": {
    ...seeded["saryan-12"],
    heroStyle: "nb",
    hero: { src: ph_1523217582562, alt: "White rendered house of stacked volumes with deep window reveals, a garden in front" },
    heroCaption: "Saryan 12 — Yerevan",
    // the deep-set doorway at the centre of the facade
    heroFocus: [50, 55],
  },
  // Sevan Shore: seeded body, nb hero, the pool-and-glass-house render.
  "sevan-shore": {
    ...seeded["sevan-shore"],
    heroStyle: "nb",
    hero: { src: sevanPoolLawn, alt: "A pool set in a lawn below a glass-walled house, under a plane tree and two red maples" },
    heroCaption: "Sevan Shore — Sevan",
    // opens on the house's glass facade: ~62% / 40% of the image, and the
    // 1.42:1 box crops this 2.59:1 master to its central 55% of width
    // (22.6%..77.4%), so 62% of the image is 72% of the box; y maps 1:1.
    heroFocus: [72, 40],
  },
  // Garni Terrace: seeded body, nb hero, the terraced-hillside render. This
  // also retires the page's own KAR/All-projects bar — Chrome owns the corners.
  "garni-terrace": {
    ...seeded["garni-terrace"],
    heroStyle: "nb",
    hero: { src: garniTerracesPool, alt: "Terraced glass houses stepping up a wooded hillside above a stone pool court" },
    heroCaption: "Garni Terrace — Garni",
    // opens on the terraced stack itself — the name of the project — at
    // ~65% / 36% of the image; the box crops this 2.36:1 master to its central
    // 60.2% of width (19.9%..80.1%), so 65% of the image is 75% of the box.
    heroFocus: [75, 36],
  },
  // Tuff Court: the last of the five onto the nb hero — which also retires
  // the last page-owned KAR/All-projects bar under Chrome's wordmark and Menu.
  "tuff-court": {
    ...seeded["tuff-court"],
    heroStyle: "nb",
    hero: { src: tuffCourtDusk, alt: "A lit courtyard at dusk between stepped terrace houses — string lights, a dining terrace and a koi rill in the paving" },
    heroCaption: "Tuff Court — Gyumri",
    // opens on the lit dining terrace under the string lights: ~58% / 58% of
    // the image; the box crops this 1.79:1 master to its central 79.3% of
    // width (10.3%..89.7%), so 58% of the image is 60% of the box.
    heroFocus: [60, 58],
  },
};
