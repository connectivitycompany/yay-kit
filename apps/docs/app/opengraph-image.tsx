import { ImageResponse } from "next/og";
import { counts } from "@/lib/catalog";
import { HomeOg, OG_SIZE, ogFonts } from "@/lib/og";

export const alt = "YaYKit — components that make you say yay. A free, open-source React UI kit for Next.js, Vite and more.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<HomeOg count={Math.floor(counts.ready / 10) * 10} />, { ...OG_SIZE, fonts: await ogFonts() });
}
