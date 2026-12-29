"use client";


import Link from "next/link";
import { NewLabel } from "@/components/new-label";
import { chartGallery } from "@/lib/chart-examples";
import { BlurIn } from "./blur-in";

/** Every chart under the question it answers. */
export const ChartGallery = () => (
  <ul className="m-0 grid list-none gap-x-6 gap-y-12 p-0 lg:grid-cols-2">
    {chartGallery.map((c, i) => (
      <li key={c.answers} className={c.wide ? "lg:col-span-2" : undefined}>
        <BlurIn order={i % 2} className="flex h-full flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{c.answers}</h2>
            <span className="flex items-center gap-2"><Link href={`/primitives/${c.slug}`} prefetch={false} className="rounded-[6px] font-semibold underline decoration-line decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">{c.name}</Link><NewLabel href={`/primitives/${c.slug}`} /></span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center rounded-card border-2 border-line bg-surface p-5 sm:p-7">{c.chart}</div>
        </BlurIn>
      </li>
    ))}
  </ul>
);
