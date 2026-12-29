import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Lemon Ledger", template: "%s · Lemon Ledger" } };

const FinanceLayout = ({ children }: { children: ReactNode }) => <Shell>{children}</Shell>;

export default FinanceLayout;
