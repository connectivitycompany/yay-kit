import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Pull request #128 · YaYKit", template: "%s · Review" } };

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
