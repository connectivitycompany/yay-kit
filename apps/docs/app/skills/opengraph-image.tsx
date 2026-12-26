import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Skills · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "For AI agents", title: "Skills", description: "Teach your AI assistant to build, animate and check YaYKit interfaces.", path: "/skills" });
}
