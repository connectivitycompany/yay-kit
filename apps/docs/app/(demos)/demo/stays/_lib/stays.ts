export interface Stay {
  id: string;
  title: string;
  area: string;
  kind: "Apartment" | "House" | "Cabin" | "Room";
  price: number;
  rating: number;
  reviews: number;
  guests: number;
  beds: number;
  x: number;
  y: number;
  emoji: string;
  tint: string;
  host: string;
  superhost?: boolean;
  perks: string[];
  blurb: string;
}

export const stays: Stay[] = [
  { id: "s1", title: "Loft by the river", area: "Kentron", kind: "Apartment", price: 120, rating: 4.92, reviews: 214, guests: 4, beds: 2, x: 34, y: 38, emoji: "🛋️", tint: "#f3d9c4", host: "Ani", superhost: true, perks: ["Wifi", "Kitchen", "Balcony", "Self check-in"], blurb: "Big windows over the river, a long wooden table and a record player. Five minutes to the Cascade." },
  { id: "s2", title: "Quiet studio with a garden", area: "Arabkir", kind: "Room", price: 64, rating: 4.81, reviews: 98, guests: 2, beds: 1, x: 22, y: 22, emoji: "🌿", tint: "#d8e8cf", host: "Levon", perks: ["Wifi", "Garden", "Washer"], blurb: "A small studio at the back of a house with apricot trees. Breakfast on the porch." },
  { id: "s3", title: "Stone cabin near the gorge", area: "Garni", kind: "Cabin", price: 95, rating: 4.97, reviews: 61, guests: 3, beds: 2, x: 82, y: 30, emoji: "🪵", tint: "#e6d6bd", host: "Mariam", superhost: true, perks: ["Fireplace", "Parking", "Hiking"], blurb: "Thick stone walls, a wood stove and a view of the basalt columns. 30 minutes from the city." },
  { id: "s4", title: "Family house with a pool", area: "Nork", kind: "House", price: 210, rating: 4.88, reviews: 132, guests: 8, beds: 4, x: 68, y: 58, emoji: "🏊", tint: "#cfe3ea", host: "Sam", perks: ["Pool", "Parking", "Kitchen", "Wifi", "Barbecue"], blurb: "Four bedrooms, a big kitchen and a pool the kids won't leave. Ten minutes by taxi to the centre." },
  { id: "s5", title: "Top-floor flat with Ararat view", area: "Kentron", kind: "Apartment", price: 140, rating: 4.95, reviews: 302, guests: 4, beds: 2, x: 46, y: 52, emoji: "🏔️", tint: "#e0dcef", host: "Narek", superhost: true, perks: ["Wifi", "Lift", "Air con", "Kitchen"], blurb: "Ninth floor, wall-to-wall windows. On a clear morning Ararat fills the whole view." },
  { id: "s6", title: "Tiny room above a bakery", area: "Kond", kind: "Room", price: 38, rating: 4.7, reviews: 44, guests: 1, beds: 1, x: 28, y: 64, emoji: "🥐", tint: "#f2e3c2", host: "Gayane", perks: ["Wifi", "Breakfast"], blurb: "It smells of bread from 6am. Small, bright and in the oldest street in town." },
  { id: "s7", title: "Glass house in the hills", area: "Dilijan", kind: "House", price: 260, rating: 4.99, reviews: 37, guests: 6, beds: 3, x: 88, y: 76, emoji: "🌲", tint: "#cfe0d2", host: "Ani", superhost: true, perks: ["Fireplace", "Hot tub", "Parking", "Kitchen"], blurb: "A house of glass in a pine forest. Hot tub on the deck, deer at dawn." },
  { id: "s8", title: "Artist's flat near the market", area: "Shuka", kind: "Apartment", price: 79, rating: 4.76, reviews: 156, guests: 3, beds: 1, x: 56, y: 80, emoji: "🎨", tint: "#f1d4d4", host: "Levon", perks: ["Wifi", "Kitchen", "Washer"], blurb: "Paintings everywhere, a reading nook and the fruit market downstairs." },
];

export const kinds = ["All", "Apartment", "House", "Cabin", "Room"] as const;
