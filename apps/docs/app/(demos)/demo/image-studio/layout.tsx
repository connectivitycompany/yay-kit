import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Sticker Lab", template: "%s · Sticker Lab" } };

export default function ImageStudioLayout({ children }: { children: React.ReactNode }) {
  return <Shell><h1 className="sr-only">Sticker Lab</h1>{children}</Shell>;
}
