import { ImageResponse } from "next/og";
import { findBlock } from "@/lib/blocks";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit block";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = findBlock(slug)!;
  return new ImageResponse(
    <PageOg kicker={`Block · ${found.category.title}`} title={found.entry.name} description={found.entry.description} path={`/blocks/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
