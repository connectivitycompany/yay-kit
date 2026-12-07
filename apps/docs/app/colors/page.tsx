import type { Metadata } from "next";
import { ColorGenerator } from "@/components/color-generator";
import { ColorsView } from "@/components/colors-view";
import { SiteHeader } from "@/components/site-header";

const description = "YaYKit colours: make a full accessible system from one brand colour, 13 ramps from 25 to 950 with contrast grades, four 2026 palettes, the 2026 colours of the year and the S/S 26 trend colours.";

export const metadata: Metadata = {
  title: "Colors",
  description,
  alternates: { canonical: "/colors" },
  openGraph: { siteName: "YaYKit", type: "website", title: "Colors · YaYKit", description, url: "/colors" },
  twitter: { card: "summary_large_image", title: "Colors · YaYKit", description },
};

export default function ColorsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader wide sticky />
      <main className="isolate mx-auto flex w-full max-w-6xl flex-col gap-14 px-5 pb-24 sm:px-8">
        <header className="flex flex-col gap-4 pt-2">
          <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">Colors</h1>
          <p className="m-0 max-w-[62ch] text-lg leading-relaxed text-fg-muted">
            Make a whole colour system from one colour, or start from thirteen ramps built from this year&apos;s trend colours. Every swatch shows the text colour that reads best on it and its WCAG grade. Click a swatch to copy it.
          </p>
        </header>
        <ColorGenerator />
        <ColorsView />
      </main>
    </div>
  );
}
