import { pickVariant } from "@/lib/storage/variants";

/**
 * Central image registry.
 *
 * Most photographs are from Unsplash and used under the Unsplash License
 * (free for commercial use, no permission needed). Kerala heritage photos
 * are from Wikimedia Commons under Creative Commons licences, self hosted in
 * public/kerala and credited on /credits (see src/data/credits.ts). All are
 * ILLUSTRATIVE: none of them show a PAM Tiles Park or PAM Elegante showroom,
 * a PAM project or PAM products.
 * Replace with the showroom's own photography as it becomes available.
 *
 * `crop` is a fractional rectangle (x, y, width, height) applied by the
 * Unsplash CDN, used to cut material close ups out of larger room photos.
 */
type Crop = [x: number, y: number, w: number, h: number];

type ImageEntry = {
  id: string;
  /** Original pixel size, needed to turn fractional crops into pixels */
  width: number;
  height: number;
  alt: string;
  crop?: Crop;
};

/**
 * Self hosted photo. `src` is the largest variant ("-1600.webp"); the image
 * loader picks the -480 or -960 sibling for smaller screens.
 */
type LocalEntry = { src: string; width: number; height: number; alt: string };

const local = (key: string, width: number, height: number, alt: string): LocalEntry => ({
  src: `/kerala/${key}-1600.webp`,
  width,
  height,
  alt,
});

const registry = {
  // Rooms
  heroLiving: {
    id: "1600585154084-4e5fe7c39198",
    width: 4500,
    height: 3000,
    alt: "Open plan living room with pale oak floors, a grey herringbone stone fireplace wall and doors opening onto a garden terrace",
  },
  livingWarm: {
    id: "1618221195710-dd6b41faaea6",
    width: 6144,
    height: 3240,
    alt: "Warm minimalist living room with a dark timber floor, low sofas and clerestory windows",
  },
  livingOak: {
    id: "1600607687939-ce8a6c25118c",
    width: 4500,
    height: 3060,
    alt: "Contemporary living room with a timber feature wall, grey sofa and open kitchen beyond",
  },
  livingTerrace: {
    id: "1600566753151-384129cf4e3e",
    width: 6720,
    height: 4480,
    alt: "Living room opening through full height glass doors onto a pool terrace",
  },
  livingGarden: {
    id: "1604014237800-1c9102c219da",
    width: 4500,
    height: 3000,
    alt: "Indoor outdoor living space with a stone fireplace, timber wall and a timber deck dining area",
  },
  kitchenOak: {
    id: "1600585152220-90363fe7e115",
    width: 4500,
    height: 3000,
    alt: "Bright kitchen with a white island, oak stools and pendant lights",
  },
  kitchenMarble: {
    id: "1588854337236-6889d631faa8",
    width: 6960,
    height: 4640,
    alt: "Kitchen with a white marble look island with grey and gold veining",
  },
  kitchenClassic: {
    id: "1556912173-3bb406ef7e77",
    width: 5616,
    height: 3744,
    alt: "White kitchen with a veined stone island and patterned wall tiles",
  },
  bathMarble: {
    id: "1600607688066-890987f18a86",
    width: 4500,
    height: 3000,
    alt: "Bathroom with white marble look wall slabs, a timber vanity and dark large format floor tiles",
  },
  bathGrey: {
    id: "1604709177225-055f99402ea3",
    width: 4500,
    height: 3000,
    alt: "Bathroom finished in grey veined stone look tiles with a freestanding bath and round mirrors",
  },
  bathDark: {
    id: "1600566752355-35792bedcfea",
    width: 4480,
    height: 6720,
    alt: "Long bathroom with charcoal large format tiles, a freestanding bath and a high window",
  },
  bathVanity: {
    id: "1630699144771-f3062d6807f3",
    width: 6720,
    height: 4480,
    alt: "Bright bathroom with a stone topped vanity, an undermount basin with a chrome mixer, a close coupled WC and a mirror cabinet",
  },
  bathBasinGrey: {
    id: "1628602813576-3783a0394e8b",
    width: 3888,
    height: 5184,
    alt: "Round white basin with a chrome mixer on a timber shelf, against large grey stone look wall tiles with a round black mirror",
  },
  bathStone: {
    id: "1507652313519-d4e9174996dd",
    width: 6547,
    height: 4365,
    alt: "Freestanding bath against a textured sand coloured stone wall",
  },
  bedroomCalm: {
    id: "1600607687644-c7171b42498f",
    width: 4500,
    height: 3000,
    alt: "Calm bedroom with pale floors, soft grey bedding and garden views",
  },
  bedroomWarm: {
    id: "1615874959474-d609969a20ed",
    width: 4096,
    height: 4096,
    alt: "Warm bedroom with a timber floor, layered textiles and plants",
  },
  hallHerringbone: {
    id: "1618219908412-a29a1bb7b86e",
    width: 3240,
    height: 5760,
    alt: "Entrance hall with an oak herringbone floor and a timber slatted ceiling",
  },
  kitchenChevron: {
    id: "1622372738946-62e02505feb3",
    width: 2653,
    height: 2897,
    alt: "Dark kitchen with a pale chevron floor and walnut cabinetry",
  },
  exteriorEvening: {
    id: "1600585154340-be6161a56a0c",
    width: 4500,
    height: 3000,
    alt: "Contemporary house at dusk with dark cladding, warm interior light and a lawn",
  },
  exteriorTall: {
    id: "1600585154526-990dced4db0d",
    width: 3000,
    height: 4500,
    alt: "Dark clad two storey house lit from within at dusk",
  },
  exteriorPool: {
    id: "1613490493576-7fde63acd811",
    width: 5969,
    height: 3979,
    alt: "White modern villa with a timber soffit and a long swimming pool",
  },
  commercialLounge: {
    id: "1621293954908-907159247fc8",
    width: 6000,
    height: 4000,
    alt: "Hotel lounge with stone floors, timber slat walls and soft seating",
  },
  commercialCorridor: {
    id: "1497366216548-37526070297c",
    width: 2301,
    height: 1536,
    alt: "Office corridor with a seamless taupe floor, glass partitions and a dark kitchen wall",
  },
  commercialStudio: {
    id: "1497366811353-6870744d04b2",
    width: 2301,
    height: 1536,
    alt: "Open office with polished concrete floors and full height glazing",
  },

  // Local needs (Explore by space)
  localStaircase: {
    id: "1771904488645-fa6ebf7a2d06",
    width: 4637,
    height: 7728,
    crop: [0, 0.3, 1, 0.6],
    alt: "Floating stone staircase with a glass balustrade against a pale wall",
  },
  localParking: {
    id: "1745405337658-8b4171bc12d7",
    width: 1958,
    height: 3480,
    crop: [0, 0.5, 1, 0.36],
    alt: "Small car parked on dark paving blocks in front of a modern stone and timber house",
  },
  localTerrace: {
    id: "1516448435527-e1fd6718fdf0",
    width: 2747,
    height: 1839,
    alt: "Whitewashed flat roof terrace and parapet under a clear blue sky",
  },

  // Tile first photography for the hero arc (Tile Merchant Ireland, Unsplash)
  arcMarbleFloor: {
    id: "1706629503571-c165023a7792",
    width: 4098,
    height: 6144,
    alt: "Polished white marble look floor tiles with gold and grey veining",
  },
  arcWoodFloor: {
    id: "1633330977020-2bdfb8530cc2",
    width: 5760,
    height: 3840,
    alt: "Living room with a warm oak look plank floor",
  },
  arcChevronBath: {
    id: "1782805180032-8d11f057a8dd",
    width: 5113,
    height: 7666,
    alt: "Shower with blue chevron wall tiles and a geometric patterned floor",
  },
  arcTubSuite: {
    id: "1782805180055-36a73619c874",
    width: 5464,
    height: 8192,
    alt: "Freestanding white bath on a marble look plinth with a stone feature wall",
  },
  arcPaving: {
    id: "1616513286369-1fce416aa804",
    width: 4640,
    height: 3472,
    alt: "Pale porcelain outdoor paving laid in a curving path through a lawn",
  },
  arcDarkSlab: {
    id: "1782805153147-ae88914fb45d",
    width: 4904,
    height: 7945,
    alt: "Bathroom lined in large format dark marble look slabs",
  },
  arcKitchen: {
    id: "1701421047855-d7bafd8d6f69",
    width: 6144,
    height: 6144,
    alt: "Kitchen with a dark island and pale wall and floor tiles",
  },
  arcStoneCladding: {
    id: "1616512499079-556c853565e7",
    width: 3000,
    height: 2250,
    alt: "Split face stone cladding on a fireplace wall",
  },
  arcMarbleWall: {
    id: "1782805134528-9b4e58e20069",
    width: 5464,
    height: 8192,
    alt: "White marble look wall slabs framed by navy herringbone tiles",
  },
  arcSalon: {
    id: "1706629503577-0f7da8b30aca",
    width: 4098,
    height: 6144,
    alt: "Salon floor laid in large white marble look tiles",
  },
  arcPatternFloor: {
    id: "1719321063859-c0da8f605031",
    width: 4098,
    height: 6144,
    alt: "Black and white patterned encaustic look floor tiles",
  },
  arcFaucet: {
    id: "1644916925497-109cbd92087d",
    width: 3619,
    height: 5428,
    alt: "Brushed gold basin mixer over a round white basin",
  },

  // Material close ups (cropped from the photographs above)
  texMarbleGrey: {
    id: "1566305977571-5666677c6e98",
    width: 3265,
    height: 5500,
    crop: [0.1, 0.2, 0.8, 0.5],
    alt: "Close up of soft grey marble with cloudy veining",
  },
  texStatuario: {
    id: "1600607688066-890987f18a86",
    width: 4500,
    height: 3000,
    crop: [0.63, 0.05, 0.09, 0.4],
    alt: "Close up of white marble look slab with grey veins",
  },
  texCalacatta: {
    id: "1588854337236-6889d631faa8",
    width: 6960,
    height: 4640,
    crop: [0.66, 0.64, 0.34, 0.36],
    alt: "Close up of white marble look surface with grey and gold veining",
  },
  texArabescato: {
    id: "1556912173-3bb406ef7e77",
    width: 5616,
    height: 3744,
    crop: [0.03, 0.74, 0.2, 0.24],
    alt: "Close up of warm white stone with soft taupe veins",
  },
  texGraphiteStone: {
    id: "1604709177225-055f99402ea3",
    width: 4500,
    height: 3000,
    crop: [0.8, 0.12, 0.13, 0.42],
    alt: "Close up of graphite grey stone look tiles with fine white veins",
  },
  texBasalt: {
    id: "1600607688066-890987f18a86",
    width: 4500,
    height: 3000,
    crop: [0.4, 0.8, 0.3, 0.2],
    alt: "Close up of dark basalt look floor tiles with fine grout lines",
  },
  texSlate: {
    id: "1600566752355-35792bedcfea",
    width: 4480,
    height: 6720,
    crop: [0.42, 0.84, 0.33, 0.16],
    alt: "Close up of charcoal slate look large format floor tiles",
  },
  texOakHerringbone: {
    id: "1618219908412-a29a1bb7b86e",
    width: 3240,
    height: 5760,
    crop: [0.0, 0.76, 1.0, 0.24],
    alt: "Close up of honey oak herringbone pattern",
  },
  texAshChevron: {
    id: "1622372738946-62e02505feb3",
    width: 2653,
    height: 2897,
    crop: [0.0, 0.84, 0.42, 0.16],
    alt: "Close up of pale ash chevron planks",
  },
  texTeakDeck: {
    id: "1604014237800-1c9102c219da",
    width: 4500,
    height: 3000,
    crop: [0.3, 0.9, 0.25, 0.1],
    alt: "Close up of warm teak toned outdoor planks",
  },
  texCement: {
    id: "1497366216548-37526070297c",
    width: 2301,
    height: 1536,
    crop: [0.0, 0.8, 0.45, 0.2],
    alt: "Close up of seamless taupe cement look surface",
  },
  texAnthracite: {
    id: "1550684376-efcbd6e3f031",
    width: 6000,
    height: 4000,
    crop: [0.2, 0.2, 0.6, 0.6],
    alt: "Close up of textured anthracite granular surface",
  },
  texGesso: {
    id: "1604147706283-d7119b5b822c",
    width: 2959,
    height: 4438,
    crop: [0.1, 0.1, 0.8, 0.8],
    alt: "Close up of soft white textured surface",
  },
  texStoneMosaic: {
    id: "1604014237800-1c9102c219da",
    width: 4500,
    height: 3000,
    crop: [0.0, 0.29, 0.14, 0.21],
    alt: "Close up of grey stone herringbone mosaic",
  },
  texSandStone: {
    id: "1507652313519-d4e9174996dd",
    width: 6547,
    height: 4365,
    crop: [0.52, 0.03, 0.17, 0.35],
    alt: "Close up of sand coloured textured stone wall",
  },
  texBiancoSlab: {
    id: "1600607688066-890987f18a86",
    width: 4500,
    height: 3000,
    crop: [0.005, 0.1, 0.075, 0.5],
    alt: "Close up of a tall white marble look slab",
  },
  texCedarWall: {
    id: "1604014237800-1c9102c219da",
    width: 4500,
    height: 3000,
    crop: [0.19, 0.34, 0.15, 0.15],
    alt: "Close up of warm cedar toned wall planks",
  },

  // New Kerala style homes. Illustrative Unsplash photographs of contemporary
  // tropical houses; not projects by PAM and not necessarily in Kerala.
  villaSlopedStone: {
    id: "1719887805632-de5be825f72b",
    width: 3000,
    height: 3000,
    crop: [0, 0.15, 1, 0.7],
    alt: "Contemporary two storey villa with sloped dark roofs, timber panels, stone cladding and palm trees",
  },
  villaPoolLawn: {
    id: "1730382186479-20d2e2c4b58f",
    width: 4922,
    height: 3260,
    alt: "Modern tropical house with a long sloping roof, timber screens, a lawn and a swimming pool",
  },
  villaColonialFusion: {
    id: "1688653802629-5360086bf632",
    width: 3840,
    height: 2160,
    alt: "Colonial fusion villa with a red tiled roof, white arches and a garden at dusk",
  },
  villaStonePillars: {
    id: "1793891138039-7b19ccff8ff5",
    width: 6000,
    height: 3375,
    alt: "Modern house with tall stone clad pillars and full height glass among tropical trees",
  },
  villaGlowDusk: {
    id: "1748063578185-3d68121b11ff",
    width: 6912,
    height: 5376,
    alt: "White cantilevered villa glowing with warm light through floor to ceiling glass at dusk",
  },
  villaPoolNight: {
    id: "1783490244502-cd5f236e3780",
    width: 3024,
    height: 4032,
    alt: "Beach house in South India with a lit pool and a covered sit-out at night",
  },
  villaMonsoon: {
    id: "1728721529009-bfaab6fcc8e6",
    width: 3840,
    height: 2160,
    alt: "Glass fronted modern home in evening rain, the wet driveway reflecting warm light",
  },
  villaPalms: {
    id: "1745761320791-5ae142edee8c",
    width: 6048,
    height: 4032,
    alt: "Luxurious white modern house with timber panels set among palm trees",
  },
  villaElevationStone: {
    id: "1722421492323-eaf9c401befe",
    width: 2395,
    height: 2768,
    alt: "Three storey Indian home elevation with stone cladding, balconies and warm wall lights at dusk",
  },
  villaTimberRoof: {
    id: "1766603636502-99ac1abcb6c7",
    width: 4975,
    height: 2798,
    alt: "Modern house with a deep timber clad roof over a white stone base and a palm garden",
  },
  villaBoxGate: {
    id: "1790213680570-79cb3f02d4d2",
    width: 4000,
    height: 2828,
    alt: "Box style contemporary home with a concrete facade, timber accents and a black metal gate",
  },
  villaPoolCourt: {
    id: "1613490493576-7fde63acd811",
    width: 5969,
    height: 3979,
    alt: "White contemporary villa with a timber soffit opening onto a pool deck",
  },
  courtyardNadumuttam: {
    id: "1792553532354-fe35685ae490",
    width: 4344,
    height: 3258,
    alt: "Open courtyard with a single tree in gravel, concrete walls and terracotta coloured benches",
  },
  livingLuxeMarble: {
    id: "1745301558339-44eb3217d5da",
    width: 6944,
    height: 3594,
    alt: "Luxurious living room with a book matched marble feature wall, polished marble floor and a carved jali screen",
  },
  livingNeutralMarble: {
    id: "1785402231092-859d0a6c4397",
    width: 5120,
    height: 2880,
    alt: "Spacious contemporary living and dining room on a glossy marble look floor",
  },
  bedroomMarble: {
    id: "1785232273548-4beae5334903",
    width: 2894,
    height: 2101,
    alt: "Minimal bedroom with cove lighting and a pale marble floor",
  },

  // Kerala materials, close up
  texTerracotta: {
    id: "1780573203650-717b43501bf1",
    width: 8069,
    height: 10758,
    crop: [0.1, 0.5, 0.8, 0.4],
    alt: "Close up of terracotta floor tiles in dappled sunlight",
  },
  texLaterite: {
    id: "1706781172573-f236129b3d23",
    width: 5568,
    height: 3712,
    crop: [0.521, 0.3, 0.189, 0.296],
    alt: "Close up of a laterite stone wall in red and ochre blocks",
  },
  texHeritagePattern: {
    id: "1760259476753-fd39cd22700e",
    width: 2823,
    height: 4234,
    crop: [0, 0.55, 1, 0.354],
    alt: "Patterned floor tiles with a terracotta and grey floral motif",
  },

  // Tropical bathrooms
  bathTropicalGarden: {
    id: "1752769041878-f24e37fd6aea",
    width: 3375,
    height: 4219,
    alt: "Open air bathroom with a timber vanity, a stone basin and tropical plants",
  },
  bathTropicalSkylight: {
    id: "1727186434861-23e182dd4722",
    width: 2250,
    height: 3999,
    alt: "Sunlit bathroom under a skylight with hanging plants, a tiled floor and earthy tones",
  },

  // Kerala and Chettinad heritage homes (Wikimedia Commons, see /credits)
  heritageVeranda: local("varanda-nalukettu", 1600, 1066, "Upper veranda of a Kerala nalukettu with turned teak pillars, a carved railing and a sloping timber roof"),
  heritageNadumuttam: local("chazhur-nadumuttam", 1600, 1066, "Sunken nadumuttam courtyard ringed by dark wooden pillars at Chazhur Kovilakam, Thrissur"),
  heritageManaCourtyard: local("varikkasseri-courtyard", 1600, 898, "Inner courtyard of Varikkasseri Mana, Palakkad, with laterite walls and a Mangalore tiled roof"),
  heritageMana: local("varikkasseri-mana", 1600, 1200, "Varikkasseri Mana, a laterite and timber manor house among palms in Palakkad"),
  heritageRoofs: local("kalyana-bhavanam-roofs", 1600, 900, "Layered Mangalore tiled roofs of Kalyana Bhavanam, a nalukettu in Kerala hill country"),
  heritageCourtyardTall: local("kalyana-bhavanam-courtyard", 1600, 2844, "Looking down into the nadumuttam of Kalyana Bhavanam, a red floored open courtyard framed by timber"),
  heritageHouse: local("nalukettu-house", 1600, 1200, "Two storey Kerala nalukettu with gabled tiled roofs and palms"),
  heritageSkylightCourt: local("chettinad-skylight-court", 1600, 2400, "Covered courtyard of the Athangudi palace in Chettinad, with timber galleries and a skylight"),
  heritageAthangudiHall: local("athangudi-hall", 1600, 2400, "Hall of the Athangudi palace, Chettinad, floored in handmade Athangudi tiles"),
  heritageAthangudiEntrance: local("athangudi-entrance", 1600, 2400, "Entrance hall in Chettinad with a carved teak ceiling, wooden doors and patterned tile dado"),
  heritagePillars: local("chettinad-pillars", 1600, 1066, "Chettinad house courtyard with lacquered wooden pillars on a polished floor"),
  heritageCheckerHall: local("chettinad-checker-hall", 1600, 1200, "Pillared gallery with a black and white chequered floor and coloured fanlights, Chettinad"),
  texAthangudi: local("athangudi-floor", 1600, 1096, "Close up of a handmade Athangudi tile floor in terracotta, teal and cream"),
} satisfies Record<string, ImageEntry | LocalEntry>;

export type ImageName = keyof typeof registry;

export type ResolvedImage = {
  src: string;
  alt: string;
  /** Natural aspect ratio of the (cropped) image */
  width: number;
  height: number;
};

/**
 * Resolves a registry key, or passes through a direct URL (used for images
 * uploaded through the admin, e.g. Supabase Storage).
 */
export function getImage(name: string, fallbackAlt = ""): ResolvedImage {
  if (name.startsWith("http") || name.startsWith("/")) {
    return { src: name, alt: fallbackAlt, width: 1600, height: 1200 };
  }
  const found = (registry as Record<string, ImageEntry | LocalEntry>)[name];
  if (!found) {
    throw new Error(`Unknown image "${name}". Add it to src/data/images.ts.`);
  }
  if ("src" in found) {
    return { src: found.src, alt: found.alt, width: found.width, height: found.height };
  }
  const entry = found;
  const base = `https://images.unsplash.com/photo-${entry.id}`;
  if (!entry.crop) {
    return {
      src: base,
      alt: entry.alt,
      width: entry.width,
      height: entry.height,
    };
  }
  const [x, y, w, h] = entry.crop;
  const px = [
    Math.round(x * entry.width),
    Math.round(y * entry.height),
    Math.round(w * entry.width),
    Math.round(h * entry.height),
  ];
  return {
    src: `${base}?rect=${px.join(",")}`,
    alt: entry.alt,
    width: px[2],
    height: px[3],
  };
}

/** Fixed size URL, for places that cannot use next/image (CSS backgrounds, canvas). */
export function imageUrl(name: string, width: number): string {
  const { src } = getImage(name);
  if (src.startsWith("/")) return pickVariant(src, width);
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", "72");
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
