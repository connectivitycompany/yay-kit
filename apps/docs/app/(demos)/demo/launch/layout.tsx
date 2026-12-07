import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Stickerbox — launching soon" }, description: "A product launch and waitlist page built with YaYKit." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
