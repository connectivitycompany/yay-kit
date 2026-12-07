import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Huddle", template: "%s · Huddle" } };

export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  return <Shell><h1 className="sr-only">Huddle</h1>{children}</Shell>;
}
