/**
 * Kerala Homes: the editorial chapters on /kerala and the homepage rail.
 *
 * Photographs are illustrative (Unsplash and Wikimedia Commons, see /credits).
 * None shows a PAM project. Surfaces listed under a chapter are catalogue
 * samples "of a similar character"; they are not the materials in the photo,
 * and PAM does not make lime, oxide, laterite or timber. Keep copy to what a
 * visitor can choose at a PAM showroom.
 */

export type Chapter = {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  /** Second half of the heading, set in italic */
  titleEm: string;
  intro: string;
  /** Card image on the homepage rail */
  cover: string;
} & (
  | {
      kind: "split";
      image: string;
      /** Optional second image, shown smaller */
      detail?: string;
      body: string[];
      /** Catalogue slugs of a similar character */
      surfaces: string[];
      /** Extra links, e.g. to sanitaryware */
      links?: { href: string; label: string }[];
      reverse?: boolean;
      tone?: "light" | "dark";
    }
  | { kind: "gallery"; items: string[] }
  | { kind: "materials" }
  | { kind: "journal" }
);

export const chapters: Chapter[] = [
  {
    id: "kerala-homes",
    number: "01",
    eyebrow: "Kerala Homes",
    title: "Roofs that shed the monsoon,",
    titleEm: "rooms that hold the light.",
    intro:
      "Sloping Mangalore tiled roofs, laterite walls, lime-washed rooms and deep eaves: the Kerala house, old and new. Architectural inspiration for the home you are building.",
    cover: "heritageRoofs",
    kind: "gallery",
    items: ["h04", "h06", "h11", "h12", "k01", "k08"],
  },
  {
    id: "courtyard",
    number: "02",
    eyebrow: "The Courtyard",
    title: "The nadumuttam,",
    titleEm: "open to the sky.",
    intro: "The courtyard at the heart of the nalukettu brings rain, light and air into the middle of the house.",
    cover: "heritageCourtyardTall",
    kind: "split",
    image: "heritageCourtyardTall",
    detail: "heritageNadumuttam",
    body: [
      "Many new Kerala homes bring the nadumuttam back, as a planted court, a skylit void over the living room or a small open-to-sky garden beside the dining table.",
      "The floor has to cope with rain one hour and bare feet the next. Matte, textured surfaces with a little grip suit the open court; a patterned border can frame it.",
    ],
    surfaces: ["terracotta-rossa", "chettinad-pattern", "sabbia-stone"],
  },
  {
    id: "materials",
    number: "03",
    eyebrow: "Material Stories",
    title: "Oxide, terracotta, stone,",
    titleEm: "wood and pattern.",
    intro:
      "The materials that give Kerala homes their character, and the tiles that carry the same colour and feel with less upkeep.",
    cover: "texAthangudi",
    kind: "materials",
  },
  {
    id: "modern-nalukettu",
    number: "04",
    eyebrow: "The Modern Nalukettu",
    title: "Four wings around a court,",
    titleEm: "reimagined.",
    intro: "The plan of the nalukettu, with glass, concrete and large format floors.",
    cover: "heritageSkylightCourt",
    kind: "split",
    image: "heritageSkylightCourt",
    detail: "villaStonePillars",
    body: [
      "Timber galleries become glass corridors, the courtyard becomes a double height living room, and the pillars stay, in stone or in timber.",
      "Large format floors run through the wings without a break, so the house still reads as one room around a centre.",
    ],
    surfaces: ["statuario-bianco", "rovere-spina", "laterite-cladding"],
    reverse: true,
  },
  {
    id: "tropical-bathrooms",
    number: "05",
    eyebrow: "Tropical Bathrooms",
    title: "Bathrooms that borrow",
    titleEm: "from the garden.",
    intro: "Skylights, plants, stone and timber, in the spirit of the Kerala resort bathroom.",
    cover: "bathTropicalGarden",
    kind: "split",
    image: "bathTropicalGarden",
    detail: "bathTropicalSkylight",
    body: [
      "Stone look walls, a warm floor that grips when wet, and a basin and mixer picked to suit them.",
      "Choose the tiles and the sanitaryware side by side: browse the catalogue, then plan the room in the bathroom planner.",
    ],
    surfaces: ["pietra-grafite", "sabbia-stone", "teak-deck"],
    links: [
      { href: "/sanitaryware", label: "Browse sanitaryware" },
      { href: "/my-space#bathroom", label: "Plan a bathroom" },
    ],
    tone: "dark",
  },
  {
    id: "veranda",
    number: "06",
    eyebrow: "The Kerala Veranda",
    title: "Shaded living,",
    titleEm: "under deep eaves.",
    intro: "The sit-out, the poomukham, the swing on the veranda: the room where the family spends the evening.",
    cover: "heritageVeranda",
    kind: "split",
    image: "heritageVeranda",
    detail: "villaPoolNight",
    body: [
      "Rain blows in under the eaves, so the veranda floor should be matte and textured. Warm reds and wood looks keep it in step with the timber.",
      "Ask for step and riser pieces for the plinth, and a matching tile for the car porch.",
    ],
    surfaces: ["terracotta-rossa", "teak-deck", "granito-antracite"],
    reverse: true,
  },
  {
    id: "heritage-modern",
    number: "07",
    eyebrow: "Heritage Meets Modern",
    title: "Traditional materials,",
    titleEm: "contemporary homes.",
    intro: "Athangudi rugs in a marble hall, red floors under a glass roof, laterite beside timber and concrete.",
    cover: "heritageAthangudiHall",
    kind: "gallery",
    items: ["h02", "k02", "h05", "k09", "h08", "k04"],
  },
  {
    id: "journal",
    number: "08",
    eyebrow: "Kerala Design Journal",
    title: "Notes on architecture,",
    titleEm: "flooring and interiors.",
    intro: "Short notes to take to your architect, and to the showroom.",
    cover: "heritageAthangudiEntrance",
    kind: "journal",
  },
];

/** Material Stories: one card per material, linked to similar catalogue samples. */
export const materials: { name: string; image: string; story: string; href: string; cta: string }[] = [
  {
    name: "Red oxide",
    image: "heritageCourtyardTall",
    story: "The polished red floor of the tharavadu, cool underfoot. Terracotta and red matte tiles give the colour without the polishing.",
    href: "/collections/terracotta-rossa",
    cta: "Terracotta Rossa",
  },
  {
    name: "Terracotta",
    image: "texTerracotta",
    story: "Fired clay on roofs and floors. Warm, earthy and at home on a sit-out or a courtyard edge.",
    href: "/collections?category=matte",
    cta: "Matte finishes",
  },
  {
    name: "Laterite",
    image: "texLaterite",
    story: "Kerala's red building stone, cut from the ground. Stone look cladding brings it to an elevation or a feature wall.",
    href: "/collections/laterite-cladding",
    cta: "Laterite Cladding",
  },
  {
    name: "Teak and rosewood",
    image: "heritageVeranda",
    story: "Pillars, ceilings and swings. Wood look tiles carry the warmth onto floors that see rain and feet.",
    href: "/collections?category=wood-look",
    cta: "Wood look",
  },
  {
    name: "Athangudi pattern",
    image: "texAthangudi",
    story: "Handmade patterned floors from Chettinad. Lay a patterned tile as a rug, a border or a whole sit-out.",
    href: "/collections/chettinad-pattern",
    cta: "Chettinad Pattern",
  },
  {
    name: "Natural stone",
    image: "heritagePillars",
    story: "Granite plinths and stone steps. Stone look tiles suit porches, steps and bathrooms.",
    href: "/collections?category=stone-look",
    cta: "Stone look",
  },
];

/** Kerala Design Journal: short, general notes. No claims about PAM stock or services. */
export const journal: { title: string; body: string; href: string; cta: string }[] = [
  {
    title: "Choosing a floor for the monsoon",
    body: "Outside the walls, pick matte or structured finishes and ask about slip resistance. Keep glossy tiles for dry rooms.",
    href: "/collections?space=outdoor",
    cta: "Outdoor surfaces",
  },
  {
    title: "Planning a nadumuttam",
    body: "Give the courtyard a slight fall and a drain, and choose a floor that is happy wet. A border tile frames the open space.",
    href: "/kerala#courtyard",
    cta: "The Courtyard",
  },
  {
    title: "Red floors, the modern way",
    body: "Warm red and terracotta tiles echo the oxide floor of older homes. See them in daylight before you decide.",
    href: "/collections/terracotta-rossa",
    cta: "See the sample",
  },
  {
    title: "Pattern as a rug",
    body: "A patterned panel in a plain floor marks the living area or the pooja corner without covering the whole room.",
    href: "/collections/chettinad-pattern",
    cta: "Chettinad Pattern",
  },
  {
    title: "Elevations that weather well",
    body: "Stone and laterite look cladding on the face of the house, with a deep drip edge above it, keeps its look through the rains.",
    href: "/collections/laterite-cladding",
    cta: "Laterite Cladding",
  },
  {
    title: "How many tiles do you need?",
    body: "Measure each room, add an allowance for cuts, and bring the numbers to the showroom. The calculator gives a first estimate.",
    href: "/tile-calculator",
    cta: "Tile calculator",
  },
];
