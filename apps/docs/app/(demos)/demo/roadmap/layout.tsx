import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Ideas · feedback & roadmap", template: "%s · Lemon Ideas" } };

export default function RoadmapLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
