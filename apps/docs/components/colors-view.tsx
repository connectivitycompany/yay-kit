"use client";

import { switchLook } from "@/lib/switch-look";
import { useEffect, useState } from "react";
import { Button, toast } from "@yaykit/ui";
import { setSeason } from "@/lib/season";
import { bestText, coloursOfTheYear, palettes2026, ramps, trendGroups, type PaletteRoles } from "@/lib/colors";

const PALETTE_KEY = "yay-palette";
const SITE_DEFAULT = "sage";

const copy = (text: string, what: string) => {
  navigator.clipboard?.writeText(text).then(
    () => toast.success(`Copied ${what}`),
    () => toast.danger("Couldn't copy — select the text instead."),
  );
};

const Swatch = ({ hex, step, cls }: { hex: string; step: number; cls: string }) => {
  const t = bestText(hex);
  const shown = `${t.grade ? `${t.grade === "AA large" ? "AA·L" : t.grade} ` : ""}${t.ratio.toFixed(2)}`;
  return (
    <li className="min-w-[4.75rem] flex-1">
      <button
        type="button"
        onClick={() => copy(hex, `${cls} (${hex})`)}
        title={`${cls} · ${hex}`}
        className="relative flex w-full flex-col overflow-hidden rounded-[calc(12px*var(--yay-radius-scale,1))] border-2 border-line bg-surface text-start outline-none transition-[box-shadow] duration-200 hover:shadow-sticker-lift focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span className="flex h-14 items-start justify-start p-1.5 text-[11px] font-bold tabular-nums" style={{ background: hex, color: t.on }}>
          {shown}<span className="sr-only"> contrast with {t.on === "#ffffff" ? "white" : "dark"} text, </span>
        </span>
        <span className="flex flex-col px-1.5 py-1 text-[11px] leading-tight">
          <span className="font-bold">{step} </span>
          <span className="font-mono text-fg-muted">{hex}<span className="sr-only">. Copy</span></span>
        </span>
      </button>
    </li>
  );
};

const PalettePreview = ({ id, name, blurb, roles, mode, active, onUse }: { id: string; name: string; blurb: string; roles: PaletteRoles; mode: "light" | "dark"; active: boolean; onUse: () => void }) => {
  const r = roles;
  return (
    <li className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 rounded-card border-2 p-4" style={{ background: r.canvas, borderColor: r.line, color: r.fg }}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-lg font-extrabold">{name}</span>
          <span className="rounded-pill px-2 py-0.5 text-xs font-bold" style={{ background: r.accent, color: r.on_accent }}>New</span>
        </div>
        <div className="flex flex-col gap-2 rounded-[14px] border-2 p-3" style={{ background: r.surface, borderColor: r.line }}>
          <span className="text-sm font-semibold">Order #1042</span>
          <span className="text-sm" style={{ color: r.muted }}>2 × Holo fox · ready at 5 pm</span>
          <span className="flex flex-wrap gap-1.5 text-xs font-bold">
            <span className="rounded-pill px-2 py-0.5" style={{ background: r.success, color: r.on_success }}>✓ Paid</span>
            <span className="rounded-pill px-2 py-0.5" style={{ background: r.danger, color: r.on_danger }}>! Late</span>
            <span className="rounded-pill px-2 py-0.5" style={{ background: r.sunken, color: r.fg }}>Draft</span>
          </span>
        </div>
        <span className="flex gap-2">
          <span className="rounded-pill px-3 py-1.5 text-sm font-bold" style={{ background: r.primary, color: r.on_primary }}>Primary</span>
          <span className="rounded-pill border-2 px-3 py-1.5 text-sm font-bold" style={{ borderColor: r.line, background: r.surface }}>Secondary</span>
        </span>
        <span className="flex gap-1" aria-hidden="true">
          {(["canvas", "surface", "sunken", "line", "fg", "muted", "primary", "accent", "success", "danger", "focus"] as const).map((k) => (
            <span key={k} title={`${k} ${r[k]}`} className="h-4 flex-1 rounded-[4px] border" style={{ background: r[k], borderColor: r.line }} />
          ))}
        </span>
      </div>
      <p className="m-0 text-sm text-fg-muted">{blurb}{mode === "dark" ? " (dark)" : ""}</p>
      <Button size="sm" variant={active ? "paper" : "solid"} disabled={active} onClick={onUse} className="self-start">
        {active ? "On this site now" : `Use ${name} on this site`}
      </Button>
      <span className="sr-only">{id}</span>
    </li>
  );
};

export const ColorsView = () => {
  const [site, setSite] = useState(SITE_DEFAULT);
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PALETTE_KEY);
      setSite(saved ?? SITE_DEFAULT);
    } catch {
    }
    setMode(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const use = (id: string) => {
    try {
      if (id === SITE_DEFAULT) localStorage.removeItem(PALETTE_KEY);
      else localStorage.setItem(PALETTE_KEY, id);
    } catch {
    }
    switchLook(() => {
      setSeason(null);
      document.documentElement.dataset.palette = id;
    });
    setSite(id);
    toast.success(`${palettes2026.find((p) => p.id === id)?.name} is now on the whole site`);
  };

  return (
    <>
      <section aria-labelledby="coty" className="flex flex-col gap-5">
        <h2 id="coty" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">2026 colours of the year</h2>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {coloursOfTheYear.map((c) => (
            <li key={c.name}>
              <button type="button" onClick={() => copy(c.hex, `${c.name} (${c.hex})`)} className="flex w-full flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-start outline-none transition-[box-shadow] duration-200 hover:shadow-sticker-lift focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                <span aria-hidden="true" className="h-36 border-b-2 border-line" style={{ background: c.hex }} />
                <span className="flex flex-col gap-1 p-4">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{c.by}</span>
                  <span className="font-display text-2xl font-extrabold">{c.name}</span>
                  <span className="font-mono text-sm">{c.code} · {c.hex}</span>
                  <span className="text-sm text-fg-muted">{c.note}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="palettes" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="palettes" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">2026 palettes</h2>
            <p className="m-0 mt-1 max-w-[60ch] text-fg-muted">Ready-made themes from these colours. Every text and background pair passes WCAG AA in light and dark.</p>
          </div>
          <div role="group" aria-label="Preview in" className="flex gap-1 rounded-pill bg-sunken p-1">
            {(["light", "dark"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className="rounded-pill px-3 py-1 text-sm font-semibold capitalize outline-none aria-pressed:bg-surface aria-pressed:shadow-sticker focus-visible:outline-2 focus-visible:outline-focus">
                {m}
              </button>
            ))}
          </div>
        </div>
        <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {palettes2026.map((p) => (
            <PalettePreview key={p.id} id={p.id} name={p.name} blurb={p.blurb} roles={p[mode]} mode={mode} active={site === p.id} onUse={() => use(p.id)} />
          ))}
        </ul>
        <p className="m-0 text-sm text-fg-muted">
          In your app: <code className="font-mono">@import &quot;@yaykit/tokens/themes.css&quot;;</code> and <code className="font-mono">&lt;html data-palette=&quot;rosewood&quot;&gt;</code>. More palettes and a builder on <a href="/themes" className="font-semibold text-fg underline underline-offset-4">Themes</a>.
        </p>
      </section>

      <section aria-labelledby="trend" className="flex flex-col gap-5">
        <div>
          <h2 id="trend" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">2026 S/S trend colours</h2>
          <p className="m-0 mt-1 max-w-[60ch] text-fg-muted">The Pantone TPG colours from the spring/summer 2026 card. Hex values are screen approximations.</p>
        </div>
        {trendGroups.map((g) => (
          <div key={g.group} className="flex flex-col gap-3">
            <h3 className="m-0 text-sm font-bold uppercase tracking-[0.08em] text-fg-muted">{g.group}</h3>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4 lg:grid-cols-8">
              {g.colors.map((c) => (
                <li key={c.name}>
                  <button type="button" onClick={() => copy(c.hex, `${c.name} (${c.hex})`)} className="flex w-full flex-col overflow-hidden rounded-[14px] border-2 border-line bg-surface text-start outline-none transition-[box-shadow] duration-200 hover:shadow-sticker-lift focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                    <span aria-hidden="true" className="aspect-[4/5]" style={{ background: c.hex }} />
                    <span className="flex flex-col p-2 text-xs leading-snug">
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-fg-muted">{c.code} TPG</span>
                      <span className="font-mono text-fg-muted">{c.hex}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="ramps" className="flex flex-col gap-8">
        <div>
          <h2 id="ramps" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Ramps</h2>
          <p className="m-0 mt-1 max-w-[62ch] text-fg-muted">
            Use them as Tailwind classes — <code className="font-mono">bg-rosewood-600</code>, <code className="font-mono">text-lagoon-700</code> — or variables like <code className="font-mono">var(--yay-gold-300)</code>. Import <code className="font-mono">@yaykit/tokens/colors.css</code>. The number on each swatch is its contrast with the best text colour (AAA ≥ 7, AA ≥ 4.5, AA·L = large text only).
          </p>
        </div>
        {ramps.map((r) => (
          <div key={r.id} className="flex flex-col gap-3 lg:flex-row lg:gap-6">
            <div className="lg:w-44 lg:shrink-0">
              <h3 className="m-0 font-display text-lg font-extrabold">{r.name}</h3>
              <p className="m-0 text-sm text-fg-muted">{r.source}</p>
            </div>
            <div className="relative min-w-0 flex-1 overflow-x-auto pb-1">
              <ul aria-label={`${r.name} ramp`} className="m-0 flex min-w-[56rem] list-none gap-2 p-0 lg:min-w-0">
                {r.steps.map((s) => <Swatch key={s.step} hex={s.hex} step={s.step} cls={`${r.id}-${s.step}`} />)}
              </ul>
            </div>
          </div>
        ))}
      </section>
    </>
  );
};
