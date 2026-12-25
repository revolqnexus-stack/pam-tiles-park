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
    image: "livingWarm",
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
    image: "bedroomCalm",
  },
  {
    id: "outdoor",
    name: "Outdoor and elevation",
    description: "Grip, weather and character for terraces, parking and front elevations.",
    image: "exteriorEvening",
  },
  {
    id: "commercial",
    name: "Commercial spaces",
    description: "Hard wearing surfaces for showrooms, offices, clinics and hospitality.",
    image: "commercialLounge",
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
