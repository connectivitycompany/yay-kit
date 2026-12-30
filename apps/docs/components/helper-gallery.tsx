"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Button, Input, LinkBox, LinkOverlay, SegmentedControl } from "@yaykit/ui";
import type { CatalogCategory } from "@/lib/catalog";
import { helperAliases, isHook } from "@/lib/helpers";
import { HelperName } from "./helper-name";

const kinds = [
  { value: "all", label: "All" },
  { value: "hooks", label: "Hooks" },
  { value: "functions", label: "Functions" },
];

export const HelperGallery = ({ catalog }: { catalog: CatalogCategory[] }) => {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const words = useDeferredValue(query).toLowerCase().split(/\s+/).filter(Boolean);
  const visible = catalog
    .map((category) => ({
      ...category,
      items: category.items.filter(({ name, slug, description }) => {
        const text = `${name} ${slug} ${description} ${category.title} ${helperAliases[slug]?.join(" ")}`.toLowerCase();
        return (kind === "all" || isHook(name) === (kind === "hooks")) && words.every((word) => text.includes(word));
      }),
    }))
    .filter(({ items }) => items.length);
  const count = visible.reduce((sum, { items }) => sum + items.length, 0);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl aria-label="Kind of helper" value={kind} onValueChange={setKind} options={kinds} />
        <Input type="search" aria-label="Search helpers" placeholder="Search by name or job…" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full sm:max-w-sm" />
        <p role="status" className="m-0 text-sm text-fg-muted sm:ms-auto">{count === 1 ? "1 helper" : `${count} helpers`}</p>
      </div>
      {visible.map(({ id, title, blurb, items }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id={`${id}-title`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{title}</h2>
            <p className="m-0 text-sm text-fg-muted">{blurb}</p>
          </div>
          <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 xl:grid-cols-3">
            {items.map(({ slug, name, description }) => (
              <li key={slug}>
                <LinkBox className="flex h-full flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3.5 transition-colors duration-300 hover:border-fg-muted/60">
                  <LinkOverlay asChild>
                    <Link href={`/helpers/${slug}`} prefetch={false} className="font-mono text-[0.95rem] font-bold"><HelperName name={name} /></Link>
                  </LinkOverlay>
                  <span className="text-sm leading-relaxed text-fg-muted">{description}</span>
                </LinkBox>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {count ? null : (
        <div className="flex flex-col items-center gap-3 rounded-card border-2 border-dashed border-line px-4 py-12 text-center">
          <p className="m-0 text-fg-muted">No helper for “{query.trim()}” yet.</p>
          <Button size="sm" variant="paper" onClick={() => { setQuery(""); setKind("all"); }}>Show all</Button>
        </div>
      )}
    </div>
  );
};
