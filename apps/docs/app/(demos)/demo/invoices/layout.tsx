import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Paperclip invoices", template: "%s · Paperclip" } };

export default function InvoicesLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
