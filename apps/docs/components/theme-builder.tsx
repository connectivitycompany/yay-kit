"use client";

import { switchLook } from "@/lib/switch-look";
import { useEffect, useState, type CSSProperties } from "react";
import { Button } from "@yaykit/ui";
import { CodeView } from "./demo-block";
import { presets, shapes, type Palette, type Role, type Shape } from "@/lib/looks";
import { setSeason } from "@/lib/season";
import { wearStyle, wornStyle } from "@/lib/wear";
import { designStyles, styleSetup, type DesignStyleId } from "@/lib/design-styles";
import { ownCss, ownOnSite, showOnSite } from "@/lib/own-colours";
import { OwnColoursEditor } from "./own-colours";
import { SeasonPicker } from "./season-picker";
import { StylePoster } from "./style-poster";

const PALETTE_KEY = "yay-palette";
const SITE_DEFAULT = "sage";

/** Which ready-made style the site is wearing, if any. */
const useWorn = () => {
  const [worn, setWorn] = useState<DesignStyleId | null>(null);
  useEffect(() => {
    const read = () => setWorn(wornStyle());
    read();
    window.addEventListener("yay-look", read);
    return () => window.removeEventListener("yay-look", read);
  }, []);
  return worn;
};

const card = "cursor-pointer rounded-[16px] border-2 border-line bg-surface hover:border-fg-muted/60 has-[:checked]:border-fg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

const uses: Record<string, string> = {
  sage: "Calm and natural. This site's own.",
  "black-white": "No colour except for errors.",
  cobalt: "Money, business and reports.",
  midnight: "Made for dark mode first.",
  clinic: "Health, care and public services.",
  "high-contrast": "The easiest to read for everyone.",
  rosewood: "Warm and quiet. Hotels, beauty.",
  mono: "Black and grey with one yellow.",
};

/** A corner of an app in this palette's own colours. */
const PalettePicture = ({ colours }: { colours: Palette }) => (
  <span aria-hidden="true" className="flex h-24 items-stretch gap-2.5 overflow-hidden rounded-[10px] p-2.5" style={{ background: colours.canvas, color: colours.fg }}>
    <span className="flex flex-1 flex-col justify-between rounded-[8px] p-2.5" style={{ background: colours.surface }}>
      <span className="font-display text-xl font-bold leading-none">Aa</span>
      <span className="flex flex-col gap-1.5">
        <span className="h-1.5 w-4/5 rounded-full" style={{ background: colours["fg-muted"], opacity: 0.55 }} />
        <span className="grid h-5 w-14 place-items-center rounded-[5px] text-[0.6rem] font-bold" style={{ background: colours.primary, color: colours["on-primary"] }}>Save</span>
      </span>
    </span>
    <span className="flex w-1/4 flex-col gap-1.5">{(["primary", "accent", "success"] as const).map((role) => <span key={role} className="flex-1 rounded-[5px]" style={{ background: colours[role] }} />)}</span>
  </span>
);

const shapeLooks: Record<Shape, { about: string; style: CSSProperties }> = {
  calm: { about: "Soft corners, flat, no outline.", style: { borderRadius: 9 } },
  sticker: { about: "A cut-out edge and a drop shadow.", style: { borderRadius: 10, boxShadow: "0 0 0 2.5px var(--yay-color-surface), 0 0 0 3.5px color-mix(in srgb, var(--yay-color-fg) 22%, transparent), 0 6px 9px -2px rgb(0 0 0 / 0.35)" } },
  block: { about: "Square, outlined, a hard shadow.", style: { borderRadius: 0, boxShadow: "0 0 0 2px var(--yay-color-fg), 4px 4px 0 2px var(--yay-color-fg)" } },
  pebble: { about: "Fully round, a wide faint shadow.", style: { borderRadius: 999, boxShadow: "0 9px 16px -9px rgb(0 0 0 / 0.45)" } },
};

const ShapeSwitch = () => {
  const worn = useWorn();
  const [style, setStyle] = useState<Shape>("calm");
  useEffect(() => {
    setStyle((document.documentElement.dataset.style as Shape | undefined) ?? (worn ? "calm" : "sticker"));
  }, [worn]);
  const choose = (v: Shape) => {
    setStyle(v);
    switchLook(() => {
      wearStyle(null);
      if (v === "sticker") delete document.documentElement.dataset.style;
      else document.documentElement.dataset.style = v;
    });
    try {
      if (v === "calm") localStorage.removeItem("yay-style");
      else localStorage.setItem("yay-style", v);
    } catch {
    }
  };
  return (
    <fieldset className="m-0 grid grid-cols-2 gap-3 border-0 p-0 lg:grid-cols-4">
      <legend className="sr-only">Shapes</legend>
      {shapes.map(({ id, label }) => (
        <label key={id} className={`${card} flex flex-col gap-3 p-3 pb-4`}>
          <input type="radio" name="shape" value={id} checked={!worn && style === id} onChange={() => choose(id)} className="sr-only" />
          <span aria-hidden="true" className="grid h-24 place-items-center rounded-[10px] bg-sunken"><span className="grid h-9 place-items-center bg-primary px-5 text-sm font-semibold text-on-primary" style={shapeLooks[id].style}>Button</span></span>
          <span className="flex flex-col px-1"><span className="font-semibold">{label}</span><span className="text-sm leading-snug text-fg-muted">{shapeLooks[id].about}</span></span>
        </label>
      ))}
    </fieldset>
  );
};

const roles = Object.keys(presets[SITE_DEFAULT]!.light) as Role[];

/** The light colours of the style on the page, read from its CSS so there is no second copy to keep in step. */
const lightColours = () => {
  const probe = document.createElement("div");
  probe.dataset.theme = "light";
  document.body.append(probe);
  const css = getComputedStyle(probe);
  // built CSS shortens #ffffff to #fff; a canvas always answers with six digits
  const ink = document.createElement("canvas").getContext("2d")!;
  const full = (colour: string) => {
    ink.fillStyle = colour;
    return ink.fillStyle;
  };
  const colours = Object.fromEntries(roles.map((role) => [role, full(css.getPropertyValue(`--yay-color-${role}`).trim())])) as Palette;
  probe.remove();
  return colours;
};

const StyleSwitch = ({ worn }: { worn: DesignStyleId | null }) => {
  const wear = (id: DesignStyleId) =>
    switchLook(() => {
      setSeason(null);
      wearStyle(id);
    });
  return (
    <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-2.5 border-0 p-0 lg:grid-cols-4">
      <legend className="sr-only">Styles</legend>
      {designStyles.map(({ id, name }) => (
        <label key={id} className={`${card} flex min-w-0 items-center gap-2 p-1.5 sm:gap-3 sm:pe-3`}>
          <input type="radio" name="design-style" value={id} checked={worn === id} onChange={() => wear(id)} className="sr-only" />
          <StylePoster look={id} className="h-14 w-[2.7rem] shrink-0 rounded-[8px]" />
          <span data-look={id} className="min-w-0"><span className="block truncate font-display text-[0.9375rem] font-extrabold leading-tight sm:text-lg">{name}</span></span>
        </label>
      ))}
    </fieldset>
  );
};

export const ThemeBuilder = () => {
  const worn = useWorn();
  const [baseId, setBaseId] = useState(SITE_DEFAULT);
  const [base, setBase] = useState<Palette>(presets[SITE_DEFAULT]!.light);
  const [colours, setColours] = useState(base);
  const [onSite, setOnSite] = useState(false);

  const startFrom = (id: string, palette: Palette) => {
    setBaseId(id);
    setBase(palette);
    setColours(palette);
    setOnSite(false);
  };

  // start on what the site is wearing, and follow it when that changes
  useEffect(() => {
    const own = ownOnSite();
    if (own) {
      startFrom(own.baseId, own.base);
      setColours(own.colours);
      setOnSite(true);
      return;
    }
    if (worn) return startFrom(worn, lightColours());
    const { palette = SITE_DEFAULT } = document.documentElement.dataset;
    startFrom(palette, (presets[palette] ?? presets[SITE_DEFAULT]!).light);
  }, [worn]);

  // a season stands in for your own colours while it's on
  useEffect(() => {
    const read = () => {
      if (document.documentElement.dataset.season) setOnSite(false);
    };
    window.addEventListener("yay-season", read);
    return () => window.removeEventListener("yay-season", read);
  }, []);

  const remember = (id: string) => {
    try {
      if (id === SITE_DEFAULT) localStorage.removeItem(PALETTE_KEY);
      else localStorage.setItem(PALETTE_KEY, id);
    } catch {
    }
  };
  const pick = (id: string) => {
    startFrom(id, presets[id]!.light);
    remember(id);
    switchLook(() => {
      wearStyle(null);
      setSeason(null);
      document.documentElement.dataset.palette = id;
    });
  };

  const change = (next: Palette) => {
    setColours(next);
    if (onSite) showOnSite({ baseId, base, colours: next });
  };
  const wearOwn = (on: boolean) => {
    setOnSite(on);
    switchLook(() => {
      const { dataset } = document.documentElement;
      if (on) {
        showOnSite({ baseId, base, colours });
        if (dataset.theme === "dark") {
          dataset.theme = "light"; // these are light colours
          try {
            localStorage.setItem("yay-theme", "light");
          } catch {
          }
        }
      } else if (worn) {
        delete dataset.palette;
        remember(SITE_DEFAULT);
      } else {
        dataset.palette = baseId in presets ? baseId : SITE_DEFAULT;
        remember(dataset.palette);
      }
    });
  };
  const startAgain = () => {
    setColours(base);
    if (onSite) wearOwn(false);
  };

  const changed = roles.some((role) => colours[role] !== base[role]);
  const wornLook = designStyles.find((d) => d.id === worn);
  const setup = wornLook && !changed ? styleSetup(wornLook) : null;

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="styles-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex flex-col gap-1">
            <h2 id="styles-title" className="m-0 font-display text-2xl font-extrabold">Style</h2>
            <p className="m-0 text-fg-muted" aria-live="polite">{wornLook?.about ?? "Colours, fonts, corners and shadows in one click."}</p>
          </div>
          {worn ? <Button size="sm" variant="paper" onClick={() => pick(SITE_DEFAULT)}>Back to YaYKit&apos;s look</Button> : null}
        </div>
        <StyleSwitch worn={worn} />
      </section>

      <section aria-labelledby="presets-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="presets-title" className="m-0 font-display text-2xl font-extrabold">Palette</h2>
          <p className="m-0 text-fg-muted">
            {worn ? `Picking a palette or a shape replaces the ${wornLook!.name} style.` : onSite ? "The site is in your own colours. Pick a palette to replace them." : "Each comes in light and dark."}
          </p>
        </div>
        <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-3 border-0 p-0 lg:grid-cols-4">
          <legend className="sr-only">Palettes</legend>
          {Object.entries(presets).map(([id, { label, light }]) => (
            <label key={id} className={`${card} flex flex-col gap-3 p-2 pb-4`}>
              <input type="radio" name="palette" value={id} checked={!worn && !onSite && baseId === id} onChange={() => pick(id)} className="sr-only" />
              <PalettePicture colours={light} />
              <span className="flex flex-col px-2"><span className="font-semibold">{label}</span><span className="text-sm leading-snug text-fg-muted">{uses[id]}</span></span>
            </label>
          ))}
        </fieldset>
      </section>

      <section aria-labelledby="shapes-title" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="shapes-title" className="m-0 font-display text-2xl font-extrabold">Shape</h2>
          <p className="m-0 text-fg-muted">Corners, edges and shadows. Every shape works with every palette.</p>
        </div>
        <ShapeSwitch />
      </section>

      <OwnColoursEditor
        colours={colours}
        before={base}
        from={wornLook?.name ?? presets[baseId]?.label ?? "this palette"}
        onSite={onSite}
        onColour={(role, hex) => change({ ...colours, [role]: hex })}
        onReset={startAgain}
        onSiteChange={wearOwn}
      />

      <section aria-labelledby="export-title" className="flex flex-col gap-3">
        <h2 id="export-title" className="m-0 font-display text-2xl font-extrabold">Use it</h2>
        {setup ? (
          <>
            <p className="m-0 text-fg-muted">Install the fonts, import the styles, then name the one you want on &lt;html&gt;. Leave <code className="font-mono">data-palette</code> and <code className="font-mono">data-style</code> off.</p>
            <CodeView code={setup.install} />
            <CodeView code={setup.css} />
            <CodeView code={setup.html} />
          </>
        ) : (
          <>
            <p className="m-0 text-fg-muted">
{changed ? (
                <>Paste this after the YaYKit styles. Dark mode keeps its own colours.</>
              ) : (
                <>Import <code className="font-mono">@yaykit/tokens/themes.css</code>, then name the palette on &lt;html&gt;.</>
              )}
            </p>
            <CodeView code={changed ? ownCss(colours) : `<html data-palette="${baseId}">`} />
          </>
        )}
      </section>

      <SeasonPicker />
    </div>
  );
};
