import type { Product } from "@/types/product";

export type ColourId = "white" | "grey" | "beige" | "wood" | "dark";

export type Colour = {
  id: ColourId;
  name: string;
  note: string;
  /** Texture from the image registry that shows the colour */
  image: string;
  /** Matched against the product's name and appearance */
  match: RegExp;
};

/** Colour families read from each tile's own description, so new stock sorts itself */
export const colours: Colour[] = [
  { id: "white", name: "Whites", note: "Statuario, plaster and bright stone", image: "texStatuario", match: /\b(white|ivory|bianco|plaster|gesso)\b/i },
  { id: "grey", name: "Greys", note: "Cloudy marble and cement", image: "texMarbleGrey", match: /\b(grey|gray|cement|silver)\b/i },
  { id: "beige", name: "Beige and sand", note: "Warm stone and taupe", image: "texSandStone", match: /\b(beige|sand|cream|taupe)\b/i },
  { id: "wood", name: "Wood tones", note: "Oak, teak, ash and cedar", image: "texOakHerringbone", match: /\b(oak|teak|ash|cedar|walnut|wood)\b/i },
  { id: "dark", name: "Charcoal and black", note: "Slate, basalt and anthracite", image: "texGraphiteStone", match: /\b(black|charcoal|graphite|anthracite|basalt|slate)\b/i },
];

export function hasColour(p: Pick<Product, "name" | "appearance">, id: ColourId): boolean {
  const c = colours.find((x) => x.id === id);
  return !!c && c.match.test(`${p.name} ${p.appearance}`);
}
