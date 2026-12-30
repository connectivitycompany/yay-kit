import { OG_SIZE, pageOgImage } from "@/lib/og";
import { howTos } from "@/lib/how-tos";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A YaYKit guide";

const Image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const { title, description } = howTos.find((h) => h.slug === slug)!;
  return pageOgImage({ kicker: "Guide", title, description, path: `/guides/${slug}` });
};

export default Image;
