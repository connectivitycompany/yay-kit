import type { Track } from "@yaykit/ui";

export interface Playlist { id: string; name: string; by: string; blurb: string; cover: [string, string, string]; tracks: Track[]; kind: "playlist" | "podcast" }

const art = (bg: string, e: string) => ({ bg, e });
export const covers: Record<string, { bg: string; e: string }> = {
  a: art("#f4c7a1", "🌅"), b: art("#b9d7c3", "🌿"), c: art("#c9c2ea", "🌙"), d: art("#f2dc8c", "☀️"), e: art("#e8b4b8", "🍒"), f: art("#a9cde0", "🌊"), g: art("#d8c3a5", "☕"), h: art("#c7d6a3", "🍐"),
};

const t = (id: string, title: string, artist: string, duration: number, cover: string, explicit = false): Track & { cover: string } => ({ id, title, artist, duration, cover, explicit });

export const playlists: Playlist[] = [
  {
    id: "morning", name: "Morning Coffee", by: "Nestle Radio", kind: "playlist", blurb: "Soft, warm songs for the first cup.", cover: ["#f4c7a1", "#e8a87c", "☕"],
    tracks: [t("m1", "Golden Hour", "Sona & the Hills", 201, "a"), t("m2", "Apricot Trees", "Levon Band", 187, "h"), t("m3", "Slow Steam", "Mariam K.", 244, "g"), t("m4", "Window Seat", "The Quiet Club", 176, "f"), t("m5", "Cherry Street", "Ani Vardanyan", 212, "e", true), t("m6", "Sunday Ararat", "Narek", 265, "d")],
  },
  {
    id: "focus", name: "Deep Focus", by: "Nestle Radio", kind: "playlist", blurb: "No words, just a steady pulse.", cover: ["#a9cde0", "#7fb0c9", "🎧"],
    tracks: [t("f1", "Tide Tables", "Lumen", 312, "f"), t("f2", "Paper Lanterns", "Lumen", 288, "c"), t("f3", "Long Division", "Grid", 341, "b"), t("f4", "Moss", "Field Notes", 270, "h"), t("f5", "Night Shift", "Grid", 298, "c")],
  },
  {
    id: "pod", name: "Small Business, Big Ideas", by: "Lemon Studio", kind: "podcast", blurb: "Short chats with people who run cafés, shops and studios.", cover: ["#f2dc8c", "#e3c35a", "🎙️"],
    tracks: [t("p1", "Ep 42 · Pricing without panic", "with Sam Lee", 2460, "d"), t("p2", "Ep 41 · The till that saved us", "with Gayane", 1980, "g"), t("p3", "Ep 40 · Hiring your first barista", "with Levon", 2730, "a"), t("p4", "Ep 39 · Stickers as marketing", "with Ani", 1620, "e")],
  },
];
