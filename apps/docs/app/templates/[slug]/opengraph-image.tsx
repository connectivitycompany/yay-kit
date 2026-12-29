import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";
import { findTemplate } from "@/lib/templates";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit template";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const found = findTemplate(slug)!;
  return new ImageResponse(
    <PageOg kicker={`Template · ${found.category.title}`} title={found.entry.name} description={found.entry.description} path={`/templates/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
};

export default Image;
