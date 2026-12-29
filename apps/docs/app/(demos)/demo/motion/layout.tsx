import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Holo Studio — stickers that make you say yay" },
  description: "An animated landing page built with YaYKit motion primitives.",
};

const MotionLayout = ({ children }: { children: ReactNode }) => children;

export default MotionLayout;
