import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Changelog · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "News", title: "Changelog", description: "What changed in each release, and what's coming next.", path: "/changelog" });
}
