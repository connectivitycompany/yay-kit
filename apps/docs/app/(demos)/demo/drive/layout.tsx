import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Shelf · files", template: "%s · Shelf" } };

export default function DriveLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
