"use client";

import Link from "next/link";
import { NewLabel } from "@/components/new-label";
import { chartGallery } from "@/lib/chart-examples";
import { BlurIn } from "./blur-in";

const idOf = (group: string) => group.toLowerCase().replaceAll(" ", "-");
const ring = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Every chart under the question it answers. */
export const ChartGallery = () => (
  <div className="flex flex-col gap-20">
    <nav aria-label="Kinds of charts">
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
        {chartGallery.map(({ group, items }) => (
          <li key={group}>
            <a href={`#${idOf(group)}`} className={`flex min-h-10 items-center gap-2 rounded-pill border-2 border-line bg-surface px-4 text-sm font-semibold transition-colors duration-300 hover:border-fg-muted ${ring}`}>
              {group} <span className="tabular-nums text-fg-muted">{items.length}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
    {chartGallery.map(({ group, items }) => (
      <section key={group} aria-labelledby={idOf(group)} className="flex flex-col gap-8">
        <h2 id={idOf(group)} className="m-0 scroll-mt-24 border-b-2 border-line pb-3 font-display text-3xl font-extrabold tracking-[-0.03em]">{group}</h2>
        <ul className="m-0 grid list-none gap-x-6 gap-y-12 p-0 lg:grid-cols-2">
          {items.map(({ slug, name, answers, wide, chart }, i) => (
            <li key={answers} className={wide || items.length === 1 ? "min-w-0 lg:col-span-2" : "min-w-0"}>
              <BlurIn order={i % 2} className="flex h-full flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{answers}</h3>
                  <span className="flex items-center gap-2"><Link href={`/primitives/${slug}`} prefetch={false} className={`rounded-[6px] font-semibold underline decoration-line decoration-2 underline-offset-4 transition-colors duration-300 hover:decoration-primary ${ring}`}>{name}</Link><NewLabel href={`/primitives/${slug}`} /></span>
                </div>
                <div className="min-w-0 flex-1 rounded-card border-2 border-line bg-surface p-5 sm:p-7">{chart}</div>
              </BlurIn>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);
