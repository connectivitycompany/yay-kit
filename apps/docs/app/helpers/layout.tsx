import type { ReactNode } from "react";
import { DocsSidebar } from "@/components/docs-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { SiteHeader } from "@/components/site-header";
import { helperCatalog } from "@/lib/helpers";

const HelpersLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <div className="mx-auto grid w-full max-w-[90rem] flex-1 gap-10 px-5 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div data-sidebar-scroll="" className="sidebar-scroll sticky top-20 -mx-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain ps-2 pe-4">
          <DocsSidebar catalog={helperCatalog} base="/helpers" label="Helpers" allLabel="All helpers" />
        </div>
      </aside>
      <main id="main" className="isolate min-w-0 pb-24">
        <MobileNav catalog={helperCatalog} base="/helpers" label="Helpers" allLabel="All helpers" buttonLabel="Browse helpers" />
        {children}
      </main>
    </div>
  </div>
);

export default HelpersLayout;
