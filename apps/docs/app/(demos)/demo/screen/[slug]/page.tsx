import type { ComponentType } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allScreens, findScreen } from "@/lib/screens";

export const generateStaticParams = () => allScreens.map((s) => ({ slug: s.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => ({ title: `${findScreen((await params).slug)?.entry.name} screen` });

/** One app screen on its own page, for the previews. */
const ScreenDemo = async ({ params }: Params) => {
  const { slug } = await params;
  if (!findScreen(slug)) notFound();
  const { default: Screen } = (await import(`@/screens/${slug}`)) as { default: ComponentType };
  return <main><Screen /></main>;
};

export default ScreenDemo;
