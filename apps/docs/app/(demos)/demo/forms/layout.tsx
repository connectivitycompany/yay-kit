import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Formly · form builder", template: "%s · Formly" } };

export default function FormsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
