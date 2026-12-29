import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sign in · Sticker Studio" } };

const SignInLayout = ({ children }: { children: ReactNode }) => children;

export default SignInLayout;
