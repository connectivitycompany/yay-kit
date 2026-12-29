"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { Alert, AlertDescription, AlertTitle, Badge, Button, Card, Field, Input, Progress, Switch } from "@yaykit/ui";
import { colourBlindness, readability, sixDigits, smallestFix } from "@/lib/colour-checks";
import type { Palette, Role } from "@/lib/looks";
import { quietColours } from "@/lib/own-colours";

const groups: { title: string; roles: [Role, string][] }[] = [
  { title: "Page", roles: [["canvas", "Page"], ["surface", "Cards"], ["fg", "Text"], ["fg-muted", "Quiet text"]] },
  { title: "Main button", roles: [["primary", "Button"], ["on-primary", "Its text"]] },
  { title: "Accent", roles: [["accent", "Accent"], ["on-accent", "Its text"]] },
  { title: "Success", roles: [["success", "Success"], ["on-success", "Its text"]] },
];
const names: Partial<Record<Role, string>> = { primary: "main button", accent: "accent", success: "success" };
const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

const HexInput = ({ value, label, onValue }: { value: string; label: string; onValue: (hex: string) => void }) => {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <input
      value={draft}
      aria-label={label}
      spellCheck={false}
      autoComplete="off"
      maxLength={7}
      onChange={({ target }) => {
        setDraft(target.value);
        // a short code like #fff waits for blur, so it can't jump ahead of someone typing six digits
        const hex = target.value.replace("#", "").length === 6 ? sixDigits(target.value) : null;
        if (hex) onValue(hex);
      }}
      onBlur={() => {
        const hex = sixDigits(draft);
        if (hex && hex !== value) onValue(hex);
        else setDraft(value);
      }}
      className={`h-9 w-[5.75rem] shrink-0 rounded-[8px] border-2 border-line bg-surface px-2 font-mono text-[0.8125rem] text-fg outline-none hover:border-fg-muted/60 focus:border-fg`}
    />
  );
};

const ColourRow = ({ role, name, group, value, before, onValue }: { role: Role; name: string; group: string; value: string; before: string; onValue: (hex: string) => void }) => {
  const changed = value !== before;
  const full = name === "Its text" ? `${group} text` : name;
  return (
    <li className="flex items-center gap-3 py-1.5" data-changed={changed || undefined}>
      <span className="relative flex h-10 w-14 shrink-0 overflow-hidden rounded-[9px] border-2 border-line has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
        <span aria-hidden="true" className="flex-1" style={{ background: value }} />
        <input type="color" value={value} aria-label={`${full} colour`} onChange={({ target }) => onValue(target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-[0.9375rem] font-semibold">{name}</span>
        <span className="flex items-center gap-1.5 font-mono text-xs text-fg-muted">
          {changed ? <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-fg-muted/60" style={{ background: before }} /> : null}
          <span className="truncate">{changed ? `was ${before}` : role}</span>
        </span>
      </span>
      <HexInput value={value} label={`${full} hex code`} onValue={onValue} />
      <button type="button" disabled={!changed} aria-label={`Put ${full} back to ${before}`} title="Put it back" onClick={() => onValue(before)} className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-[8px] text-fg-muted hover:bg-sunken hover:text-fg disabled:invisible ${focusRing}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
      </button>
    </li>
  );
};

/** A small screen that uses every colour in the list. */
const Preview = ({ colours }: { colours: Palette }) => (
  <div data-theme="light" data-preview="" style={{ ...Object.fromEntries(Object.entries(colours).map(([role, hex]) => [`--yay-color-${role}`, hex])), ...quietColours } as CSSProperties} className="flex flex-col gap-4 rounded-card border-2 border-line bg-canvas p-4 text-fg sm:gap-5 sm:p-6">
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <Button size="sm">Send report</Button>
      <Button size="sm" variant="paper" className="max-sm:hidden">Cancel</Button>
      <Badge variant="sunny">Draft</Badge>
      <Badge variant="mint">Paid</Badge>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="gap-3 max-sm:p-4 sm:gap-4">
        <div className="flex items-baseline justify-between gap-3"><h3 className="m-0 font-display text-xl font-extrabold">March report</h3><span className="text-sm text-fg-muted">Due Friday</span></div>
        <p className="m-0 text-sm text-fg-muted">Sales are up 12% on last month.</p>
        <Progress value={64} aria-label="Report finished" />
        <label className="flex items-center justify-between gap-2 text-sm font-semibold max-sm:hidden">Share with the team <Switch defaultChecked /></label>
      </Card>
      <div className="flex flex-col gap-3 max-sm:hidden">
        <Field label="Work email"><Input placeholder="you@example.com" /></Field>
        <Alert tone="success" className="[&>span:first-child]:hidden"><AlertTitle>Invoice paid</AlertTitle><AlertDescription>€1,240 arrived this morning.</AlertDescription></Alert>
      </div>
    </div>
    <p className="m-0 text-sm max-sm:hidden">Text on the page, <span className="text-fg-muted">and quiet text beside it.</span></p>
  </div>
);

const Checks = ({ colours, onFix }: { colours: Palette; onFix: (role: Role, hex: string) => void }) => {
  const reads = readability(colours);
  const blind = colourBlindness(colours);
  const hard = reads.filter(({ ok }) => !ok);
  const close = blind.filter(({ worst }) => worst < 6);
  const total = hard.length + close.length;
  const row = "flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t-2 border-line py-2.5 text-sm";
  const sample = (a: string, b: string) => <span aria-hidden="true" className="grid h-7 w-10 shrink-0 place-items-center rounded-[6px] text-xs font-bold ring-1 ring-line" style={{ background: b, color: a }}>Aa</span>;
  const duo = (a: string, b: string) => <span aria-hidden="true" className="flex h-7 w-10 shrink-0 overflow-hidden rounded-[6px] ring-1 ring-line"><span className="flex-1" style={{ background: a }} /><span className="flex-1" style={{ background: b }} /></span>;
  return (
    <section aria-labelledby="checks-title">
      <h3 id="checks-title" className="m-0 pb-2.5 font-display text-lg font-extrabold" aria-live="polite">
        {total ? `${total} ${total === 1 ? "thing" : "things"} to fix` : "Easy to read, and safe for colour-blind people"}
      </h3>
      <ul className="m-0 list-none p-0">
        {hard.map(({ label, ink, ground, min, ratio }) => {
          const fix = smallestFix(colours, ink, ground, min);
          return (
            <li key={label} className={row}>
              {sample(colours[ink], colours[ground])}
              <span className="min-w-[9rem] flex-1 font-semibold">{label}</span>
              <span className="font-mono text-xs tabular-nums text-fg-muted">{ratio.toFixed(1)}:1</span>
              <span className="font-semibold text-danger">Needs {min}</span>
              {fix ? <Button size="sm" variant="paper" aria-label={`Fix ${label.toLowerCase()}`} onClick={() => onFix(fix.role, fix.hex)}><span aria-hidden="true" className="size-4 rounded-[4px] ring-1 ring-line" style={{ background: fix.hex }} />Fix</Button> : null}
            </li>
          );
        })}
        {close.map(({ a, b }) => (
          <li key={a + b} className={row}>
            {duo(colours[a], colours[b])}
            <span className="min-w-[9rem] flex-1 font-semibold">{`The ${names[a]} and ${names[b]} colours look alike to colour-blind people`}</span>
            <span className="font-semibold text-danger">Too close</span>
            <span className="basis-full text-fg-muted">Make one of them clearly lighter or darker.</span>
          </li>
        ))}
      </ul>
      <details className="group border-t-2 border-line text-sm">
        <summary className={`flex cursor-pointer list-none items-center justify-between gap-3 rounded-[6px] py-2.5 font-semibold text-fg-muted hover:text-fg ${focusRing}`}>
          All {reads.length + blind.length} checks
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
        <ul className="m-0 list-none p-0">
          {reads.map(({ label, ink, ground, ratio, min, ok }) => (
            <li key={label} className={row}>
              {sample(colours[ink], colours[ground])}
              <span className="flex-1">{label}</span>
              <span className="font-mono text-xs tabular-nums text-fg-muted">{ratio.toFixed(1)}:1</span>
              <span className={ok ? "font-semibold" : "font-semibold text-danger"}>{ok ? "Pass" : `Under ${min}`}</span>
            </li>
          ))}
          {blind.map(({ a, b, worst }) => (
            <li key={a + b} className={row}>
              {duo(colours[a], colours[b])}
              <span className="flex-1">{`Colour-blind: ${names[a]} and ${names[b]}`}</span>
              <span className={worst >= 6 ? "font-semibold" : "font-semibold text-danger"}>{worst >= 8 ? "Clear" : worst >= 6 ? "Close" : "Alike"}</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
};

export interface OwnColoursEditorProps {
  colours: Palette;
  before: Palette;
  /** What the colours started from, e.g. "Cobalt". */
  from: string;
  onSite: boolean;
  onColour: (role: Role, hex: string) => void;
  onReset: () => void;
  onSiteChange: (on: boolean) => void;
}

/** Change colours one by one: each row remembers the old colour, and the preview flips between before and after. */
export const OwnColoursEditor = ({ colours, before, from, onSite, onColour, onReset, onSiteChange }: OwnColoursEditorProps) => {
  const [showBefore, setShowBefore] = useState(false);
  const title = useId();
  const changes = (Object.keys(colours) as Role[]).filter((role) => colours[role] !== before[role]).length;
  const past = showBefore && changes > 0;
  const change = (role: Role, hex: string) => {
    setShowBefore(false);
    onColour(role, hex);
  };
  return (
    <section aria-labelledby={title} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex flex-col gap-1">
          <h2 id={title} className="m-0 font-display text-2xl font-extrabold">Your own colours</h2>
          <p className="m-0 text-fg-muted" aria-live="polite">{changes ? `${changes} ${changes === 1 ? "colour" : "colours"} changed from ${from}.` : `Starting from ${from}. Click a colour to change it.`}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" disabled={!changes} onClick={onReset}>Start again</Button>
          {onSite ? (
            // fixed colours: this must stay readable whatever the site is wearing
            <Button size="sm" variant="paper" className="ring-1 ring-black/30" style={{ background: "#ffffff", color: "#111111" }} onClick={() => onSiteChange(false)}>Take off the site</Button>
          ) : (
            <Button size="sm" disabled={!changes} onClick={() => onSiteChange(true)}>Use on the whole site</Button>
          )}
        </div>
      </div>

      <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[23rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div className="z-10 flex flex-col gap-3 bg-canvas max-lg:sticky max-lg:top-16 max-lg:py-3 lg:col-start-2">
          <div role="group" aria-label="Preview" className="flex w-fit gap-1 rounded-[10px] bg-sunken p-1">
            {([["Before", true], ["After", false]] as const).map(([label, value]) => (
              <button key={label} type="button" aria-pressed={past === value} disabled={!changes} onClick={() => setShowBefore(value)} className={`cursor-pointer rounded-[7px] px-3.5 py-1 text-sm font-semibold text-fg-muted enabled:hover:text-fg enabled:aria-pressed:bg-surface enabled:aria-pressed:text-fg enabled:aria-pressed:shadow-[0_1px_3px_rgb(0_0_0/0.16)] disabled:cursor-default ${focusRing}`}>{label}</button>
            ))}
          </div>
          <Preview colours={past ? before : colours} />
        </div>
        <div className="flex flex-col gap-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {groups.map(({ title: group, roles }) => (
            <div key={group} role="group" aria-label={group}>
              <h3 className="m-0 border-b-2 border-line pb-1.5 text-sm font-semibold text-fg-muted">{group}</h3>
              <ul className="m-0 list-none p-0 pt-1">
                {roles.map(([role, name]) => <ColourRow key={role} role={role} name={name} group={group} value={colours[role]} before={before[role]} onValue={(hex) => change(role, hex)} />)}
              </ul>
            </div>
          ))}
        </div>
        <div className="lg:col-start-2"><Checks colours={colours} onFix={change} /></div>
      </div>
    </section>
  );
};
