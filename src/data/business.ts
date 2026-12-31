/**
 * Business information for PAM Tiles Park and PAM Elegante.
 *
 * Every value comes from the public-source research dossier (cut-off
 * 31 December 2026), not from the business itself. Nothing here is confirmed
 * by PAM yet, so every `verified` flag is false. Set a flag to true only
 * after PAM confirms the value; the UI shows "pending confirmation" notes and
 * the admin checklist tracks what is still open.
 *
 * Main sources (see the dossier source register):
 *  - GST directory and LEI record: legal name, GSTIN, registered address
 *  - PAM Tiles Park YouTube channel (27 Aug 2022): branch list, 80866 00657
 *  - Promotional videos (2023): 96059 86605
 *  - WebIndia123 (older listing): landline 0485 282 8833
 *  - OpenStreetMap node 8883538208: Kothamangalam coordinates
 *
 * The relationship between PAM Tiles Park and PAM Elegante (Pala) is
 * commercial on the evidence found (shared branch list, a PAM Tiles Park job
 * ad for PAM Elegante). Common ownership or a shared GST registration is not
 * established, so copy never says they are one legal entity.
 */

/** Primary showroom used for the map, directions and structured data. */
const PRIMARY_LAT = 10.0687063;
const PRIMARY_LNG = 76.6155356;

export const business = {
  name: "PAM Tiles Park",
  /** Name on the GST record. Partnership firm per GST and LEI records. */
  legalName: "PAM TILES PARK",
  legalForm: "Partnership (per GST record)",
  gstin: "32AARFP0644G1ZB",
  /** Showroom brand used at the Pala branch */
  sisterBrand: "PAM Elegante",
  /** No owner or manager is publicly confirmed. Leave null until PAM names one. */
  contactPerson: null as string | null,
  /** No public email found. Add one when PAM provides it. */
  email: null as string | null,
  shortName: "PAM",
  /**
   * The mark in public/logo (mark-64/128/256.png, mark-mono-412.webp) is a
   * neutral placeholder drawn from public/logo/pam-mark.svg. Replace those
   * files with PAM's logo and set this to false.
   */
  logoIsPlaceholder: true,
  /** Header and footer lockup: serif name, tracked label beneath */
  wordmark: { primary: "PAM", secondary: "TILES PARK" },
  descriptor: "Tiles Park · Kerala",
  region: "Kerala",
  tagline: "Surfaces that shape the way you live.",
  statement:
    "A tiles, sanitaryware and bath fittings retailer in central Kerala, with showrooms in Kothamangalam, Cheruvattoor, Adimali, Mala and Pala.",

  /** Registered address on the GST record (Kothamangalam) */
  address: {
    line1: "Bypass Road, Thankalam",
    city: "Kothamangalam",
    district: "Ernakulam",
    state: "Kerala",
    postalCode: "686691",
    country: "India",
    verified: false,
  },

  phone: {
    display: "+91 80866 00657",
    tel: "+918086600657",
    /** International format without "+" for wa.me links. Not confirmed to be on WhatsApp. */
    whatsapp: "918086600657",
    /** From the 2022 PAM Tiles Park channel description; not confirmed by PAM */
    verified: false,
  },

  /** Older city directory listing for Kothamangalam. Set to null if it no longer works. */
  landline: {
    display: "0485 282 8833",
    tel: "+914852828833",
  } as { display: string; tel: string } | null,

  /** Most repeated contact in the 2023 promotional videos. Not mapped to a branch. */
  phoneAlt: {
    display: "+91 96059 86605",
    tel: "+919605986605",
  } as { display: string; tel: string } | null,

  hours: {
    /** No opening hours were found in public sources */
    verified: false,
    note: "Opening hours are not confirmed yet. Please call before you visit.",
    schedule: [] as { days: string; open: string; close: string }[],
  },

  location: {
    lat: PRIMARY_LAT,
    lng: PRIMARY_LNG,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${PRIMARY_LAT}%2C${PRIMARY_LNG}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${PRIMARY_LAT}%2C${PRIMARY_LNG}`,
    embedUrl: `https://www.google.com/maps?q=${PRIMARY_LAT},${PRIMARY_LNG}&z=16&output=embed`,
  },

  /**
   * Facebook, Instagram and YouTube accounts are referenced in video
   * descriptions but the official URLs were not verified. Add them here once
   * PAM confirms them; null hides the link.
   */
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
    youtube: null as string | null,
  },

  /** Showroom photographs supplied by PAM. Empty until provided. */
  showroomPhotos: [] as string[],

  /**
   * Optional homepage portrait section (components/home/meet-gautam.tsx).
   * Hidden while null. Fill in only with a person PAM names and a photo they supply.
   */
  featuredPerson: null as {
    name: string;
    firstName: string;
    photo: string;
    photoAlt: string;
    place: string;
  } | null,
} as const;

export type Business = typeof business;

/**
 * Branches named on the PAM Tiles Park YouTube channel in August 2022.
 * Addresses come from map and directory listings. Branch status in 2026 is
 * not confirmed: set `show: false` for a branch that has closed or moved,
 * and `verified: true` once PAM confirms the details.
 */
export type Branch = {
  id: string;
  /** Trading name used at this location */
  name: string;
  place: string;
  district: string;
  address: string;
  /** Public listing number for this branch, if one is known */
  phone: { display: string; tel: string } | null;
  /** What is known about the branch, in plain words */
  note: string;
  mapsUrl: string;
  verified: boolean;
  show: boolean;
};

const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const branches: Branch[] = [
  {
    id: "kothamangalam",
    name: "PAM Tiles Park",
    place: "Kothamangalam",
    district: "Ernakulam",
    address: "XXXI/343, 344, 343A, Bypass Road, Thankalam, Kothamangalam, Ernakulam 686691",
    phone: { display: "0485 282 8833", tel: "+914852828833" },
    note: "Registered address on the GST record.",
    mapsUrl: business.location.mapsUrl,
    verified: false,
    show: true,
  },
  {
    id: "cheruvattoor",
    name: "PAM Tiles Park",
    place: "Cheruvattoor",
    district: "Ernakulam",
    address: "Payipra–Cheruvattoor Road, Cheruvattoor, Eramalloor, Kothamangalam, Ernakulam 686691",
    phone: null,
    note: "Tiles and bathroom showroom near Kothamangalam.",
    mapsUrl: mapsSearch("PAM Tiles Park Cheruvattoor Kothamangalam"),
    verified: false,
    show: true,
  },
  {
    id: "adimali",
    name: "PAM Tiles Park",
    place: "Adimali",
    district: "Idukki",
    address: "Campco Junction, Adimali, Idukki",
    phone: null,
    note: "Tiles showroom at Campco Junction.",
    mapsUrl: mapsSearch("PAM Tiles Park Campco Junction Adimali"),
    verified: false,
    show: true,
  },
  {
    id: "mala",
    name: "PAM Tiles Park",
    place: "Mala",
    district: "Thrissur",
    address: "Kuruvilassery, Valiyaparambu, Annamanada–Mala Pallipuram Road, Mala, Thrissur 680732",
    phone: null,
    note: "Listed as Pam Tiles and Sanitary near Mala.",
    mapsUrl: mapsSearch("PAM Tiles Park Valiyaparambu Mala Thrissur"),
    verified: false,
    show: true,
  },
  {
    id: "pala",
    name: "PAM Elegante",
    place: "Pala",
    district: "Kottayam",
    address: "Pala–Ramapuram Road, Pala, Kottayam 686575",
    phone: { display: "+91 85890 01595", tel: "+918589001595" },
    note: "PAM Elegante showroom: tiles, bathroom ware and fittings.",
    mapsUrl: mapsSearch("PAM ELEGANTE Pala Ramapuram Road Kottayam"),
    verified: false,
    show: true,
  },
];

export const visibleBranches = branches.filter((b) => b.show);

/** "Kothamangalam, Cheruvattoor, Adimali, Mala and Pala" */
export function branchPlaces(): string {
  const p = visibleBranches.map((b) => b.place);
  return p.length > 1 ? `${p.slice(0, -1).join(", ")} and ${p.at(-1)}` : (p[0] ?? "");
}
