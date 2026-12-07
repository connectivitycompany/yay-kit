/* Your agency's words and work. Edit this file first. */

export const agency = { name: "Peel & Co", tagline: "Brands people want to stick on things." };

export const services = [
  { title: "Brand identity", body: "Logos, mascots and the sticker sheet that goes with them.", size: "2x2" as const, tone: "tomato" as const },
  { title: "Packaging", body: "Boxes worth keeping.", size: "1x1" as const, tone: "sunny" as const },
  { title: "Merch", body: "Stickers, pins, tees.", size: "1x1" as const, tone: "mint" as const },
  { title: "Websites", body: "Fast, accessible, a little playful.", size: "2x1" as const, tone: "sky" as const },
];

export const work = [
  { title: "Paper Cat Café", body: "A mascot, menus and 40,000 stickers.", bg: "#d7381b", fg: "#fff", mark: "☕" },
  { title: "Holo Records", body: "Album art and tour merch.", bg: "#1d1a2b", fg: "#ffc531", mark: "💿" },
  { title: "Fern & Co", body: "Plant-shop packaging.", bg: "#3fc1a0", fg: "#1d1a2b", mark: "🌿" },
  { title: "Sunny Skates", body: "A skate brand from a doodle.", bg: "#ffc531", fg: "#1d1a2b", mark: "🛹" },
];

export const process = [
  { title: "Listen", body: "A long chat about who you are and who you're for.", tone: "bg-sky" },
  { title: "Sketch", body: "Pencil first. Lots of it. You pick favourites.", tone: "bg-accent" },
  { title: "Make", body: "We design the system and test it on real things.", tone: "bg-primary" },
  { title: "Launch", body: "Files, guidelines and a box of stickers.", tone: "bg-success" },
];

export const art = (bg: string, fg: string, mark: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><rect width="400" height="600" fill="${bg}"/><text x="200" y="300" font-size="150" text-anchor="middle" dominant-baseline="middle" fill="${fg}">${mark}</text></svg>`)}`;
