import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Lemon Ledger", template: "%s · Lemon Ledger" } };

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
