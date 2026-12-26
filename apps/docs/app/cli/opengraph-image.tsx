import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Command line · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Terminal", title: "Command line", description: "Find primitives and copy sections, screens or whole templates into your project.", path: "/cli" });
}
