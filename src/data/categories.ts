import type { CollectionId, FinishId, SpaceId } from "@/types/product";

export type Collection = {
  id: CollectionId;
  name: string;
  /** Short line used in indexes and filters */
  summary: string;
};

export const collections: Collection[] = [
  { id: "marble-look", name: "Marble look", summary: "Veined whites, soft greys and warm golds" },
  { id: "stone-look", name: "Stone look", summary: "Quiet, honest textures drawn from quarried stone" },
  { id: "wood-look", name: "Wood look", summary: "The warmth of timber with the ease of porcelain" },
  { id: "concrete", name: "Concrete finishes", summary: "Seamless, architectural and calm" },
  { id: "glossy", name: "Glossy surfaces", summary: "Polished faces that carry light across a room" },
  { id: "matte", name: "Matte finishes", summary: "Soft to the eye, easy underfoot" },
  { id: "large-format", name: "Large format", summary: "Fewer joints, bigger gestures" },
  { id: "bathroom-wall", name: "Bathroom walls", summary: "Wall tiles for wet and quiet rooms" },
  { id: "outdoor", name: "Outdoor", summary: "Textured surfaces for terraces, paths and elevations" },
];

export const finishes: { id: FinishId; name: string }[] = [
  { id: "glossy", name: "Glossy" },
  { id: "matte", name: "Matte" },
  { id: "satin", name: "Satin" },
  { id: "structured", name: "Structured" },
];

export type Space = {
  id: SpaceId;
  name: string;
  description: string;
  image: string;
};

export const spaces: Space[] = [
  {
    id: "living",
    name: "Living spaces",
    description: "Floors that hold a room together, from morning light to late evenings with family.",
    image: "livingLuxeMarble",
  },
  {
    id: "kitchens",
    name: "Kitchens",
    description: "Surfaces that stay beautiful through daily cooking, spills and conversation.",
    image: "kitchenOak",
  },
  {
    id: "bathrooms",
    name: "Bathrooms",
    description: "Calm, water ready walls and floors with a sense of retreat.",
    image: "bathGrey",
  },
  {
    id: "bedrooms",
    name: "Bedrooms",
    description: "Soft tones and gentle textures for the quietest room in the house.",
    image: "bedroomMarble",
  },
  {
    id: "outdoor",
    name: "Outdoor and elevation",
    description: "Grip for the monsoon and character for sit-outs, car porches, courtyards and front elevations.",
    image: "villaStonePillars",
  },
  {
    id: "commercial",
    name: "Commercial spaces",
    description: "Hard wearing surfaces for showrooms, offices, clinics and hospitality.",
    image: "commercialLounge",
  },
];

/**
 * Local needs shown under "Explore by space". These are common asks for
 * homes in Kerala. None is confirmed as stocked yet: keep
 * `verified: false` until PAM confirms the range, then link the card to
 * a filtered collection instead of a WhatsApp question.
 */
export type LocalNeed = {
  id: string;
  name: string;
  description: string;
  /** Photograph from the image registry that shows this space */
  image: string;
  /** Question sent on WhatsApp while the range is unconfirmed */
  ask: string;
  verified: boolean;
};

export const localNeeds: LocalNeed[] = [
  {
    id: "sit-out",
    name: "Sit-out and verandah",
    description: "Matte, grippy floors for the front sit-out, where the monsoon blows in and the family gathers in the evening.",
    image: "villaPoolNight",
    ask: "Do you have anti-skid tiles for a sit-out or verandah? Please share the options.",
    verified: false,
  },
  {
    id: "nadumuttam",
    name: "Nadumuttam courtyard",
    description: "Open-to-sky courtyard floors that handle rain, sun and bare feet, with a border that frames the space.",
    image: "courtyardNadumuttam",
    ask: "Do you have tiles for a nadumuttam or open courtyard? Please share the options.",
    verified: false,
  },
  {
    id: "elevation",
    name: "Front elevation",
    description: "Stone, laterite and wood look cladding for the face of the house, with pieces that weather the rain.",
    image: "villaElevationStone",
    ask: "Do you have elevation or cladding tiles for the front of the house? Please share the options.",
    verified: false,
  },
  {
    id: "car-porch",
    name: "Car porch",
    description: "Thick, textured tiles that take the weight of a car and stay safe when the porch is wet.",
    image: "localParking",
    ask: "Do you have car porch tiles? Please share the options.",
    verified: false,
  },
  {
    id: "staircase",
    name: "Staircase",
    description: "Matching step and riser pieces, ideally with a grip edge on every tread.",
    image: "localStaircase",
    ask: "Do you have staircase tiles with step and riser pieces? Please share the options.",
    verified: false,
  },
  {
    id: "terrace-cooling",
    name: "Terrace cooling",
    description: "Heat reflective white tiles for flat roofs, to keep the rooms below cooler through the summer.",
    image: "localTerrace",
    ask: "Do you have heat reflective terrace cooling tiles? Please share the options.",
    verified: false,
  },
];

export function collectionName(id: CollectionId): string {
  return collections.find((c) => c.id === id)?.name ?? id;
}

export function finishName(id: FinishId): string {
  return finishes.find((f) => f.id === id)?.name ?? id;
}

export function spaceName(id: SpaceId): string {
  return spaces.find((s) => s.id === id)?.name ?? id;
}
