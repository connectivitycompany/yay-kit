import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit for AI agents · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "For AI agents", title: "YaYKit for AI agents", description: "Let Claude, Cursor, VS Code or Codex find, add and check YaYKit parts.", path: "/mcp" });
}
