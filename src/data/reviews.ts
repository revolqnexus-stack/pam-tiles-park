/**
 * Google reviews of Sri Sudhakar Tiles Studio, supplied by the client from
 * the public Google listing. Text is kept exactly as supplied; never write,
 * edit or add reviews.
 *
 * Summary values are shown only when filled in. Copy them from the Google
 * Business Profile; do not estimate them.
 */

/** TODO: average rating from the Google listing, e.g. 4.9 */
export const rating: number | null = null;

/** TODO: total number of Google reviews, e.g. 312 */
export const reviewCount: number | null = null;

/** The Google Maps listing, where all reviews can be read */
export const googleUrl: string | null = "https://www.google.com/maps/place/Sri+Sudhakar+Tiles+Studio/";

export type Review = {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  source: "Google";
};

const google = (id: number, author: string, stars: Review["rating"], text: string): Review => ({
  id: `g${String(id).padStart(2, "0")}`,
  author,
  rating: stars,
  text,
  source: "Google",
});

export const reviews: Review[] = [
  google(1, "umesh sharma", 5, "I'm really impressed with the tile collection and bathroom concept tiles here in Proddatur. We can't even see the same in Hyderabad."),
  google(2, "Chaithz Luci", 5, "I really liked how they showcased every tile with real mockups, unlike other studios which rely on sliders."),
  google(3, "Khamuruddin Mohammed", 5, "The showroom is well built and has a great collection. It's like a showroom in a metro city."),
  google(4, "vinod kumar", 5, "We built our dream home and got all our tiles from there: hall, bedroom, bathroom, balcony and parking."),
  google(5, "siva sankar reddy", 5, "Best place for tiles. Three dedicated floors, and the displays help you visualize and choose the right one for your house."),
  google(6, "navya reddy", 5, "One of the best tile studios I have visited. A wide range of textures and colours."),
  google(7, "Srinivas Reddy", 5, "Excellent designs and a wide variety of choices. Their pricing is cheaper than other competitors in the market."),
  google(8, "Raja Sekhar", 5, "The staff were helpful in explaining the options and helping me choose the right tiles for my home."),
  google(9, "Prakash Reddykamatham", 5, "Explained every detail with patience and helped us fulfil a tile shortage in a short span of time."),
  google(10, "Jatin Veera", 5, "Branded tiles at affordable prices, with exclusive mock-ups for bathrooms."),
  google(11, "Shareef Fairoz", 5, "An amazing and excellent tile shop in Proddatur with reasonable prices and marvellous designs."),
  google(12, "Jagadeeswara Reddy", 5, "An incredible variety of designs that can suit any home or project."),
  google(13, "Bhumireddy Lokeshreddy", 5, "All types of tiles for flooring, elevation, kitchen and bathroom, in all sizes. Even sanitaryware is available."),
  google(14, "Swetha Shankar", 5, "Wide collection and top-notch quality. Highly recommended for people building their houses with passion."),
  google(15, "mamatha", 5, "I bought all the tiles required for my house from this shop. Very satisfied, with a vast collection."),
  google(16, "Sailakshmireddy156 Yettapu", 5, "The showroom is excellent. Very satisfied with the quality and price."),
  google(17, "Anu chanti", 5, "Very friendly staff and nice management. Overall the best showroom in Kadapa district."),
  google(18, "ItsHollywood Priyanka", 5, "Great variety and great, knowledgeable staff who give good advice."),
  google(19, "Shravan K", 5, "Many collections and brands, including imported tiles for kitchens and elevations."),
  google(20, "harika m", 5, "A one-stop destination for all types of tiles and sanitaryware."),
];
