"use client";

import { useEffect, useState } from "react";
import { seasons } from "@/lib/looks";
import { setSeason } from "@/lib/season";
import { switchLook } from "@/lib/switch-look";
import { CodeView } from "./demo-block";

export const SeasonPicker = () => {
  const [season, pick] = useState("none");
  useEffect(() => {
    const read = () => pick(document.documentElement.dataset.season ?? "none");
    read();
    window.addEventListener("yay-season", read);
    return () => window.removeEventListener("yay-season", read);
  }, []);
  const choose = (id: string) => {
    pick(id);
    switchLook(() => setSeason(id === "none" ? null : id));
  };
  const options = [{ id: "none", label: "No season", blurb: "Just your palette.", light: null }, ...Object.entries(seasons).map(([id, s]) => ({ id, ...s }))];
  return (
    <section aria-labelledby="seasons-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="seasons-title" className="m-0 font-display text-2xl font-extrabold">Dress it for a season</h2>
        <p className="m-0 max-w-[60ch] text-fg-muted">One setting changes the colours and lets something drift behind the page. Pick one to see it on this site.</p>
      </div>
      <fieldset className="m-0 grid gap-3 border-0 p-0 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="sr-only">Season</legend>
        {options.map((o) => (
          <label key={o.id} className="flex cursor-pointer items-center gap-4 rounded-[18px] border-2 border-line bg-surface p-3 hover:border-fg-muted/60 has-[:checked]:border-fg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
            <input type="radio" name="season" value={o.id} checked={season === o.id} onChange={() => choose(o.id)} className="sr-only" />
            <span aria-hidden="true" className="grid h-14 w-20 shrink-0 grid-cols-3 items-end gap-1 overflow-hidden rounded-[10px] border-2 border-line px-1.5 pt-3" style={o.light ? { background: o.light.canvas } : undefined}>
              {o.light ? [o.light.primary, o.light.accent, o.light.success].map((c, i) => <span key={c} className="rounded-t-[4px]" style={{ background: c, height: [36, 26, 18][i] }} />) : null}
            </span>
            <span className="flex flex-col">
              <span className="font-display text-lg font-extrabold leading-tight">{o.label}</span>
              <span className="text-sm leading-snug text-fg-muted">{o.blurb}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <CodeView code={`/* once, in your CSS */\n@import "@yaykit/tokens/themes.css";\n\n<!-- then on your page -->\n<html data-season="${season === "none" ? "winter" : season}">`} />
    </section>
  );
};
