import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Shaders · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Live backgrounds", title: "Shaders", description: "Foil, glitter, marbling and embroidery, painted live by the graphics card.", path: "/shaders" });
}
