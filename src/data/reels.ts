/**
 * Showroom reels for the homepage carousel.
 *
 * PLACEHOLDERS: the owner has not sent videos yet. Each entry shows an
 * illustrative still (from src/data/images.ts) with a slow zoom, and the UI
 * labels the row "coming soon". To publish a real reel, put a short vertical
 * MP4 (9:16, under 8 MB, no sound needed) in public/reels/ and set `video`.
 */
export type Reel = {
  id: string;
  title: string;
  poster: string;
  /** e.g. "/reels/statuario-hall.mp4" */
  video?: string;
};

export const reels: Reel[] = [
  { id: "r1", title: "Walk through the marble wall", poster: "bathMarble" },
  { id: "r2", title: "Large slabs in a living room", poster: "livingTerrace" },
  { id: "r3", title: "A Jaquar basin, up close", poster: "bathBasinGrey" },
  { id: "r4", title: "Wood look planks, laid", poster: "hallHerringbone" },
  { id: "r5", title: "Kitchen in white marble look", poster: "kitchenMarble" },
  { id: "r6", title: "Parking tiles that take a car", poster: "localParking" },
  { id: "r7", title: "Grey stone bathroom", poster: "bathGrey" },
];
