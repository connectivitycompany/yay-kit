"use client";

import { switchLook } from "@/lib/switch-look";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, ThemeSwitch, cn } from "@yaykit/ui";
import { useEffect, useState } from "react";
import { BASE, appName, logo, nav, user } from "./config";

/** A top bar with the app name, page links and the account. Links scroll sideways on phones. */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const is = (href: string) => pathname === `${BASE}${href}`;
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-8">
          <Link href={BASE || "/"} className="flex items-center gap-2.5 rounded-[12px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
            <span aria-hidden="true" className={cn("grid size-9 -rotate-6 place-items-center rounded-[11px] border-[3px] border-edge font-display font-extrabold shadow-sticker", logo.tone)}>{logo.letter}</span>
            <span className="font-display text-lg font-extrabold tracking-[-0.02em]">{appName}</span>
          </Link>
          <nav aria-label="Pages" className="ms-4 hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.href} href={`${BASE}${n.href}`} aria-current={is(n.href) ? "page" : undefined} className="rounded-pill px-3.5 py-1.5 text-sm font-semibold text-fg-muted outline-none hover:bg-sunken hover:text-fg aria-[current=page]:bg-fg aria-[current=page]:text-surface focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                {n.label}
              </Link>
            ))}
          </nav>
          <span className="flex-1" />
          <ThemeSwitch
            className="size-10"
            dark={dark}
            onDarkChange={(d) => {
              setDark(d);
              switchLook(() => {
                document.documentElement.dataset.theme = d ? "dark" : "light";
              });
            }}
          />
          <Avatar size="sm" aria-label={user.name} role="img">
            <AvatarFallback tone="sky">{user.initials}</AvatarFallback>
          </Avatar>
        </div>
        <nav aria-label="Pages" className="flex gap-1 overflow-x-auto px-4 pb-2.5 md:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={`${BASE}${n.href}`} aria-current={is(n.href) ? "page" : undefined} className="shrink-0 rounded-pill px-3.5 py-1.5 text-sm font-semibold text-fg-muted outline-none aria-[current=page]:bg-fg aria-[current=page]:text-surface focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 pb-24 sm:px-8">{children}</main>
    </div>
  );
}

/** Page heading row: title, a line under it, and actions on the right. */
export function PageHead({ title, lead, children }: { title: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{title}</h1>
        {lead ? <p className="mt-1.5 text-fg-muted">{lead}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}
