import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocView } from "../_lib/doc-view";
import { findPage, pages } from "../_lib/pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.filter((p) => p.slug).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findPage((await params).slug);
  return page ? { title: page.title, description: page.description } : {};
}

export default async function DocsPage({ params }: Props) {
  const page = findPage((await params).slug);
  if (!page) notFound();
  return <DocView page={page} />;
}
