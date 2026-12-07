import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sticky — your sticker assistant" }, description: "An AI chat app built with YaYKit." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
