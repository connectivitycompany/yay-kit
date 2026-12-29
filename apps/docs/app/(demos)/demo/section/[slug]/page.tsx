import type { ComponentType } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSections, findSection } from "@/lib/sections";

export const generateStaticParams = () => allSections.map((s) => ({ slug: s.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => ({ title: `${findSection((await params).slug)?.entry.name} section` });

/** One section on its own page, for the previews. */
const SectionDemo = async ({ params }: Params) => {
  const { slug } = await params;
  if (!findSection(slug)) notFound();
  const { default: Section } = (await import(`@/sections/${slug}`)) as { default: ComponentType };
  return <main><Section /></main>;
};

export default SectionDemo;
