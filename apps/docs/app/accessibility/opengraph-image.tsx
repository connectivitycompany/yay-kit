import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Accessibility · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Guide", title: "Accessibility", description: "Keyboards, screen readers, contrast, right-to-left and calm mode.", path: "/accessibility" });
}
