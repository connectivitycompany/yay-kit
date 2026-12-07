/* All the words and numbers on the landing page live here — edit this file first. */

export const brand = { name: "Sticker Studio", short: "SS" };

export const nav = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export const logos = ["Paper Cat Café", "Fern & Co", "Holo Records", "Tiny Tomato", "Night Owl Books", "Sunny Skates", "Pixel Bakery"];

const i = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const features = [
  { icon: i("M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"), tone: "bg-accent text-on-accent", title: "Holo, matte or vinyl", body: "Three finishes, all waterproof. Holo catches the light from every angle." },
  { icon: i("M4 4h16v16H4zM4 9h16M9 20V9"), tone: "bg-primary text-on-primary", title: "Any shape you draw", body: "We trace your art and cut it with a thick white edge. No square boxes." },
  { icon: i("M3 12h4l3 8 4-16 3 8h4"), tone: "bg-success text-on-success", title: "Ships in 3 days", body: "Printed in small batches, packed by hand and tracked to your door." },
  { icon: i("M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"), tone: "bg-berry text-[#fff]", title: "Reprints on us", body: "Not happy with a sticker? We print it again, free. No forms." },
  { icon: i("M4 7h16M4 12h16M4 17h10"), tone: "bg-sky text-ink", title: "Bulk without the fuss", body: "From 10 to 10,000 — the price per sticker drops as you go." },
  { icon: i("M5 12l4 4L19 6"), tone: "bg-surface text-fg", title: "Proof before print", body: "See a digital proof in minutes and approve it before anything is cut." },
];

export const steps = [
  { title: "Upload your art", description: "PNG, SVG or a photo of a doodle." },
  { title: "Pick a finish", description: "Holo, matte or vinyl, any size." },
  { title: "Approve the proof", description: "We send it within the hour." },
  { title: "Peel and stick", description: "At your door in about 3 days." },
];

export const testimonials = [
  { quote: "Our café stickers are on every laptop in town now. The holo ones sold out in a week.", name: "Mariam K.", role: "Paper Cat Café", tone: "tomato" as const },
  { quote: "I sent a pencil sketch and got back something I'd frame. The white edge is so clean.", name: "Jonas W.", role: "Illustrator", tone: "mint" as const },
  { quote: "We order 2,000 a month for our shop. Never once had a bad batch.", name: "Ana P.", role: "Holo Records", tone: "sunny" as const },
];

export const plans = [
  { name: "Doodle", price: 0, blurb: "Try it out", features: ["10 stickers a month", "Matte finish", "Community help"], cta: "Start free" },
  { name: "Holo", price: 12, blurb: "For small shops", features: ["Unlimited designs", "All finishes", "Priority printing", "Order tracking"], cta: "Go Holo", popular: true },
  { name: "Studio", price: 39, blurb: "For teams", features: ["Everything in Holo", "Custom shapes", "5 team seats", "Brand kit"], cta: "Talk to us" },
];

export const faqs = [
  { q: "What files can I upload?", a: "PNG, JPG, SVG or PDF. A clear phone photo of a drawing works too — we clean it up." },
  { q: "How long do the stickers last?", a: "Our vinyl is rated for about 3 years outdoors and survives the dishwasher on a water bottle." },
  { q: "Is there a minimum order?", a: "No. Order one sticker if you like; the price per sticker drops from 50 up." },
  { q: "Do you ship worldwide?", a: "Yes, to 60+ countries. Tracking is included on every order." },
  { q: "Can I cancel my plan?", a: "Any time, from your account page. You keep any credit you've already paid for." },
];
