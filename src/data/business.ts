/**
 * Business information for Sri Sudhakar Tiles Studio.
 *
 * Everything here comes from public listings and has NOT yet been confirmed
 * by the owner. Each field carries a `verified` flag. Set it to true only after
 * the owner confirms the value; the UI shows a "pending confirmation" note for
 * unverified hours.
 */
export const business = {
  name: "Sri Sudhakar Tiles Studio",
  shortName: "Sri Sudhakar",
  descriptor: "Tiles Studio · Proddatur",
  tagline: "Surfaces that shape the way you live.",
  statement:
    "A tiles and surfaces showroom in Proddatur, helping families and builders choose floors and walls they will live with for years.",

  address: {
    line1: "Srinivasa Nagar",
    city: "Proddatur",
    state: "Andhra Pradesh",
    country: "India",
    verified: false,
  },

  phone: {
    display: "+91 95736 37212",
    tel: "+919573637212",
    /** International format without "+" for wa.me links */
    whatsapp: "919573637212",
    /** The listed number has not been confirmed as a WhatsApp number yet */
    verified: false,
  },

  hours: {
    verified: false,
    note: "Hours from the public listing, pending owner confirmation.",
    schedule: [
      { days: "Monday to Saturday", open: "9:00 AM", close: "7:30 PM" },
      { days: "Sunday", open: "9:00 AM", close: "12:30 PM" },
    ],
  },

  location: {
    lat: 14.7481718,
    lng: 78.561031,
    mapsUrl:
      "https://www.google.com/maps/place/Sri+Sudhakar+Tiles+Studio/@14.7481718,78.5584561,17z/",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=14.7481718%2C78.561031",
    embedUrl: "https://www.google.com/maps?q=14.7481718,78.561031&z=16&output=embed",
  },

  /** Add real handles only when the owner provides them. */
  social: {
    instagram: "https://www.instagram.com/srisudhakartiles/" as string | null,
  },

  /** Showroom photographs supplied by the owner. Empty until provided. */
  showroomPhotos: [] as string[],
} as const;

export type Business = typeof business;
