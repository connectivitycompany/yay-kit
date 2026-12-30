"use client";

import { useState, type ReactNode } from "react";
import { Input, NativeSelect, Slider, Switch } from "@yaykit/ui";
import { CodeView } from "./demo-block";

export type Control =
  | { name: string; type: "select"; options: string[]; default: string }
  | { name: string; type: "toggle"; default: boolean }
  | { name: string; type: "text"; default: string }
  | { name: string; type: "range"; min: number; max: number; step?: number; default: number };

export type Values = Record<string, string | number | boolean>;

export interface PlaygroundSpec {
  controls: Control[];
  render: (v: Values) => ReactNode;
  code: (v: Values) => string;
}

export const Playground = ({ spec }: { spec: PlaygroundSpec }) => {
  const [v, setV] = useState<Values>(() => Object.fromEntries(spec.controls.map((c) => [c.name, c.default])));
  const set = (k: string, val: Values[string]) => setV((x) => ({ ...x, [k]: val }));
  // an empty label would leave an empty sticker, so the first text stands in until something is typed
  const shown: Values = Object.fromEntries(spec.controls.map((c) => [c.name, c.type === "text" && !String(v[c.name]).trim() ? c.default : v[c.name]!]));
  return (
    <section id="playground" aria-labelledby="playground-title" className="scroll-mt-6">
      <h2 id="playground-title" className="font-display text-2xl font-extrabold tracking-[-0.03em]">Playground</h2>
      <p className="mt-1.5 text-fg-muted">Change the props on the left; the sticker and its code update live.</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-[16rem_1fr]">
        <div role="group" aria-label="Props" className="flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-4">
          {spec.controls.map((c) => {
            const id = `pg-${c.name}`;
            return (
              <div key={c.name} className="flex flex-col gap-1.5">
                <label htmlFor={id} className="flex items-center justify-between font-mono text-sm font-bold">
                  {c.name}
                  {c.type === "range" ? <span className="font-normal text-fg-muted">{String(v[c.name])}</span> : null}
                </label>
                {c.type === "select" ? (
                  <NativeSelect id={id} value={String(v[c.name])} onChange={(e) => set(c.name, e.target.value)} className="h-9">
                    {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </NativeSelect>
                ) : c.type === "toggle" ? (
                  <Switch id={id} checked={Boolean(v[c.name])} onCheckedChange={(b) => set(c.name, b)} />
                ) : c.type === "text" ? (
                  <Input id={id} placeholder={c.default} value={String(v[c.name])} onChange={(e) => set(c.name, e.target.value)} className="h-9" />
                ) : (
                  <Slider id={id} aria-label={c.name} min={c.min} max={c.max} step={c.step ?? 1} value={[Number(v[c.name])]} onValueChange={(x) => set(c.name, x[0] ?? c.min)} />
                )}
              </div>
            );
          })}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex min-h-48 flex-wrap items-center justify-center gap-5 wrap-break-word [:where(&>*)]:max-w-full rounded-card border-(length:--yay-edge-width) border-edge bg-sunken p-8 shadow-sticker">{spec.render(shown)}</div>
          <CodeView code={spec.code(shown)} />
        </div>
      </div>
    </section>
  );
};
