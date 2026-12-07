import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sign in · Sticker Studio" } };

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return children;
}
