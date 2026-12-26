/**
 * Brands associated with the showroom in public dealer listings.
 *
 * `relationship` describes what we actually know:
 *  - "listed": appears in public dealer listings only (not confirmed)
 *  - "confirmed-stockist": the owner confirmed the showroom stocks this brand
 *  - "authorised-dealer": authorisation confirmed with documentation
 *
 * Never upgrade a relationship without confirmation from the owner. Logos may
 * only be added once permission is granted; until then names render as text.
 */
export type BrandRelationship = "listed" | "confirmed-stockist" | "authorised-dealer";

export type Brand = {
  id: string;
  name: string;
  relationship: BrandRelationship;
  /** One line on what the brand makes. Plain facts only, no claims about stock. */
  note: string;
  /** Path to an approved logo file. null until permission is granted. */
  logo: string | null;
  show: boolean;
};

export const brands: Brand[] = [
  { id: "varmora", name: "Varmora", relationship: "listed", note: "Floor, wall and bathroom tiles, made in Morbi, Gujarat.", logo: "/brands/varmora.svg", show: true },
  { id: "creanza", name: "Creanza", relationship: "listed", note: "Tiles for floors and walls. Ask which designs are in.", logo: null, show: true },
  { id: "orient-bell", name: "Orient Bell", relationship: "listed", note: "Indian maker of floor, wall and outdoor tiles.", logo: null, show: true },
];

/** Public wording for each relationship. Never stronger than what is known. */
export const relationshipLabel: Record<BrandRelationship, string> = {
  listed: "Named in public dealer listings",
  "confirmed-stockist": "Stocked at the showroom",
  "authorised-dealer": "Authorised dealer",
};

/** Toggle the homepage brand section on or off. */
export const showBrandSection = true;

export function brandName(id: string | null): string | null {
  if (!id) return null;
  return brands.find((b) => b.id === id)?.name ?? null;
}
