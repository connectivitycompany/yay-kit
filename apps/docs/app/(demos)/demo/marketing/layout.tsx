import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Pop Ads", template: "%s · Pop Ads" } };

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
