"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Input } from "@yaykit/ui";
import { BASE } from "./_lib/config";
import { recipes } from "./_lib/recipes";

const RecipesPage = () => {
  const [q, setQ] = useState("");
  const tags = [...new Set(recipes.flatMap((r) => r.tags))];
  const [tag, setTag] = useState<string | null>(null);
  const shown = recipes.filter((r) => (!tag || r.tags.includes(tag)) && r.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.03em]">What are we cooking?</h1>
        <p className="m-0 text-fg-muted">Simple recipes that scale to however many you're feeding.</p>
      </div>
      <div className="flex flex-col gap-3">
        <label htmlFor="find" className="sr-only">Find a recipe</label>
        <Input id="find" type="search" placeholder="Find a recipe…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)} className="rounded-pill border-2 border-line px-3 py-1 text-sm font-semibold outline-none aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-surface hover:border-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">
              {t}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{shown.length} recipes</p>
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <li key={r.id}>
            <Link href={`${BASE}/${r.id}`} className="group flex h-full flex-col overflow-hidden rounded-card border-2 border-line bg-surface no-underline outline-none transition-[box-shadow] duration-300 hover:shadow-sticker-lift focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
              <span aria-hidden="true" className="grid aspect-[4/3] place-items-center text-7xl" style={{ background: `linear-gradient(135deg, ${r.colors[0]}, ${r.colors[1]})` }}>{r.emoji}</span>
              <span className="flex flex-1 flex-col gap-2 p-4">
                <span className="font-display text-lg font-extrabold">{r.title}</span>
                <span className="text-sm text-fg-muted">{r.minutes} min · {r.level} · serves {r.serves}</span>
                <span className="flex flex-wrap gap-1.5">{r.tags.map((t) => <Badge key={t} variant="paper">{t}</Badge>)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!shown.length ? <p className="m-0 text-center text-fg-muted">Nothing matches. Try another word.</p> : null}
    </main>
  );
};

export default RecipesPage;
