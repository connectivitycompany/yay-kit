import type { Metadata } from "next";
import { Shell } from "../_lib/shell";

export const metadata: Metadata = { title: { absolute: "Pipeline CRM" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
