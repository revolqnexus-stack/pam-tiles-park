/**
 * Verified customer reviews only.
 *
 * Add a review here only when you have the customer's actual words and a
 * source you can point to (for example the Google listing). Never write or
 * paraphrase reviews. Leave the list empty until real reviews are collected;
 * the site shows an honest placeholder in the meantime.
 */
export type Review = {
  id: string;
  author: string;
  quote: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  source: "Google" | "In person" | "Other";
  sourceUrl?: string;
  date: string;
  /** Must be true. Unverified reviews are filtered out. */
  verified: true;
  /** The customer agreed to have their words shown on the website */
  consent: true;
};

export const reviews: Review[] = [];
