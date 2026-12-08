"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, LinkBox, LinkOverlay, NativeSelect, Rating, SegmentedControl } from "@yaykit/ui";
import { BASE, money } from "./config";
import { artFor, categories, products } from "./products";

export const ProductGrid = () => {
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("popular");
  const shown = useMemo(() => {
    const list = cat === "all" ? products : products.filter((p) => p.category === cat);
    return [...list].sort((a, b) => (sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : b.reviews - a.reviews));
  }, [cat, sort]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl aria-label="Category" value={cat} onValueChange={setCat} options={[{ value: "all", label: "All" }, ...categories.map((c) => ({ value: c, label: c }))]} />
        <label className="flex items-center gap-2 text-sm font-semibold">
          Sort
          <NativeSelect value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 w-44">
            <option value="popular">Most popular</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </NativeSelect>
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} products</p>
      <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.id}>
            <LinkBox className={`group flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[translate,rotate,box-shadow] duration-(--yay-duration-base) ease-pop hover:-translate-y-1 hover:shadow-sticker-lift motion-reduce:hover:translate-y-0 ${i % 2 ? "hover:rotate-1" : "hover:-rotate-1"}`}>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artFor(p)} alt="" width={600} height={600} className="block aspect-square w-full" />
                {p.isNew ? <Badge variant="sunny" tilt="right" className="absolute end-3 top-3">New</Badge> : null}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <LinkOverlay asChild>
                  <Link href={`${BASE}/product/${p.id}`} className="font-display text-lg font-extrabold">{p.name}</Link>
                </LinkOverlay>
                <div className="flex items-center gap-2 text-xs text-fg-muted">
                  <Rating value={p.rating} readOnly size="sm" /> {p.reviews}
                </div>
                <p className="m-0 mt-auto font-display text-xl font-extrabold tabular-nums">{money.format(p.price)}</p>
              </div>
            </LinkBox>
          </li>
        ))}
      </ul>
    </div>
  );
};
