import { SiteHeader } from "@/components/site-header";
import { DocsSidebar } from "@/components/docs-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { templateCatalog } from "@/lib/templates";

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader wide sticky compactSearch />
      <div className="mx-auto grid w-full max-w-[90rem] flex-1 gap-10 px-5 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div data-sidebar-scroll="" className="sidebar-scroll sticky top-20 -mx-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain ps-2 pe-4">
            <DocsSidebar catalog={templateCatalog} base="/templates" label="Templates" allLabel="All templates" />
          </div>
        </aside>
        <main id="main" className="isolate min-w-0 pb-24">
          <MobileNav catalog={templateCatalog} base="/templates" label="Templates" allLabel="All templates" buttonLabel="Browse templates" />
          {children}
        </main>
      </div>
    </div>
  );
}
