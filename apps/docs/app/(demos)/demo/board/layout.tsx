import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Stickyboard", template: "%s · Stickyboard" } };

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
