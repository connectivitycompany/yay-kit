import type { Metadata } from "next";
import { Shell } from "../_lib/shell";

export const metadata: Metadata = { title: { absolute: "Dashboard", template: "%s · Sticker Studio" } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
