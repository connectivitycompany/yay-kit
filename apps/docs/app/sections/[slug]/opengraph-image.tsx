import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";
import { findSection } from "@/lib/sections";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit section";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const found = findSection(slug)!;
  return new ImageResponse(
    <PageOg kicker={`Section · ${found.category.title}`} title={found.entry.name} description={found.entry.description} path={`/sections/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
};

export default Image;
