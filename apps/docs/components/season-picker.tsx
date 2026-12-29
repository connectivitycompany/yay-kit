"use client";

import { useEffect, useState } from "react";
import { seasons } from "@/lib/looks";
import { setSeason } from "@/lib/season";
import { switchLook } from "@/lib/switch-look";
import { wearStyle } from "@/lib/wear";
import { CodeView } from "./demo-block";

/** Folded away at the end of the page: a season is an extra for a few weeks, not a look to start from. */
export const SeasonPicker = () => {
  const [season, pick] = useState("none");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const read = () => pick(document.documentElement.dataset.season ?? "none");
    read();
    // someone wearing a season should see how to take it off
    if (document.documentElement.dataset.season || window.location.hash === "#seasons-title") setOpen(true);
    window.addEventListener("yay-season", read);
    window.addEventListener("yay-look", read);
    return () => {
      window.removeEventListener("yay-season", read);
      window.removeEventListener("yay-look", read);
    };
  }, []);
  const choose = (id: string) => {
    pick(id);
    switchLook(() => {
      if (id !== "none") wearStyle(null);
      setSeason(id === "none" ? null : id);
    });
  };
  const options = [{ id: "none", label: "None", blurb: "Your own palette.", light: null }, ...Object.entries(seasons).map(([id, s]) => ({ id, ...s }))];
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="group rounded-card border-2 border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card p-5 outline-none hover:bg-fg/3 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
        <span className="flex flex-col gap-1">
          <h2 id="seasons-title" className="m-0 font-display text-xl font-extrabold">Seasonal colours</h2>
          <span className="text-fg-muted">Five temporary palettes for a sale, a holiday or a launch.</span>
        </span>
        <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-fg-muted transition-[rotate] duration-300 group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <div className="flex flex-col gap-5 p-5 pt-1">
        <fieldset className="m-0 grid gap-x-6 gap-y-1 border-0 p-0 sm:grid-cols-2">
          <legend className="sr-only">Season</legend>
          {options.map(({ id, label, blurb, light }) => (
            <label key={id} className="flex cursor-pointer items-center gap-3 rounded-[12px] border-2 border-transparent px-3 py-2.5 hover:bg-fg/5 has-[:checked]:border-fg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
              <input type="radio" name="season" value={id} checked={season === id} onChange={() => choose(id)} className="sr-only" />
              <span aria-hidden="true" className="flex w-14 shrink-0 gap-1">{(light ? [light.primary, light.accent, light.success] : ["transparent"]).map((c) => <span key={c} className="size-4 rounded-full border border-fg/20" style={{ background: c }} />)}</span>
              <span className="flex flex-col"><span className="font-semibold leading-tight">{label}</span><span className="text-sm leading-snug text-fg-muted">{blurb}</span></span>
            </label>
          ))}
        </fieldset>
        <CodeView code={`/* once, in your CSS */\n@import "@yaykit/tokens/themes.css";\n\n<!-- then on your page -->\n<html data-season="${season === "none" ? "winter" : season}">`} />
      </div>
    </details>
  );
};
