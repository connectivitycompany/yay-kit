import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "UI screens · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "App screens", title: "UI screens", description: "Original app screens for money, health, home and work, one file each.", path: "/ui" });
}
