import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Join Lemon Studio", template: "%s · Lemon Studio" } };

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
