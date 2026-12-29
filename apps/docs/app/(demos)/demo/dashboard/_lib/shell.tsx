"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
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
import { BoxIcon, GearIcon, HomeIcon, UsersIcon } from "./icons";

const nav = [
  { href: "", label: "Overview", icon: <HomeIcon /> },
  { href: "/orders", label: "Orders", icon: <BoxIcon />, badge: 3 },
  { href: "/customers", label: "Customers", icon: <UsersIcon /> },
];

export const Shell = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const is = (href: string) => pathname === `${BASE}${href}` || (href !== "" && pathname.startsWith(`${BASE}${href}/`));
  const title = [...nav, { href: "/settings", label: "Settings" }].find((n) => is(n.href))?.label ?? appName;

  return (
    <SidebarProvider className="min-h-dvh bg-canvas">
      <Sidebar label={appName} className="sticky top-0 h-dvh border-e-2 border-dashed border-line bg-surface p-3">
        <SidebarHeader>
          <span aria-hidden="true" className="grid size-9 shrink-0 -rotate-6 place-items-center rounded-[11px] border-[3px] border-edge bg-primary font-display font-extrabold text-on-primary shadow-sticker">S</span>
          <span className="truncate font-display font-extrabold group-data-[state=collapsed]/rail:sr-only">{appName}</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Shop">
            <SidebarMenu>
              {nav.map((n) => (
                <SidebarMenuItem key={n.label}>
                  <SidebarMenuButton asChild icon={n.icon} isActive={is(n.href)} badge={n.badge ? <Badge variant="tomato">{n.badge}</Badge> : undefined}>
                    <Link href={`${BASE}${n.href}`}>{n.label}</Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild icon={<GearIcon />} isActive={is("/settings")}>
                <Link href={`${BASE}/settings`}>Settings</Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b-2 border-dashed border-line bg-canvas/90 px-5 py-3 backdrop-blur sm:px-8">
          <SidebarTrigger />
          <h1 className="m-0 flex-1 truncate font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h1>
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus" aria-label="Account menu">
              <Avatar size="sm"><AvatarFallback tone="sunny">AP</AvatarFallback></Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ana Perez</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href={`${BASE}/settings`}>Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild tone="danger">
                <Link href={`${BASE}/sign-in`}>Sign out</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 pb-24 sm:px-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};
