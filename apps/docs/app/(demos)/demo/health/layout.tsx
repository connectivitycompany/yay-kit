import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Care Card", template: "%s · Care Card" } };

export default function HealthLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
