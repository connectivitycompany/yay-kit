import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiecePage } from "@/components/piece-page";
import { pageDescription } from "@/lib/site";
import { allScreens, findScreen, phoneScreens, screenDemo } from "@/lib/screens";

export const generateStaticParams = () => allScreens.map((s) => ({ slug: s.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const found = findScreen((await params).slug);
  if (!found) return {};
  const { name, slug, description: blurb } = found.entry;
  const description = pageDescription(blurb, ["A free React app screen in one file, built with YaYKit.", "A free React app screen in one file.", "A free React app screen."]);
  const url = `/ui/${slug}`;
  return {
    title: `${name} app screen`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `YaYKit | ${name} app screen`, description, url },
    twitter: { card: "summary_large_image", title: `YaYKit | ${name} app screen`, description },
  };
};

const ScreenPage = async ({ params }: Params) => {
  const { slug } = await params;
  const found = findScreen(slug);
  if (!found) notFound();
  return <PiecePage entry={found.entry} category={found.category} folder="screens" base="/ui" label="UI screens" demo={screenDemo(slug)} start={phoneScreens.includes(slug) ? "phone" : "full"} />;
};

export default ScreenPage;
