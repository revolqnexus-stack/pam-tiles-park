export type SpaceId =
  | "living"
  | "kitchens"
  | "bathrooms"
  | "bedrooms"
  | "outdoor"
  | "commercial";

export type FinishId = "glossy" | "matte" | "satin" | "structured";

export type CollectionId =
  | "marble-look"
  | "stone-look"
  | "wood-look"
  | "concrete"
  | "glossy"
  | "matte"
  | "large-format"
  | "bathroom-wall"
  | "outdoor";

/** A reference to an image in the central image registry (src/data/images.ts). */
export type ImageKey = string;

export type ProductSize = {
  /** Length in millimetres */
  lengthMm: number;
  /** Width in millimetres */
  widthMm: number;
};

export type TechnicalSpec = { label: string; value: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Primary collection, used for the category label */
  category: CollectionId;
  /** Every collection the product appears in, including the primary one */
  collections: CollectionId[];
  /** What the surface looks like, e.g. "Grey veined marble" */
  appearance: string;
  finish: FinishId;
  size: ProductSize | null;
  /** Brand id from src/data/brands.ts. null until the showroom confirms it. */
  brandId: string | null;
  /** Showroom or manufacturer reference code. null until available. */
  referenceCode: string | null;
  spaces: SpaceId[];
  usage: string;
  description: string;
  /** Only verified specifications belong here. Leave empty otherwise. */
  specifications: TechnicalSpec[];
  /** Texture or close up image */
  image: ImageKey;
  /** Image showing a similar surface in a room */
  roomImage: ImageKey;
  featured: boolean;
  /** Shown under Trending products on the homepage */
  trending?: boolean;
  /**
   * true for illustrative sample content created before the real catalogue
   * was collected. Demo products must never be presented as verified stock.
   */
  isDemo: boolean;
};
