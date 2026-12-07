"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "./drawer";
import { Tooltip } from "./tooltip";

/**
 * Sidebar — an app's side navigation on a tall paper sticker.
 * On wide screens it collapses to an icon rail (⌘B / Ctrl+B toggles); on small
 * screens it becomes a Drawer. Active items get the highlighter.
 *
 *   <SidebarProvider>
 *     <Sidebar>
 *       <SidebarHeader>…</SidebarHeader>
 *       <SidebarContent>
 *         <SidebarGroup label="Studio">
 *           <SidebarMenu>
 *             <SidebarMenuItem>
 *               <SidebarMenuButton icon={<HomeIcon />} isActive>Home</SidebarMenuButton>
 *             </SidebarMenuItem>
 *           </SidebarMenu>
 *         </SidebarGroup>
 *       </SidebarContent>
 *     </Sidebar>
 *     <SidebarInset><SidebarTrigger /> …page…</SidebarInset>
 *   </SidebarProvider>
 */

interface SidebarContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  isMobile: boolean;
  toggle: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside <SidebarProvider>.");
  return ctx;
}

function useIsMobile(query = "(max-width: 767px)") {
  const [mobile, setMobile] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, [query]);
  return mobile;
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keyboard shortcut letter used with ⌘/Ctrl. Set null to disable. */
  shortcut?: string | null;
}

export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  shortcut = "b",
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile();
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const setOpen = React.useCallback(
    (v: boolean) => {
      if (openProp === undefined) setInner(v);
      onOpenChange?.(v);
    },
    [openProp, onOpenChange],
  );
  const toggle = React.useCallback(() => (isMobile ? setMobileOpen((o) => !o) : setOpen(!open)), [isMobile, open, setOpen]);

  React.useEffect(() => {
    if (!shortcut) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === shortcut && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [shortcut, toggle]);

  const value = React.useMemo(
    () => ({ open, setOpen, mobileOpen, setMobileOpen, isMobile, toggle }),
    [open, setOpen, mobileOpen, isMobile, toggle],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-wrapper"
        data-state={open ? "expanded" : "collapsed"}
        className={cn("group/sidebar flex min-h-full w-full", className)}
        style={{ "--yay-sidebar-width": "16rem", "--yay-sidebar-rail": "4.75rem", ...style } as React.CSSProperties}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function Sidebar({
  className,
  children,
  label = "Sidebar",
  ...props
}: React.ComponentProps<"aside"> & { label?: string }) {
  const { open, isMobile, mobileOpen, setMobileOpen } = useSidebar();

  if (isMobile) {
    return (
      <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent side="left" className="w-72 gap-4 p-4">
          <DrawerTitle className="sr-only">{label}</DrawerTitle>
          <DrawerDescription className="sr-only">Navigation</DrawerDescription>
          <div data-state="expanded" className="group/rail flex h-full flex-col gap-4">{children}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <aside
      data-slot="sidebar"
      aria-label={label}
      data-state={open ? "expanded" : "collapsed"}
      className={cn(
        "group/rail sticky top-0 flex h-full max-h-dvh shrink-0 flex-col gap-4 overflow-hidden p-3",
        "rounded-e-card border-e-(length:--yay-edge-width) border-edge bg-surface shadow-sticker",
        "transition-[width] duration-(--yay-duration-base) ease-settle motion-reduce:transition-none",
        open ? "w-(--yay-sidebar-width)" : "w-(--yay-sidebar-rail)",
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex items-center gap-2.5 px-1", className)} {...props} />;
}

export function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("-mx-3 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-3", className)}
      {...props}
    />
  );
}

export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex flex-col gap-2 border-t-2 border-dashed border-line pt-3", className)} {...props} />;
}

export function SidebarGroup({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: React.ReactNode }) {
  const id = React.useId();
  return (
    <div data-slot="sidebar-group" role="group" aria-labelledby={label ? id : undefined} className={cn("flex flex-col gap-1", className)} {...props}>
      {label ? (
        <div
          id={id}
          className="truncate px-3 font-display text-[0.7rem] font-bold uppercase tracking-[0.12em] text-fg-muted transition-opacity group-data-[state=collapsed]/rail:sr-only"
        >
          {label}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex flex-col gap-0.5", className)} {...props} />;
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("relative", className)} {...props} />;
}

export interface SidebarMenuButtonProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  isActive?: boolean;
  icon?: React.ReactNode;
  /** Shown in a tooltip when the sidebar is collapsed. Defaults to the text. */
  tooltip?: string;
  badge?: React.ReactNode;
}

export function SidebarMenuButton({
  asChild = false,
  isActive = false,
  icon,
  tooltip,
  badge,
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const { open, isMobile } = useSidebar();
  const Comp = asChild ? Slot.Root : "button";
  const collapsed = !open && !isMobile;

  const inner = (label: React.ReactNode) => (
    <>
      {icon}
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{label}</span>
      {badge && !collapsed ? badge : null}
    </>
  );

  const content = (
    <Comp
      data-slot="sidebar-menu-button"
      data-active={isActive ? "" : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-start font-semibold text-fg",
        "transition-[background-color,rotate] duration-150",
        "hover:bg-fg/6",
        "data-active:-rotate-[0.8deg] data-active:bg-accent data-active:font-bold data-active:text-on-accent motion-reduce:data-active:rotate-0",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
        "[&_svg]:size-5 [&_svg]:shrink-0",
        collapsed && "justify-center px-0",
        className,
      )}
      {...props}
    >
      {asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
        ? // keep icon, label and badge when rendering your own link: put them inside it
          React.cloneElement(children, undefined, inner(children.props.children))
        : inner(children)}
    </Comp>
  );

  if (collapsed) {
    const tip = tooltip ?? (typeof children === "string" ? children : undefined);
    if (tip) return <Tooltip content={tip} side="right">{content}</Tooltip>;
  }
  return content;
}

export function SidebarTrigger({ className, ...props }: React.ComponentProps<"button">) {
  const { toggle, open, isMobile, mobileOpen } = useSidebar();
  const expanded = isMobile ? mobileOpen : open;
  return (
    <button
      type="button"
      data-slot="sidebar-trigger"
      onClick={toggle}
      aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
      aria-expanded={expanded}
      className={cn(
        "grid size-10 place-items-center rounded-[12px] border-2 border-edge bg-surface shadow-sticker",
        "transition-[background-color,scale] duration-(--yay-duration-quick) ease-pop hover:bg-accent hover:text-on-accent active:scale-95",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M9 4v16" />
      </svg>
    </button>
  );
}

/** The page area beside the sidebar. Renders `<main>`; pass `as="div"` when it sits inside another page's main (a demo, an embed). */
export function SidebarInset({ className, as: Tag = "main", ...props }: React.ComponentProps<"main"> & { as?: "main" | "div" }) {
  return <Tag data-slot="sidebar-inset" className={cn("flex min-w-0 flex-1 flex-col", className)} {...(props as React.ComponentProps<"div">)} />;
}
