import type { Metadata } from "next";
import { DocsChrome } from "./_lib/chrome";
import { product } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: `${product.name} docs`, template: `%s · ${product.name}` } };

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsChrome>{children}</DocsChrome>;
}
