import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Tasklane", template: "%s · Tasklane" } };

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
