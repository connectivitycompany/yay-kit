import type { Metadata } from "next";
import { DocView } from "./_lib/doc-view";
import { product } from "./_lib/config";
import { findPage } from "./_lib/pages";

const page = findPage("")!;
export const metadata: Metadata = { title: { absolute: `${page.title} · ${product.name}` }, description: page.description };

const DocsHome = () => <DocView page={page} />;

export default DocsHome;
