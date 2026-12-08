/* Everything about you lives here. Edit this file first. */

export const me = {
  name: "Lena Haro",
  initials: "LH",
  role: "Illustrator & sticker designer",
  intro: "I draw small, happy things for brands, bands and anyone who needs a laptop to feel more like home.",
  location: "Yerevan · remote worldwide",
  email: "hello@example.com",
};

export const projects = [
  { title: "Paper Cat Café", tag: "Branding", colors: ["#d7381b", "#fff"], h: 520, emoji: "☕" },
  { title: "Holo Records", tag: "Merch", colors: ["#1d1a2b", "#ffc531"], h: 360, emoji: "💿" },
  { title: "Fern & Co", tag: "Packaging", colors: ["#3fc1a0", "#1d1a2b"], h: 440, emoji: "🌿" },
  { title: "Sunny Skates", tag: "Stickers", colors: ["#ffc531", "#d7381b"], h: 300, emoji: "🛹" },
  { title: "Night Owl Books", tag: "Editorial", colors: ["#5aa9ff", "#1d1a2b"], h: 480, emoji: "🦉" },
  { title: "Pixel Bakery", tag: "Branding", colors: ["#e2569c", "#fff"], h: 340, emoji: "🧁" },
];

export const experience = [
  { when: "2024 — now", title: "Freelance illustrator", place: "Studio of one", tone: "tomato" as const, note: "Sticker packs and brand mascots for 40+ small businesses." },
  { when: "2021 — 2024", title: "Senior designer", place: "Holo Records", tone: "sunny" as const, note: "Album art, tour merch and a lot of glitter." },
  { when: "2019 — 2021", title: "Junior designer", place: "Paper & Co", tone: "mint" as const, note: "Packaging, labels and my first die-cut project." },
];

export const skills = ["Illustration", "Brand mascots", "Sticker design", "Packaging", "Procreate", "Figma", "Print production"];

export const projectArt = (p: (typeof projects)[number]) => {
  const [bg, fg] = p.colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${p.h}"><rect width="400" height="${p.h}" fill="${bg}"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 71) % p.h}" r="${18 + (i % 3) * 12}" fill="${fg}" opacity=".15"/>`).join("")}<text x="200" y="${p.h / 2}" font-size="120" text-anchor="middle" dominant-baseline="middle">${p.emoji}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
