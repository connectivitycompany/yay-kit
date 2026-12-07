import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Peel & Co — brands people want to stick on things" }, description: "A small branding studio site built with YaYKit." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
