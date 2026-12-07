import { ProductGrid } from "./_lib/grid";

export default function ShopHome() {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col items-start gap-3 rounded-card border-[5px] border-edge bg-accent px-6 py-10 text-on-accent shadow-sticker-lift sm:px-10 md:-rotate-[0.4deg]">
        <h1 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-balance">Stickers for every lid, bottle and planner.</h1>
        <p className="m-0 max-w-[48ch] text-lg">Free shipping over $25. Every pack is die-cut with a thick white edge.</p>
      </section>
      <ProductGrid />
    </div>
  );
}
