import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Inkwell · sign a document", template: "%s · Inkwell" } };

export default function EsignLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
