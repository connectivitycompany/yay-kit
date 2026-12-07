import { ImageResponse } from "next/og";
import { findEntry } from "@/lib/catalog";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const found = findEntry((await params).slug);
  return [{ id: "og", alt: found ? `${found.entry.name} — a YaYKit component` : "YaYKit component", size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = findEntry(slug)!;
  return new ImageResponse(
    <PageOg kicker={found.category.title} title={found.entry.name} description={found.entry.description} path={`/components/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
