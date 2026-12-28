/**
 * Business information for Sri Sudhakar Tiles Studio.
 *
 * Contact details come from the studio's WhatsApp Business profile and hours
 * were confirmed by the owner. Address and location still come from public
 * listings. Each field carries a
 * `verified` flag; set it to true only after the owner confirms the value. The
 * UI shows a "pending confirmation" note for unverified hours.
 */
export const business = {
  name: "Sri Sudhakar Tiles Studio",
  /** From the WhatsApp Business profile */
  legalForm: "Partnership (Registered)",
  contactPerson: "Gautam Reddy",
  email: "sudhakartilesstudio@gmail.com",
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
    display: "+91 98580 89089",
    tel: "+919858089089",
    /** International format without "+" for wa.me links */
    whatsapp: "919858089089",
    /** Mobile and WhatsApp number on the studio's WhatsApp Business profile */
    verified: true,
  },

  /** Listed as the landline on the WhatsApp Business profile */
  landline: {
    display: "+91 62629 69637",
    tel: "+916262969637",
  },

  /** Second shop number, kept alongside the main one at the owner's request */
  phoneAlt: {
    display: "+91 95736 37212",
    tel: "+919573637212",
  },

  hours: {
    /** Confirmed by the owner */
    verified: true,
    note: "",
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
