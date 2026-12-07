import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const alt = "YaYKit Blocks — ready-made page sections";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <PageOg kicker="Copy & paste" title="Blocks" description="Sign-in, pricing, hero, dashboard, settings and footer — built from YaYKit components." path="/blocks" />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
