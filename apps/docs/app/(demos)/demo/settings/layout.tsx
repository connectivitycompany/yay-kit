import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Settings · Lemon Studio", template: "%s · Settings" } };

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
