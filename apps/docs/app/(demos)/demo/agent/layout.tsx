import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Scout · AI agent", template: "%s · Scout" } };

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
