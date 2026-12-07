import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sticker Club forum", template: "%s · Sticker Club" } };

export default function ForumLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
