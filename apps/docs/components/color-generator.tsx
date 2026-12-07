"use client";

import { switchLook } from "@/lib/switch-look";
import { useEffect, useMemo, useState } from "react";
import { Button, SYSTEM_STEPS, colorSystemCss, contrastRatio, createColorSystem, oklchToHex, toast, type ColorRole, type ColorSystem, type RampName } from "@yaykit/ui";

const PALETTE_KEY = "yay-palette";
const CUSTOM_CSS_KEY = "yay-custom-css";
const CUSTOM_HEX_KEY = "yay-custom-hex";
const STYLE_ID = "yay-custom-palette";

const RAMP_LABELS: Record<RampName, string> = {
  brand: "Brand",
  complementary: "Complementary",
  analogous: "Analogous",
  "neutral-warm": "Neutral · warm",
  "neutral-cool": "Neutral · cool",
  error: "Error",
  success: "Success",
  warning: "Warning",
  info: "Info",
};

const STARTERS = [
  { name: "Rialto", hex: "#935058" },
  { name: "Old Gold", hex: "#e0a41f" },
  { name: "Phlox Pink", hex: "#9c4089" },
  { name: "Mosaic Blue", hex: "#00627b" },
  { name: "Transformative Teal", hex: "#1f6f6c" },
  { name: "Veronica", hex: "#423e71" },
  { name: "Coral Rose", hex: "#e5683a" },
  { name: "Electric blue", hex: "#006fff" },
];

const valid = (s: string) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
const withHash = (s: string) => (s.trim().startsWith("#") ? s.trim() : `#${s.trim()}`).toLowerCase();

/** Put the system's CSS on the page under data-palette="custom". */
export function applyCustomCss(css: string) {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = css;
  document.documentElement.dataset.palette = "custom";
}

function copy(text: string, what: string) {
  navigator.clipboard?.writeText(text).then(
    () => toast.success(`Copied ${what}`),
    () => toast.danger("Couldn't copy — select the text instead."),
  );
}

function Preview({ roles, mode }: { roles: Record<ColorRole, string>; mode: "light" | "dark" }) {
  const r = roles;
  return (
    <div className="flex flex-col gap-3 rounded-card border-2 p-4" style={{ background: r.canvas, borderColor: r.line, color: r.fg }}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-lg font-extrabold capitalize">{mode}</span>
        <span className="rounded-pill px-2 py-0.5 text-xs font-bold" style={{ background: r.accent, color: r["on-accent"] }}>Accent</span>
      </div>
      <div className="flex flex-col gap-2 rounded-[14px] border-2 p-3" style={{ background: r.surface, borderColor: r.line }}>
        <span className="font-semibold">Order #1042</span>
        <span className="text-sm" style={{ color: r["fg-muted"] }}>2 × Holo fox · ready at 5 pm</span>
        <span className="flex flex-wrap gap-1.5 text-xs font-bold">
          <span className="rounded-pill px-2 py-0.5" style={{ background: r.success, color: r["on-success"] }}>✓ Paid</span>
          <span className="rounded-pill px-2 py-0.5" style={{ background: r.danger, color: r["on-danger"] }}>! Late</span>
          <span className="rounded-pill px-2 py-0.5" style={{ background: r.sunken, color: r.fg }}>Draft</span>
        </span>
        <span className="text-sm font-semibold underline underline-offset-4" style={{ color: r.primary }}>A link in primary</span>
      </div>
      <span className="flex flex-wrap gap-2">
        <span className="rounded-pill px-3 py-1.5 text-sm font-bold" style={{ background: r.primary, color: r["on-primary"] }}>Primary</span>
        <span className="rounded-pill border-2 px-3 py-1.5 text-sm font-bold" style={{ borderColor: r.line, background: r.surface }}>Secondary</span>
        <span className="rounded-pill px-3 py-1.5 text-sm font-bold outline-3 outline-dashed outline-offset-2" style={{ outlineColor: r.focus }}>Focused</span>
      </span>
    </div>
  );
}

function RampRow({ name, ramp, system }: { name: RampName; ramp: ColorSystem["ramps"][RampName]; system: ColorSystem }) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
      <span className="font-mono text-xs font-semibold text-fg-muted sm:w-32 sm:shrink-0 sm:text-end">{RAMP_LABELS[name]}</span>
      <div className="relative min-w-0 flex-1 overflow-x-auto">
        <ul aria-label={`${RAMP_LABELS[name]} shades`} className="m-0 flex min-w-[36rem] list-none overflow-hidden rounded-[12px] p-0">
          {SYSTEM_STEPS.map((s) => {
            const hex = ramp[s];
            const onWhite = contrastRatio(hex, "#ffffff");
            const text = onWhite >= contrastRatio(hex, "#000000") ? "#ffffff" : "#000000";
            const ratio = Math.max(onWhite, contrastRatio(hex, "#000000"));
            const isInput = name === "brand" && hex === system.input;
            return (
              <li key={s} className="flex-1">
                <button
                  type="button"
                  onClick={() => copy(hex, `${name}-${s} (${hex})`)}
                  aria-label={`${RAMP_LABELS[name]} ${s}, ${hex}${isInput ? ", your colour" : ""}. ${ratio.toFixed(1)} to 1 with ${text === "#ffffff" ? "white" : "black"} text. Copy`}
                  title={`${name}-${s} · ${hex} · ${ratio.toFixed(2)}:1`}
                  className="group relative grid h-11 w-full place-items-center text-[10px] font-bold outline-none focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus"
                  style={{ background: hex, color: text }}
                >
                  <span aria-hidden="true" className={isInput ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}>{isInput ? "●" : s}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function ColorGenerator() {
  const [hex, setHex] = useState("#935058");
  const [draft, setDraft] = useState("#935058");
  const [kept, setKept] = useState<string | null>(null);
  useEffect(() => {
    try {
      if (localStorage.getItem(PALETTE_KEY) === "custom") {
        const h = localStorage.getItem(CUSTOM_HEX_KEY);
        if (h && valid(h)) {
          setHex(h);
          setDraft(h);
          setKept(h);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const system = useMemo(() => createColorSystem(hex), [hex]);
  const css = useMemo(() => colorSystemCss(system, "custom"), [system]);
  const passing = system.checks.filter((c) => c.ratio >= c.min).length;

  const set = (v: string) => {
    setDraft(v);
    if (valid(v)) setHex(withHash(v));
  };

  const keep = () => {
    applyCustomCss(css);
    try {
      localStorage.setItem(PALETTE_KEY, "custom");
      localStorage.setItem(CUSTOM_CSS_KEY, css);
      localStorage.setItem(CUSTOM_HEX_KEY, hex);
    } catch {
      /* ignore */
    }
    setKept(hex);
    toast.success(`Your ${hex} system is now on the whole site`);
  };

  const reset = () => {
    try {
      localStorage.removeItem(PALETTE_KEY);
      localStorage.removeItem(CUSTOM_CSS_KEY);
      localStorage.removeItem(CUSTOM_HEX_KEY);
    } catch {
      /* ignore */
    }
    switchLook(() => {
      document.getElementById(STYLE_ID)?.remove();
      document.documentElement.dataset.palette = "sage";
    });
    setKept(null);
    toast.success("Back to Sage");
  };

  return (
    <section aria-labelledby="generator" className="flex flex-col gap-6 rounded-card border-2 border-line bg-surface p-5 sm:p-7">
      <div className="flex flex-col gap-1">
        <p className="m-0 font-mono text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">From one colour</p>
        <h2 id="generator" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">The whole system, in one go</h2>
        <p className="m-0 max-w-[62ch] text-fg-muted">
          Pick your brand colour. You get a brand ramp, two accents, two neutrals and four utility colours — 117 shades — and the kit&apos;s colours for light and dark, each checked for contrast.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Brand colour
          <span className="flex items-center gap-2">
            <input type="color" aria-label="Pick a brand colour" value={hex} onChange={(e) => set(e.target.value)} className="size-11 cursor-pointer rounded-[10px] border-2 border-line bg-surface p-0.5" />
            <input
              value={draft}
              onChange={(e) => set(e.target.value)}
              spellCheck={false}
              aria-label="Brand colour as hex"
              aria-invalid={!valid(draft) || undefined}
              aria-describedby="hex-hint"
              className="h-11 w-32 rounded-[12px] border-2 border-line bg-surface px-3 font-mono text-base outline-none focus-visible:border-fg aria-invalid:border-danger"
            />
          </span>
        </label>
        <Button
          variant="paper"
          onClick={() => {
            const h = oklchToHex(0.45 + Math.random() * 0.3, 0.1 + Math.random() * 0.1, Math.random() * 360);
            set(h);
          }}
        >
          🎲 Surprise me
        </Button>
        <p id="hex-hint" className="m-0 basis-full text-xs text-fg-muted">{valid(draft) ? "Any hex colour, like #006fff." : "That doesn't look like a hex colour yet — try #006fff."}</p>
      </div>

      <div role="group" aria-label="Start from a 2026 colour" className="flex flex-wrap gap-2">
        {STARTERS.map((s) => (
          <button
            key={s.hex}
            type="button"
            aria-pressed={hex === s.hex}
            onClick={() => set(s.hex)}
            className="flex items-center gap-2 rounded-pill border-2 border-line bg-surface py-1 ps-1 pe-3 text-sm font-semibold outline-none hover:border-fg aria-pressed:border-fg focus-visible:outline-2 focus-visible:outline-focus"
          >
            <span aria-hidden="true" className="size-5 rounded-full" style={{ background: s.hex }} />
            {s.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {(Object.keys(system.ramps) as RampName[]).map((k) => <RampRow key={k} name={k} ramp={system.ramps[k]} system={system} />)}
        <p className="m-0 text-xs text-fg-muted">● marks your colour. Click any shade to copy it.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Preview roles={system.light} mode="light" />
        <Preview roles={system.dark} mode="dark" />
      </div>

      <details className="rounded-[14px] border-2 border-line p-3 text-sm">
        <summary className="cursor-pointer font-semibold">
          <span aria-hidden="true">✓ </span>{passing} of {system.checks.length} text/background pairs pass WCAG AA
        </summary>
        <ul className="m-0 mt-2 grid list-none gap-1 p-0 sm:grid-cols-2">
          {system.checks.map((c) => (
            <li key={`${c.mode}-${c.text}-${c.on}`} className="flex justify-between gap-2 font-mono text-xs">
              <span>{c.mode}: {c.text} on {c.on}</span>
              <span className={c.ratio >= c.min ? "text-success" : "text-danger"}>{c.ratio.toFixed(2)}:1 {c.ratio >= c.min ? "✓" : "✕"}</span>
            </li>
          ))}
        </ul>
      </details>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={keep} disabled={kept === hex}>{kept === hex ? "On this site now" : "Use on this whole site"}</Button>
        <Button variant="paper" onClick={() => copy(css, "the CSS")}>Copy CSS</Button>
        {kept ? <Button variant="ghost" onClick={reset}>Back to Sage</Button> : null}
        <span className="text-xs text-fg-muted">In code: <code className="font-mono">createColorSystem(&quot;{hex}&quot;)</code> from @yaykit/ui</span>
      </div>
    </section>
  );
}
