import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lena Haro — links" }, description: "A link-in-bio page built with YaYKit." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
