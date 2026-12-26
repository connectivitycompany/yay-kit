import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Colors · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Colour system", title: "Colors", description: "A full accessible system from one brand colour, and 13 ramps to copy.", path: "/colors" });
}
