import { ImageResponse } from "next/og";
import { findEntry } from "@/lib/catalog";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const generateImageMetadata = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const found = findEntry((await params).slug);
  return [{ id: "og", alt: found ? `${found.entry.name} — a YaYKit primitive` : "YaYKit primitive", size: OG_SIZE, contentType }];
};

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const found = findEntry(slug)!;
  return new ImageResponse(
    <PageOg kicker={found.category.title} title={found.entry.name} description={found.entry.description} path={`/primitives/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
};

export default Image;
