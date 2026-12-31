/**
 * Central image registry.
 *
 * All photographs are from Unsplash and used under the Unsplash License
 * (free for commercial use, no permission needed). They are ILLUSTRATIVE:
 * none of them show a PAM Tiles Park or PAM Elegante showroom or their actual products.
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
  localPooja: {
    id: "1678595004926-76a2a7fcd7ec",
    width: 3600,
    height: 5400,
    crop: [0, 0.4, 1, 0.56],
    alt: "Small shrine with a carved arch, brass idols and a white marble base",
  },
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
} satisfies Record<string, ImageEntry>;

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
  const entry = (registry as Record<string, ImageEntry>)[name];
  if (!entry) {
    throw new Error(`Unknown image "${name}". Add it to src/data/images.ts.`);
  }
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
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", "72");
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
