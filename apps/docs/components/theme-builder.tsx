"use client";

import { switchLook } from "@/lib/switch-look";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  Field,
  Input,
  LikeButton,
  Progress,
  Switch,
  toast,
} from "@yaykit/ui";
import { CodeView } from "./demo-block";

type Role = "canvas" | "surface" | "fg" | "fg-muted" | "primary" | "on-primary" | "accent" | "on-accent" | "success" | "on-success";
type Palette = Record<Role, string>;

const presets: Record<string, { label: string; light: Palette }> = {
  sage: { label: "Sage", light: { canvas: "#f4f5f2", surface: "#fffffd", fg: "#121412", "fg-muted": "#5e655e", primary: "#4d6b00", "on-primary": "#ffffff", accent: "#7b2d3b", "on-accent": "#ffffff", success: "#1f6f6c", "on-success": "#ffffff" } },
  rosewood: { label: "Rosewood", light: { canvas: "#faf6f6", surface: "#ffffff", fg: "#1f1012", "fg-muted": "#6e4b50", primary: "#935058", "on-primary": "#ffffff", accent: "#e0a41f", "on-accent": "#1f1012", success: "#1f6f6c", "on-success": "#ffffff" } },
  spring: { label: "Spring 26", light: { canvas: "#f0eee9", surface: "#ffffff", fg: "#242b3e", "fg-muted": "#4f5a78", primary: "#423e71", "on-primary": "#ffffff", accent: "#fae48e", "on-accent": "#242b3e", success: "#1f6f6c", "on-success": "#ffffff" } },
  vivid: { label: "Vivid 26", light: { canvas: "#f2efea", surface: "#ffffff", fg: "#062738", "fg-muted": "#3f5866", primary: "#9c4089", "on-primary": "#ffffff", accent: "#e0a41f", "on-accent": "#062738", success: "#516402", "on-success": "#ffffff" } },
  earth: { label: "Earth 26", light: { canvas: "#f3eee8", surface: "#fbfaf9", fg: "#2b211e", "fg-muted": "#6a5f58", primary: "#543b36", "on-primary": "#ffffff", accent: "#e0c37f", "on-accent": "#2b211e", success: "#00627b", "on-success": "#ffffff" } },
  sticker: { label: "Sticker Pop", light: { canvas: "#fff6e9", surface: "#fffbf4", fg: "#1d1a2b", "fg-muted": "#5e5870", primary: "#d7381b", "on-primary": "#ffffff", accent: "#ffc531", "on-accent": "#1d1a2b", success: "#3fc1a0", "on-success": "#1d1a2b" } },
  riso: { label: "Riso", light: { canvas: "#f6f1e7", surface: "#fffdf8", fg: "#1b1f3b", "fg-muted": "#5a5f7d", primary: "#c42d63", "on-primary": "#ffffff", accent: "#ffd23f", "on-accent": "#1b1f3b", success: "#2a9d8f", "on-success": "#1b1f3b" } },
  pastel: { label: "Pastel", light: { canvas: "#fbf7ff", surface: "#ffffff", fg: "#2d2640", "fg-muted": "#6b6280", primary: "#6f43c9", "on-primary": "#ffffff", accent: "#ffc6d9", "on-accent": "#2d2640", success: "#9be3c8", "on-success": "#2d2640" } },
  "night-market": { label: "Night Market", light: { canvas: "#fff4e6", surface: "#fffaf2", fg: "#24140e", "fg-muted": "#6e5a4e", primary: "#b83d0c", "on-primary": "#ffffff", accent: "#3bc9db", "on-accent": "#24140e", success: "#2f9e44", "on-success": "#24140e" } },
  mono: { label: "Mono", light: { canvas: "#f4f4f2", surface: "#ffffff", fg: "#111111", "fg-muted": "#5b5b5b", primary: "#111111", "on-primary": "#ffffff", accent: "#ffd84d", "on-accent": "#111111", success: "#16743f", "on-success": "#ffffff" } },
};

/* ---- colour maths: WCAG contrast + colour-blind simulation in OKLab ---------- */
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map(toLin) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const M = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
const oklab = (h: string, m: number[][]) => {
  const l0 = rgb(h).map(toLin);
  const [r, g, b] = m.map((row) => Math.max(0, row[0]! * l0[0]! + row[1]! * l0[1]! + row[2]! * l0[2]!)) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s];
};
const dE = (a: string, b: string, m: number[][]) => {
  const [x, y] = [oklab(a, m), oklab(b, m)];
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!) * 100;
};

const PALETTE_KEY = "yay-palette";
/** The docs site uses Sage unless someone picks another palette. */
const SITE_DEFAULT = "sage";

/** Calm (flat, straight, Outfit + IBM Plex Sans) or the original tilted Sticker Pop shapes. */
function ShapeSwitch() {
  const [style, setStyle] = useState<"calm" | "sticker">("calm");
  useEffect(() => {
    setStyle(document.documentElement.dataset.style === "calm" ? "calm" : "sticker");
  }, []);
  const choose = (v: "calm" | "sticker") => {
    setStyle(v);
    switchLook(() => {
      if (v === "calm") document.documentElement.dataset.style = "calm";
      else delete document.documentElement.dataset.style;
    });
    try {
      if (v === "calm") localStorage.removeItem("yay-style");
      else localStorage.setItem("yay-style", "sticker");
    } catch {
      /* ignore */
    }
  };
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0 text-sm">
      <legend className="float-left me-2 font-semibold">Shapes</legend>
      {([["calm", "Calm — flat and straight"], ["sticker", "Sticker Pop — tilted stickers"]] as const).map(([v, label]) => (
        <label key={v} className="cursor-pointer rounded-pill border-2 border-line bg-surface px-3.5 py-1.5 font-semibold text-fg-muted hover:border-fg has-[:checked]:border-fg has-[:checked]:bg-fg has-[:checked]:text-surface has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
          <input type="radio" name="shape" value={v} checked={style === v} onChange={() => choose(v)} className="sr-only" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

export function ThemeBuilder() {
  const [preset, setPreset] = useState(SITE_DEFAULT);
  const [p, setP] = useState<Palette>(presets[SITE_DEFAULT]!.light);
  const [site, setSite] = useState<string | null>(null);

  useEffect(() => {
    try {
      setSite(localStorage.getItem(PALETTE_KEY));
    } catch {
      /* ignore */
    }
  }, []);

  const pick = (k: string) => {
    setPreset(k);
    setP(presets[k]!.light);
  };
  const set = (role: Role, v: string) => {
    setPreset("custom");
    setP((x) => ({ ...x, [role]: v }));
  };

  const checks = useMemo(
    () => [
      { label: "Text on page", a: "fg", b: "canvas", min: 4.5 },
      { label: "Muted text on cards", a: "fg-muted", b: "surface", min: 4.5 },
      { label: "Text on primary", a: "on-primary", b: "primary", min: 4.5 },
      { label: "Text on accent", a: "on-accent", b: "accent", min: 4.5 },
      { label: "Text on success", a: "on-success", b: "success", min: 4.5 },
      { label: "Primary button vs page", a: "primary", b: "canvas", min: 3 },
    ].map((c) => ({ ...c, ratio: contrast(p[c.a as Role], p[c.b as Role]) })),
    [p],
  );
  const cvd = useMemo(
    () =>
      ([["primary", "success"], ["primary", "accent"], ["accent", "success"]] as const).map(([a, b]) => ({
        pair: `${a} / ${b}`,
        normal: dE(p[a], p[b], M.normal),
        deutan: dE(p[a], p[b], M.deutan),
        protan: dE(p[a], p[b], M.protan),
      })),
    [p],
  );

  const style = Object.fromEntries(Object.entries(p).map(([k, v]) => [`--yay-color-${k}`, v])) as React.CSSProperties;
  const css = `:root {\n${Object.entries(p).map(([k, v]) => `  --yay-color-${k}: ${v};`).join("\n")}\n  --yay-color-primary-hover: color-mix(in oklab, var(--yay-color-primary) 86%, black);\n  --yay-color-accent-hover: color-mix(in oklab, var(--yay-color-accent) 86%, black);\n  --yay-color-success-hover: color-mix(in oklab, var(--yay-color-success) 86%, black);\n}`;

  const applySite = (k: string | null) => {
    // Mono is the site's default, so it isn't stored; "sticker" is stored so it beats the default.
    const pick = k ?? SITE_DEFAULT;
    try {
      if (pick === SITE_DEFAULT) localStorage.removeItem(PALETTE_KEY);
      else localStorage.setItem(PALETTE_KEY, pick);
    } catch {
      /* ignore */
    }
    switchLook(() => {
      if (pick === "sticker") delete document.documentElement.dataset.palette;
      else document.documentElement.dataset.palette = pick;
    });
    setSite(pick === SITE_DEFAULT ? null : pick);
    toast.success(pick === SITE_DEFAULT ? `Back to ${presets[SITE_DEFAULT]!.label}, the site default` : `${presets[pick]!.label} is now on the whole site`);
  };

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="presets-title" className="flex flex-col gap-4">
        <h2 id="presets-title" className="m-0 font-display text-2xl font-extrabold">Start from a palette</h2>
        <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="sr-only">Palette</legend>
            {[...Object.entries(presets).map(([value, v]) => ({ value, label: v.label })), ...(preset === "custom" ? [{ value: "custom", label: "Custom" }] : [])].map((o) => (
              <label
                key={o.value}
                className="cursor-pointer rounded-pill border-2 border-line bg-surface px-3.5 py-1.5 text-sm font-semibold text-fg-muted hover:border-fg has-[:checked]:border-fg has-[:checked]:bg-fg has-[:checked]:text-surface has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
              >
                <input type="radio" name="palette" value={o.value} checked={preset === o.value} onChange={() => o.value !== "custom" && pick(o.value)} className="sr-only" />
                {o.label}
              </label>
            ))}
          </fieldset>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {preset in presets ? (
            <Button size="sm" variant="paper" onClick={() => applySite(preset)} disabled={(site ?? SITE_DEFAULT) === preset}>
              Use {presets[preset]!.label} on this whole site
            </Button>
          ) : null}
          <span className="text-fg-muted">Site palette: <strong>{presets[site ?? SITE_DEFAULT]?.label}</strong>{site ? <> · <button type="button" className="underline" onClick={() => applySite(null)}>back to {presets[SITE_DEFAULT]!.label}</button></> : " (default)"}</span>
        </div>
        <ShapeSwitch />
      </section>

      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <section aria-labelledby="colours-title" className="flex flex-col gap-3">
          <h2 id="colours-title" className="m-0 font-display text-2xl font-extrabold">Colours</h2>
          {(Object.keys(p) as Role[]).map((role) => (
            <label key={role} className="flex items-center gap-3 text-sm font-semibold">
              <input type="color" value={p[role]} onChange={(e) => set(role, e.target.value)} className="size-9 shrink-0 cursor-pointer rounded-[8px] border-2 border-line bg-transparent p-0.5" />
              <span className="flex-1">{role}</span>
              <code className="font-mono text-xs text-fg-muted">{p[role]}</code>
            </label>
          ))}
        </section>

        <section aria-labelledby="preview-title" className="flex flex-col gap-3">
          <h2 id="preview-title" className="m-0 font-display text-2xl font-extrabold">Preview</h2>
          <div data-theme="light" style={style} className="flex flex-col gap-5 rounded-card border-[4px] border-edge bg-canvas p-6 text-fg shadow-sticker">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="sunny">Accent</Button>
              <Button variant="mint">Success</Button>
              <Button variant="paper">Paper</Button>
              <Badge variant="tomato" tilt="left">New</Badge>
              <Badge variant="sunny">Holo</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="gap-3">
                <h3 className="m-0 font-display text-xl font-extrabold">Holo cats</h3>
                <p className="m-0 text-sm text-fg-muted">Six sleepy cats in rainbow holo.</p>
                <Progress value={64} aria-label="Printed" />
                <div className="flex items-center justify-between"><LikeButton count={120} /><label className="flex items-center gap-2 text-sm">Gift wrap <Switch defaultChecked /></label></div>
              </Card>
              <div className="flex flex-col gap-3">
                <Field label="Email"><Input placeholder="you@example.com" /></Field>
                <Alert tone="success"><AlertTitle>Order shipped</AlertTitle><AlertDescription>Arrives in about 3 days.</AlertDescription></Alert>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="checks-title" className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h2 id="checks-title" className="m-0 font-display text-2xl font-extrabold">Readability (WCAG)</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {checks.map((c) => {
              const ok = c.ratio >= c.min;
              return (
                <li key={c.label} className="flex items-center gap-3 rounded-[12px] border-2 border-line bg-surface px-3 py-2 text-sm">
                  <span aria-hidden="true" className="grid h-7 w-10 place-items-center rounded-[6px] text-xs font-bold" style={{ background: p[c.b as Role], color: p[c.a as Role] }}>Aa</span>
                  <span className="flex-1">{c.label}</span>
                  <span className="font-mono tabular-nums">{c.ratio.toFixed(2)}:1</span>
                  <Badge variant={ok ? "mint" : "tomato"}>{ok ? "Pass" : `Needs ${c.min}`}</Badge>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="m-0 font-display text-2xl font-extrabold">Colour-blind safety</h2>
          <p className="m-0 text-sm text-fg-muted">How different the main colours stay for red–green colour blindness (ΔE in OKLab; 8+ is comfortable, under 6 is hard to tell apart).</p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {cvd.map((c) => {
              const worst = Math.min(c.deutan, c.protan);
              return (
                <li key={c.pair} className="flex items-center gap-3 rounded-[12px] border-2 border-line bg-surface px-3 py-2 text-sm">
                  <span className="flex-1 font-semibold">{c.pair}</span>
                  <span className="font-mono text-xs tabular-nums text-fg-muted">normal {c.normal.toFixed(0)} · deutan {c.deutan.toFixed(0)} · protan {c.protan.toFixed(0)}</span>
                  <Badge variant={worst >= 8 ? "mint" : worst >= 6 ? "sunny" : "tomato"}>{worst >= 8 ? "Clear" : worst >= 6 ? "Add labels" : "Too close"}</Badge>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="export-title" className="flex flex-col gap-3">
        <h2 id="export-title" className="m-0 font-display text-2xl font-extrabold">Use it</h2>
        <p className="m-0 text-fg-muted">
          Built-in palettes: import <code className="font-mono">@yaykit/tokens/themes.css</code> and add <code className="font-mono">data-palette=&quot;riso&quot;</code> to &lt;html&gt;. Custom colours: paste this after the YaYKit styles.
        </p>
        <CodeView code={css} />
      </section>
    </div>
  );
}
