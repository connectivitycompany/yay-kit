import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Icons · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Animated", title: "Icons", description: "Line icons that act out what they mean. Hover to play, click to copy.", path: "/icons" });
}
