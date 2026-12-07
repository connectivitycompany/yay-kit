import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Book a class · Forma Pilates" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
