import { ImageResponse } from "next/og";
import { counts } from "@/lib/catalog";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const alt = "The YaYKit sticker album — every primitive";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = async () => new ImageResponse(
  <PageOg kicker="The sticker album" title="Every primitive" description={`${counts.ready} accessible React primitives with live demos, code and keyboard notes.`} path="/primitives" />,
  { ...OG_SIZE, fonts: await ogFonts() },
);

export default Image;
