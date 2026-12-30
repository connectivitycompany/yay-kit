import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";
import { findHelper } from "@/lib/helpers";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit helper";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const found = findHelper(slug)!;
  return new ImageResponse(
    <PageOg kicker={`Helper · ${found.category.title}`} title={found.entry.name} description={found.entry.description} path={`/helpers/${slug}`} />,
    { ...OG_SIZE, fonts: await ogFonts() },
  );
};

export default Image;
