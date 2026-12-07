import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Pages · team wiki", template: "%s · Pages" } };

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
