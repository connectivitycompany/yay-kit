import { ImageResponse } from "next/og";
import { findEmail } from "@/lib/emails";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit email template";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const e = findEmail(slug)!;
  return new ImageResponse(<PageOg kicker="Email" title={e.name} description={e.description} path={`/emails/${slug}`} />, { ...OG_SIZE, fonts: await ogFonts() });
};

export default Image;
