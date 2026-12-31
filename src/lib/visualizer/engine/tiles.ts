/**
 * Tile faces the visualiser can lay. A texture must be a straight on scan or
 * photo of ONE tile face, cropped to its edges, with its real size, so the
 * engine can repeat it at true scale. Room photos or close ups of a laid
 * floor are not acceptable: they would misrepresent the product.
 *
 * Catalogue products gain a `visualiser` entry when the showroom supplies
 * such a scan. Until then only the labelled sample below is available.
 */
export type VisualiserTile = {
  id: string;
  name: string;
  /** Shown beside the name so a sample is never mistaken for stock */
  note: string;
  texture: string;
  widthMm: number;
  heightMm: number;
  finish: "matte" | "satin" | "polished";
  /** Product page, when this is a catalogue product */
  href?: string;
};

export const visualiserTiles: VisualiserTile[] = [
  {
    id: "sample-marble-600",
    name: "Sample marble, 600 × 600 mm",
    note: "Test tile from the visualiser engine. Not a PAM Tiles Park product.",
    texture: "/visualiser/sample-marble-600.webp",
    widthMm: 600,
    heightMm: 600,
    finish: "polished",
  },
];

export const glossFor = (finish: VisualiserTile["finish"]) =>
  ({ matte: 0.08, satin: 0.25, polished: 0.55 })[finish];
