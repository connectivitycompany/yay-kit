import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BASE, appName } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: appName, template: `%s · ${appName}` } };

const RecipesLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-dvh bg-canvas text-fg">
    <header className="mx-auto flex max-w-4xl items-center px-4 pt-6 sm:px-6">
      <Link href={BASE || "/"} className="flex items-center gap-2 font-display text-xl font-extrabold no-underline">
        <span aria-hidden="true">🧺</span>{appName}
      </Link>
    </header>
    {children}
  </div>
);

export default RecipesLayout;
