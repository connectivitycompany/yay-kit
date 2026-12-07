import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Crew", template: "%s · Crew" } };

export default function HrLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
