import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Doodle School", template: "%s · Doodle School" } };

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
