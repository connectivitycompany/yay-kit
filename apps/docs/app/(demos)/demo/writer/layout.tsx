import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Quill · AI writing", template: "%s · Quill" } };

export default function WriterLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
