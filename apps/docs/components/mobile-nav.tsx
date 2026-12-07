"use client";

import { useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@yaykit/ui";
import type { CatalogCategory } from "@/lib/catalog";
import { DocsSidebar } from "./docs-sidebar";

/** Below lg the sidebar lives in a dialog, opened from a button above the content. */
export function MobileNav({
  catalog,
  base = "/components",
  label = "Components",
  allLabel = "All components",
  buttonLabel = "Browse components",
}: {
  catalog: CatalogCategory[];
  base?: string;
  label?: string;
  allLabel?: string;
  buttonLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-6 lg:hidden">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="paper" size="sm">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
            {buttonLabel}
          </Button>
        </DialogTrigger>
        {/* Like the desktop sidebar: title, filter and "All" stay put; only the list scrolls, inside the padding. */}
        <DialogContent className="max-h-[85dvh] overflow-hidden pb-2 [--sidebar-bg:var(--yay-color-surface)]">
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription className="sr-only">Jump to any page in {label.toLowerCase()}.</DialogDescription>
          <div data-sidebar-scroll="" className="sidebar-scroll -mx-2 -mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain ps-2 pe-4">
            <DocsSidebar catalog={catalog} base={base} label={label} allLabel={allLabel} onNavigate={() => setOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
