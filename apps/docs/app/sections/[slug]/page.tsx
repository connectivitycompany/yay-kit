import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiecePage } from "@/components/piece-page";
import { pageDescription } from "@/lib/site";
import { allSections, findSection, sectionDemo } from "@/lib/sections";

export const generateStaticParams = () => allSections.map((s) => ({ slug: s.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const found = findSection((await params).slug);
  if (!found) return {};
  const { name, slug, description: blurb } = found.entry;
  const description = pageDescription(blurb, ["A free React and Tailwind section in one file.", "A free React section in one file.", "A free React section."]);
  const url = `/sections/${slug}`;
  return {
    title: `${name} section`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `YaYKit | ${name} section`, description, url },
    twitter: { card: "summary_large_image", title: `YaYKit | ${name} section`, description },
  };
};

const SectionPage = async ({ params }: Params) => {
  const { slug } = await params;
  const found = findSection(slug);
  if (!found) notFound();
  return <PiecePage entry={found.entry} category={found.category} folder="sections" base="/sections" label="Sections" demo={sectionDemo(slug)} />;
};

export default SectionPage;
