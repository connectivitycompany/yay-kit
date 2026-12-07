import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Site } from "../_lib/site";
import { findSite, sites } from "../_lib/sites";

export function generateStaticParams() {
  return sites.map((s) => ({ site: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ site: string }> }): Promise<Metadata> {
  const s = findSite((await params).site);
  return s ? { title: { absolute: `${s.name} · ${s.kind}` }, description: s.tagline } : {};
}

export default async function SitePage({ params }: { params: Promise<{ site: string }> }) {
  const s = findSite((await params).site);
  if (!s) notFound();
  return <Site site={s} />;
}
