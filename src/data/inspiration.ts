import type { SpaceId } from "@/types/product";

export type InspirationItem = {
  id: string;
  title: string;
  space: SpaceId;
  image: string;
  note: string;
  /** Demo products with a similar look. Illustrative pairing only. */
  relatedProducts: string[];
  /** Layout hint for the masonry grid */
  shape: "tall" | "wide" | "square";
};

/**
 * Inspiration images are illustrative Unsplash photographs, not projects
 * completed by the showroom. Replace with real customer projects (with their
 * permission) when available.
 */
export const inspiration: InspirationItem[] = [
  {
    id: "i01",
    title: "Minimal living",
    space: "living",
    image: "heroLiving",
    note: "Pale oak underfoot, a stone mosaic fireplace and doors that open the floor to the garden.",
    relatedProducts: ["mosaico-spina", "nuvola-grey"],
    shape: "wide",
  },
  {
    id: "i02",
    title: "Contemporary bathroom",
    space: "bathrooms",
    image: "bathDark",
    note: "Charcoal large formats on walls and floor make a long room feel enclosed and calm.",
    relatedProducts: ["ardesia-notte", "basalto-nero"],
    shape: "tall",
  },
  {
    id: "i03",
    title: "Warm minimalist bedroom",
    space: "bedrooms",
    image: "bedroomCalm",
    note: "Soft greys and pale floors that let the garden do the talking.",
    relatedProducts: ["nuvola-grey", "frassino-chevron"],
    shape: "square",
  },
  {
    id: "i04",
    title: "Marble kitchen",
    space: "kitchens",
    image: "kitchenMarble",
    note: "A veined island as the centrepiece, with quieter surfaces around it.",
    relatedProducts: ["calacatta-oro", "arabescato-warm"],
    shape: "wide",
  },
  {
    id: "i05",
    title: "Modern exterior",
    space: "outdoor",
    image: "exteriorTall",
    note: "Dark cladding and warm light. Textured surfaces carry the look out to the driveway.",
    relatedProducts: ["granito-antracite", "cedro-wall"],
    shape: "tall",
  },
  {
    id: "i06",
    title: "Hospitality lounge",
    space: "commercial",
    image: "commercialLounge",
    note: "Stone floors and timber slats for a lounge that has to look good all day.",
    relatedProducts: ["cemento-taupe", "statuario-bianco"],
    shape: "wide",
  },
  {
    id: "i07",
    title: "Grey stone retreat",
    space: "bathrooms",
    image: "bathGrey",
    note: "Graphite stone look tiles wrapped from floor to ceiling around a freestanding bath.",
    relatedProducts: ["pietra-grafite"],
    shape: "square",
  },
  {
    id: "i08",
    title: "Herringbone entrance",
    space: "living",
    image: "hallHerringbone",
    note: "Honey oak herringbone sets a warm first impression at the front door.",
    relatedProducts: ["rovere-spina"],
    shape: "tall",
  },
  {
    id: "i09",
    title: "Pool villa",
    space: "outdoor",
    image: "exteriorPool",
    note: "Pale stone surrounds stay cool underfoot beside the water.",
    relatedProducts: ["teak-deck", "granito-antracite"],
    shape: "wide",
  },
  {
    id: "i10",
    title: "Open studio",
    space: "commercial",
    image: "commercialStudio",
    note: "A continuous concrete look floor keeps a busy workplace visually calm.",
    relatedProducts: ["cemento-taupe"],
    shape: "square",
  },
  {
    id: "i11",
    title: "Warm living",
    space: "living",
    image: "livingWarm",
    note: "Deep timber tones and low furniture under a band of clerestory light.",
    relatedProducts: ["rovere-spina", "cedro-wall"],
    shape: "wide",
  },
  {
    id: "i12",
    title: "Chevron kitchen",
    space: "kitchens",
    image: "kitchenChevron",
    note: "A pale chevron floor lifts dark walnut and charcoal cabinetry.",
    relatedProducts: ["frassino-chevron"],
    shape: "tall",
  },
];
