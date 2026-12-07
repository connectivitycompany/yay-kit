import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Relay · developer console", template: "%s · Relay" } };

export default function DevConsoleLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
