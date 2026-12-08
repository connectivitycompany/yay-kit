"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Carousel, NumberInput, RadioCard, RadioCardGroup, Rating, toast } from "@yaykit/ui";
import { useCart } from "./cart";
import { BASE, money } from "./config";
import { artFor, finishes, unitPrice, type Product } from "./products";


export const ProductDetail = ({ product: p }: { product: Product }) => {
  const cart = useCart();
  const [finish, setFinish] = useState("holo");
  const [qty, setQty] = useState(1);
  const unit = unitPrice(p, finish);

  return (
    <div className="flex flex-col gap-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href={BASE}>Shop</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{p.name}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="grid gap-10 md:grid-cols-2">
        <Carousel label={`${p.name} pictures`}>
          {[0, 1, 2].map((v) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={v} src={artFor(p, v)} alt={`${p.name}, view ${v + 1}`} width={600} height={600} className="block aspect-square w-full rounded-card border-[5px] border-edge shadow-sticker" />
          ))}
        </Carousel>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            {p.isNew ? <Badge variant="sunny" tilt="left" className="self-start">New</Badge> : null}
            <h1 className="m-0 font-display text-[clamp(2.25rem,4.5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{p.name}</h1>
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <Rating value={p.rating} readOnly size="sm" /> {p.rating} · {p.reviews} reviews
            </div>
          </div>
          <p className="m-0 text-lg leading-relaxed text-fg-muted">{p.blurb}</p>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 font-display font-extrabold">Finish</legend>
            <RadioCardGroup value={finish} onValueChange={setFinish} className="grid-cols-3">
              {finishes.map((f) => (
                <RadioCard key={f.value} value={f.value} title={f.title} description={f.description} meta={f.extra ? `+${money.format(f.extra)}` : undefined} />
              ))}
            </RadioCardGroup>
          </fieldset>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1.5 font-display font-extrabold">
              Quantity
              <NumberInput value={qty} min={1} max={99} onValueChange={(v) => setQty(v ?? 1)} className="w-36" />
            </label>
            <p className="m-0 font-display text-3xl font-extrabold tabular-nums" aria-live="polite">{money.format(unit * qty)}</p>
          </div>
          <Button
            size="lg"
            onClick={() => {
              cart.add({ id: p.id, finish, qty });
              toast.success(`${qty} × ${p.name} added`, { action: { label: "View cart", onClick: () => cart.setOpen(true) } });
            }}
          >
            Add to cart
          </Button>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-fg-muted">
            <li>✓ Ships in 3 days</li>
            <li>✓ Free reprint if anything&apos;s off</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
