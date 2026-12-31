/**
 * Google reviews of PAM Tiles Park and PAM Elegante.
 *
 * Empty on purpose: no review text has been supplied yet. Add reviews only
 * when PAM supplies them from its Google listings, keep the text exactly as
 * written, and never write, edit or invent reviews. The homepage section is
 * hidden while this list is empty.
 *
 * Map snapshots in the research dossier (not shown on the site; they change
 * over time and belong to separate branch listings):
 *  - PAM Elegante, Pala: 4.1 from 96 reviews
 *  - PAM Tiles Park, Thankalam: 4.0 from 76
 *  - PAM Tiles Park, Cheruvattoor: 4.0 from 99
 *  - Pam Tiles and Sanitary, near Mala: 3.8 from 83
 *
 * Summary values are shown only when filled in. Copy them from the Google
 * Business Profile; do not estimate them.
 */

/** TODO: average rating from the Google listing PAM chooses to feature */
export const rating: number | null = null;

/** TODO: total number of Google reviews for that listing */
export const reviewCount: number | null = null;

/** TODO: link to the reviews on Google (Business Profile "Read reviews" link) */
export const googleUrl: string | null = null;

export type Review = {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  source: "Google";
};

/** Helper for adding supplied reviews: google(1, "Name", 5, "Text as written") */
export const google = (id: number, author: string, stars: Review["rating"], text: string): Review => ({
  id: `g${String(id).padStart(2, "0")}`,
  author,
  rating: stars,
  text,
  source: "Google",
});

export const reviews: Review[] = [];
