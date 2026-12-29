import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";
import { findScreen } from "@/lib/screens";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit app screen";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const found = findScreen(slug)!;
  return new ImageResponse(
    <PageOg kicker={`App screen · ${found.category.title}`} title={found.entry.name} description={found.entry.description} path={`/ui/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
};

export default Image;
