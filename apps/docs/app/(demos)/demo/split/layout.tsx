import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Fair Share", template: "%s · Fair Share" } };

export default function SplitLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
