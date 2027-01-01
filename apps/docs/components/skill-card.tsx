"use client";

import { useState } from "react";
import { ClipboardButton, cn, SegmentedControl } from "@yaykit/ui";
import { skillInstall, skillPage, type Skill } from "@/lib/skills";
import { useRunner } from "./install-command";
import { Pin, skillExamples } from "./skill-examples";

const sides = [{ value: "before", label: "Before" }, { value: "after", label: "After" }];

/** One skill and what it changes: both sides next to each other on a desktop, one at a time on smaller screens. */
export const SkillCard = ({ skill: { slug, line, body, ask } }: { skill: Skill }) => {
  const [side, setSide] = useState("after");
  const runner = useRunner();
  const { alt, ...example } = skillExamples[slug];
  const command = `${runner} ${skillInstall(slug)}`;
  return (
    <article aria-labelledby={`${slug}-name`} className="grid h-full min-w-0 grid-rows-[auto_1fr] overflow-hidden rounded-card border-2 border-line bg-surface lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:grid-rows-1">
      <div className="flex min-w-0 flex-col gap-4 bg-sunken p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <span className="text-sm text-fg-muted">Example</span>
          <SegmentedControl size="sm" aria-label={`Example for ${slug}`} options={sides} value={side} onValueChange={setSide} />
        </div>
        <p className="sr-only">{alt}</p>
        {/* below a desktop both sides share one cell, so switching never changes the height */}
        <div className="grid flex-1 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-x-4 lg:gap-y-3">
          {(["before", "after"] as const).map((name) => {
            const { picture, notes } = example[name];
            return (
              <div
                key={name}
                data-side={name}
                className={cn(
                  "group/side col-start-1 row-start-1 flex min-w-0 flex-col gap-3 transition-[opacity,visibility] duration-300 motion-reduce:transition-none lg:visible lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:opacity-100",
                  side === name ? "opacity-100" : "invisible opacity-0",
                  name === "after" && "lg:col-start-2",
                )}
              >
                <span className="hidden font-display font-extrabold lg:block">{name === "before" ? "Before" : "After"}</span>
                <div aria-hidden="true" className="flex flex-1 items-start rounded-[16px] border-2 border-line bg-surface p-5 *:min-w-0">{picture}</div>
                <ol className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                  {notes.map((note, i) => (
                    <li key={note} className="flex items-start gap-2"><Pin n={i + 1} /><span>{note}</span></li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <h3 id={`${slug}-name`} className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{slug}</h3>
        <p className="m-0 font-semibold">{line}</p>
        <p className="m-0 text-fg-muted">{body}</p>
        <p className="m-0 text-sm text-fg-muted">Ask: “{ask}”</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
          <ClipboardButton value={command} size="sm" aria-label={`Copy install line for ${slug}`} className="shrink-0">Copy install line</ClipboardButton>
          <a href={skillPage(slug)} target="_blank" rel="noreferrer" className="w-fit rounded-[6px] font-semibold underline decoration-primary decoration-2 underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">Read it on GitHub<span className="sr-only">: {slug} (opens in a new tab)</span></a>
        </div>
      </div>
    </article>
  );
};
