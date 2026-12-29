import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { DocsSidebar } from "@/components/docs-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { sectionCatalog } from "@/lib/sections";

const SectionsLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <div className="mx-auto grid w-full max-w-[90rem] flex-1 gap-10 px-5 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div data-sidebar-scroll="" className="sidebar-scroll sticky top-20 -mx-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain ps-2 pe-4">
          <DocsSidebar catalog={sectionCatalog} base="/sections" label="Sections" allLabel="All sections" />
        </div>
      </aside>
      <main id="main" className="isolate min-w-0 pb-24">
        <MobileNav catalog={sectionCatalog} base="/sections" label="Sections" allLabel="All sections" buttonLabel="Browse sections" />
        {children}
      </main>
    </div>
  </div>
);

export default SectionsLayout;
