import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sketchpad · whiteboard", template: "%s · Sketchpad" } };

export default function WhiteboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
