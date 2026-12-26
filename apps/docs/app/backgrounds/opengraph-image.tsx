import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Backgrounds · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Something behind it all", title: "Backgrounds", description: "Stars, contour maps, foil and fireworks for your heroes and sections.", path: "/backgrounds" });
}
