import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Paperclip invoices", template: "%s · Paperclip" } };

const InvoicesLayout = ({ children }: { children: ReactNode }) => <Shell>{children}</Shell>;

export default InvoicesLayout;
