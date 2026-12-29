import { ImageResponse } from "next/og";
import { OG_SIZE, PageOg, ogFonts } from "@/lib/og";

export const alt = "YaYKit Templates — whole sites to start from";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = async () => new ImageResponse(
  <PageOg kicker="Start from a site" title="Templates" description="Landing page, SaaS dashboard, docs, shop, blog and portfolio — free Next.js templates built with YaYKit." path="/templates" />,
  { ...OG_SIZE, fonts: await ogFonts() },
);

export default Image;
