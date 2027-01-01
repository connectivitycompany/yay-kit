"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";
import { skillGroups, skillInstall, type Skill } from "@/lib/skills";
import { InstallCommand } from "./install-command";

const skills: readonly Skill[] = skillGroups.flatMap((group) => [...group.skills]);

/** One install line for all the skills, or for the one you pick. */
export const SkillPicker = () => {
  const [slug, setSlug] = useState<Skill["slug"]>();
  const picked = skills.find((skill) => skill.slug === slug);
  const chip = (active: boolean) =>
    cn(
      "min-h-10 rounded-[10px] border-2 px-3 text-sm font-semibold whitespace-nowrap outline-none transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
      active ? "border-fg bg-fg text-canvas" : "border-line bg-surface hover:border-fg-muted/60",
    );
  return (
    <section aria-labelledby="install" className="-mt-4 flex flex-col items-center gap-4">
      <h2 id="install" className="sr-only">Install</h2>
      {/* room for the longest name, so picking one never moves the page */}
      <InstallCommand variant="hero" kind="run" pkg={skillInstall(slug)} className="max-w-full [&>div:last-child]:min-h-28 min-[380px]:[&>div:last-child]:min-h-24 sm:[&>div:last-child]:min-h-32 md:[&>div:last-child]:min-h-24 lg:[&>div:last-child]:min-h-16 sm:w-[56rem]" />
      <div role="group" aria-label="What to install" className="grid w-full max-w-[56rem] grid-cols-2 gap-2 min-[380px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-[auto_repeat(6,minmax(0,1fr))]">
        <button type="button" aria-pressed={!slug} onClick={() => setSlug(undefined)} className={cn(chip(!slug), "col-span-full lg:col-span-1 lg:row-span-2 lg:px-5")}>All twelve</button>
        {skills.map((skill) => (
          <button key={skill.slug} type="button" aria-pressed={skill.slug === slug} onClick={() => setSlug(skill.slug)} className={chip(skill.slug === slug)}>{skill.slug}</button>
        ))}
      </div>
      <p aria-live="polite" className="m-0 min-h-[4.5em] text-center min-[380px]:min-h-[3em] text-fg-muted sm:min-h-[1.5em]">
        {picked ? (
          <>{picked.line} <a href={`#${picked.slug}`} className="whitespace-nowrap rounded-[6px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">See an example</a></>
        ) : "One line installs them all. Only want one? Pick it above."}
      </p>
    </section>
  );
};
