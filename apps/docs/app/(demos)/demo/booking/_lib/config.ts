/**
 * Where this app lives. On the YaYKit site it's /demo/booking;
 * in your project change it to "" (site root) or e.g. "/book".
 */
export const BASE = "/demo/booking";
export const business = {
  name: "Lemon Stickers Studio",
  owner: "Ani Martirosyan",
  initials: "AM",
  place: "Studio 4, 12 Abovyan St, Yerevan — or a video call",
  intro: "Pick a time that suits you. You'll get a confirmation by email, and you can add it to your calendar in one click.",
};

export const services = [
  { id: "consult", name: "Design consult", minutes: 30, price: "Free", description: "Talk through your sticker idea and get a quote." },
  { id: "review", name: "Artwork review", minutes: 60, price: "$40", description: "We check your files are print-ready and fix what isn't." },
  { id: "visit", name: "Studio visit", minutes: 45, price: "Free", description: "See and feel the finishes before you order." },
];

/** Service → calendar colour on the owner page. */
export const serviceColor: Record<string, 1 | 2 | 3 | 4 | 5> = { consult: 2, review: 1, visit: 5 };
