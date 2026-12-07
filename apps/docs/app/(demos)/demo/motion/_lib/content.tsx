/* Words and pictures for the animated landing page. Edit this file first. */

export const brand = "Holo Studio";

export const words = ["say yay", "smile", "ship", "stick"];

export const bombColors = [
  ["yay!", "bg-primary text-on-primary"],
  ["★", "bg-accent text-on-accent"],
  ["holo", "bg-sky text-ink"],
  ["♥", "bg-berry text-[#fff]"],
  ["new", "bg-success text-on-success"],
  ["wow", "bg-accent text-on-accent"],
  ["☺", "bg-primary text-on-primary"],
  ["cut", "bg-surface text-fg"],
  ["✦", "bg-sky text-ink"],
];

export const partners = ["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl Books", "Sunny Skates", "Pixel Bakery"];

export const features = [
  { title: "Holo, matte, vinyl", body: "Three finishes, all waterproof.", tone: "bg-accent text-on-accent", icon: "✦" },
  { title: "Any shape", body: "We cut around your art with a thick white edge.", tone: "bg-primary text-on-primary", icon: "✂" },
  { title: "Three days", body: "Printed in small batches, tracked to your door.", tone: "bg-success text-on-success", icon: "➜" },
  { title: "Reprints free", body: "Not happy? We print it again. No forms.", tone: "bg-sky text-ink", icon: "♥" },
];

export const story = [
  { title: "Upload your art", body: "A PNG, an SVG or a phone photo of a doodle." },
  { title: "Pick a finish", body: "Holo shimmer, soft matte or outdoor vinyl." },
  { title: "Peel and stick", body: "At your door in about three days." },
];

export const packs = [
  { name: "Holo cats", emoji: "🐱", tone: "bg-primary text-on-primary" },
  { name: "Night stars", emoji: "⭐", tone: "bg-ink text-[#fff]" },
  { name: "Fern pack", emoji: "🌿", tone: "bg-success text-on-success" },
  { name: "Vinyl suns", emoji: "☀️", tone: "bg-accent text-on-accent" },
];

export const stats = [
  { value: 12480, label: "Stickers this week", format: {} as Intl.NumberFormatOptions },
  { value: 41, label: "Countries", format: {} as Intl.NumberFormatOptions },
  { value: 0.986, label: "Happy customers", format: { style: "percent", maximumFractionDigits: 1 } as Intl.NumberFormatOptions },
];
