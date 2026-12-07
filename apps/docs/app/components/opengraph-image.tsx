import { ImageResponse } from "next/og";
import { counts } from "@/lib/catalog";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const alt = "The YaYKit sticker album — every component";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <PageOg kicker="The sticker album" title="Every component" description={`${counts.ready} accessible React components with live demos, code and keyboard notes.`} path="/components" />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
