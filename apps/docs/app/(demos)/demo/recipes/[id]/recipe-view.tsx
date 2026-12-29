"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Card, ClientOnly, CommentThread, IngredientList, Poll, ReviewSummary, Skeleton, addReply, type Comment } from "@yaykit/ui";
import { BASE } from "../_lib/config";
import { recipes } from "../_lib/recipes";

const me = { name: "You", initials: "ME", tone: "sunny" as const };

export const RecipeView = ({ id }: { id: string }) => {
  const r = recipes.find((x) => x.id === id)!;
  const [comments, setComments] = useState<Comment[]>(r.comments);
  const [done, setDone] = useState<number[]>([]);
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link href={BASE || "/"} className="self-start text-sm font-semibold underline underline-offset-4">← All recipes</Link>
      <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div aria-hidden="true" className="grid aspect-[4/3] place-items-center rounded-card border-2 border-line text-8xl" style={{ background: `linear-gradient(135deg, ${r.colors[0]}, ${r.colors[1]})` }}>{r.emoji}</div>
        <div className="flex flex-col gap-3">
          <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.03em]">{r.title}</h1>
          <p className="m-0 text-lg">{r.intro}</p>
          <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2">
            {[["Time", `${r.minutes} min`], ["Level", r.level], ["Serves", String(r.serves)]].map(([k, v]) => (
              <div key={k}><dt className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{k}</dt><dd className="m-0 font-semibold">{v}</dd></div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-1.5">{r.tags.map((t) => <Badge key={t} variant="paper">{t}</Badge>)}</div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-start">
        <Card className="p-5 md:sticky md:top-4"><h2 className="sr-only">Ingredients</h2><IngredientList ingredients={r.ingredients} servings={r.serves} /></Card>
        <section aria-labelledby="method" className="flex flex-col gap-3">
          <h2 id="method" className="m-0 font-display text-2xl font-extrabold">Method</h2>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {r.steps.map((s, i) => {
              const on = done.includes(i);
              return (
                <li key={i}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]))}
                    className="flex w-full gap-3 rounded-card border-2 border-line bg-surface p-4 text-start outline-none hover:border-fg aria-pressed:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors"
                  >
                    <span aria-hidden="true" className={on ? "grid size-8 shrink-0 place-items-center rounded-full bg-success font-bold text-on-success" : "grid size-8 shrink-0 place-items-center rounded-full bg-primary font-display font-extrabold text-on-primary"}>{on ? "✓" : i + 1}</span>
                    <span className={on ? "text-fg-muted line-through" : ""}><span className="sr-only">Step {i + 1}:</span>{" "}{s}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="m-0 text-sm text-fg-muted">Tap a step when it's done.</p>
        </section>
      </div>

      <section aria-labelledby="ratings" className="flex flex-col gap-3">
        <h2 id="ratings" className="m-0 font-display text-2xl font-extrabold">Ratings</h2>
        <Card className="p-5">
          <ReviewSummary
            title={`Ratings for ${r.title}`}
            counts={r.ratings}
          />
        </Card>
      </section>

      <Poll
        question="How did it turn out?"
        options={[{ id: "great", label: "Great, I'll make it again", votes: 41 }, { id: "ok", label: "Fine, needed tweaks", votes: 9 }, { id: "nope", label: "Didn't work for me", votes: 2 }]}
      />

      <ClientOnly fallback={<Skeleton className="h-40 rounded-card" />}>
        <CommentThread
          comments={comments}
          onReply={(parent, text) => setComments((c) => addReply(c, parent, { id: `n${Date.now()}`, author: me, at: new Date(), text }))}
        />
      </ClientOnly>
    </main>
  );
};
