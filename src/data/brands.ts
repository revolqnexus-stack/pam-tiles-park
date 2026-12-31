/**
 * Brands associated with PAM Tiles Park in public dealer listings.
 *
 * `relationship` describes what we actually know:
 *  - "listed": appears in public dealer listings only (not confirmed)
 *  - "confirmed-stockist": PAM confirmed the branches stock this brand
 *  - "authorised-dealer": authorisation confirmed with documentation
 *
 * Never upgrade a relationship without confirmation from PAM. Logos may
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
  // Third-party dealer-directory listings from public research. None is confirmed by PAM or the brand.
  { id: "kajaria", name: "Kajaria", relationship: "listed", note: "Floor and wall tiles. Listed for the Adimali branch.", logo: null, show: true },
  { id: "rak-ceramics", name: "RAK Ceramics", relationship: "listed", note: "Tiles and sanitaryware. Listed for Kothamangalam.", logo: null, show: true },
  { id: "somany", name: "Somany", relationship: "listed", note: "Floor and wall tiles. Listed for Thankalam, Kothamangalam.", logo: null, show: true },
  { id: "johnson", name: "Johnson", relationship: "listed", note: "Tiles and bathroom products. Listed for Kothamangalam.", logo: null, show: true },
  { id: "essco", name: "Essco", relationship: "listed", note: "Bath fittings. Listed for Kothamangalam.", logo: null, show: true },
  // A Franke Faber Studio inauguration at PAM Elegante appears in a third-party
  // LinkedIn post, but the host business is unclear. Hidden until PAM confirms it.
  { id: "franke-faber", name: "Franke Faber", relationship: "listed", note: "Kitchen sinks, hobs and chimneys.", logo: null, show: false },
];

/** Visible brand names in display order, for copy such as the showroom FAQ */
export function listedBrandNames(): string[] {
  return brands.filter((b) => b.show).map((b) => b.name);
}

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
