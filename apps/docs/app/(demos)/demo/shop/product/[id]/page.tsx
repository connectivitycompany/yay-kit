import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "../../_lib/product-detail";
import { findProduct, products } from "../../_lib/products";

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ id: p.id }));

type Props = { params: Promise<{ id: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const p = findProduct((await params).id);
  return p ? { title: p.name, description: p.blurb } : {};
};

const ProductPage = async ({ params }: Props) => {
  const p = findProduct((await params).id);
  if (!p) notFound();
  return <ProductDetail product={p} />;
};

export default ProductPage;
