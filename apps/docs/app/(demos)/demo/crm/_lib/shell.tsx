"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@yaykit/ui";
import { BASE, appName } from "./config";

const i = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const nav = [
  { href: "", label: "Pipeline", icon: i("M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z") },
  { href: "/contacts", label: "Contacts", icon: i("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c.8-3.6 3.6-6 7-6s6.2 2.4 7 6") },
];

export const Shell = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const is = (h: string) => pathname === `${BASE}${h}`;
  return (
    <SidebarProvider className="min-h-dvh bg-canvas">
      <Sidebar label={appName} className="sticky top-0 h-dvh border-e-2 border-dashed border-line bg-surface p-3">
        <SidebarHeader>
          <span aria-hidden="true" className="grid size-9 shrink-0 -rotate-6 place-items-center rounded-[11px] border-[3px] border-edge bg-success font-display font-extrabold text-on-success shadow-sticker">P</span>
          <span className="truncate font-display font-extrabold group-data-[state=collapsed]/rail:sr-only">{appName}</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Sales">
            <SidebarMenu>
              {nav.map((n) => (
                <SidebarMenuItem key={n.label}>
                  <SidebarMenuButton asChild icon={n.icon} isActive={is(n.href)}>
                    <Link href={`${BASE}${n.href}`}>{n.label}</Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b-2 border-dashed border-line bg-canvas/90 px-5 py-3 backdrop-blur sm:px-8">
          <SidebarTrigger />
          <h1 className="m-0 flex-1 font-display text-xl font-extrabold">{nav.find((n) => is(n.href))?.label ?? appName}</h1>
          <Avatar size="sm"><AvatarFallback tone="mint">MQ</AvatarFallback></Avatar>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-8 pb-24 sm:px-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};
