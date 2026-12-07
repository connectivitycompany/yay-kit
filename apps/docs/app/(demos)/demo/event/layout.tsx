import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "StickerConf 2027" }, description: "A conference site built with YaYKit." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
