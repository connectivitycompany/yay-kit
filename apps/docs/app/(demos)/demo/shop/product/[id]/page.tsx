import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../_lib/product-detail";
import { findProduct, products } from "../../_lib/products";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = findProduct((await params).id);
  return p ? { title: p.name, description: p.blurb } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = findProduct((await params).id);
  if (!p) notFound();
  return <ProductDetail product={p} />;
}
