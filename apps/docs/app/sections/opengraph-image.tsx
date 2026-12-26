import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Sections · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Page parts", title: "Sections", description: "Openings, features, prices, contact forms and footers, one file each.", path: "/sections" });
}
