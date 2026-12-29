import type { CSSProperties } from "react";
import { Button, PaperSea } from "@yaykit/ui";

/* An opening above a paper sea. The boat follows the pointer. */
const PaperHarbour = () => (
  <section className="relative isolate flex min-h-[50rem] flex-col overflow-hidden bg-[#d8ebef] px-5 pt-14 text-[#17333d] sm:px-12 sm:pt-20" style={{ "--yay-color-primary": "#2b7a90", "--yay-color-accent": "#f0a93b" } as CSSProperties}>
    <PaperSea horizon={0.64} className="absolute inset-0 -z-1" />
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="m-0 max-w-[12ch] font-display text-[clamp(2.75rem,8vw,6.500rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">Out by nine, home by tea</h1>
      <p className="m-0 mt-5 max-w-[36ch] text-xl">Small boats to four small islands, every day that the sea lets us.</p>
      <Button asChild size="lg" className="mt-7 bg-[#17333d] text-white hover:bg-[#28505e]"><a href="#sailings">See today&apos;s sailings</a></Button>
    </div>
  </section>
);

export default PaperHarbour;
