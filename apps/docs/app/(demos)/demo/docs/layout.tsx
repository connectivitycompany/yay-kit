import type { ReactNode } from "react";
import type { Metadata } from "next";
import { DocsChrome } from "./_lib/chrome";
import { product } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: `${product.name} docs`, template: `%s · ${product.name}` } };

const DocsLayout = ({ children }: { children: ReactNode }) => <DocsChrome>{children}</DocsChrome>;

export default DocsLayout;
