import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Holo Studio — stickers that make you say yay" },
  description: "An animated landing page built with YaYKit motion components.",
};

export default function MotionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
