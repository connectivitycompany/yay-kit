"use client";

import { Fragment, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useScrolls } from "../lib/use-scrolls";
import { Marquee } from "./marquee";

/* ---- DeviceFrame ------------------------------------------------------------- */

export interface DeviceFrameProps extends ComponentProps<"div"> {
  device?: "phone" | "laptop" | "browser";
  /** Browser frame: the URL shown in the bar. */
  url?: string;
}

/** DeviceFrame — wraps a screenshot or live UI in a phone, laptop or browser window. */
export const DeviceFrame = ({ device = "phone", url = "yaykit.dev", className, children, ...props }: DeviceFrameProps) => {
  if (device === "phone") {
    return (
      <div data-slot="device-frame" data-device="phone" className={cn("relative mx-auto w-64 rounded-[42px] border-[10px] border-ink bg-ink shadow-sticker-lift", className)} {...props}>
        <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
        <div className="aspect-[9/19.5] overflow-hidden rounded-[32px] bg-surface [&>*]:size-full [&>img]:object-cover">{children}</div>
      </div>
    );
  }
  if (device === "laptop") {
    return (
      <div data-slot="device-frame" data-device="laptop" className={cn("mx-auto w-full max-w-3xl", className)} {...props}>
        <div className="rounded-t-[22px] border-[10px] border-ink bg-ink shadow-sticker-lift">
          <div className="aspect-[16/10] overflow-hidden rounded-[8px] bg-surface [&>*]:size-full [&>img]:object-cover">{children}</div>
        </div>
        <div aria-hidden="true" className="mx-auto h-4 w-[108%] -translate-x-[3.7%] rounded-b-[16px] border-[3px] border-t-0 border-edge bg-sunken" />
      </div>
    );
  }
  return (
    <div data-slot="device-frame" data-device="browser" className={cn("w-full overflow-hidden rounded-[18px] border-[3px] border-edge bg-surface shadow-sticker-lift", className)} {...props}>
      <div className="flex items-center gap-2 border-b-2 border-line bg-sunken px-3 py-2">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-3 rounded-full bg-primary" />
          <span className="size-3 rounded-full bg-accent" />
          <span className="size-3 rounded-full bg-success" />
        </span>
        <span className="mx-auto truncate rounded-pill bg-surface px-3 py-0.5 font-mono text-xs text-fg-muted">{url}</span>
      </div>
      <div className="[&>img]:block [&>img]:w-full">{children}</div>
    </div>
  );
};

/* ---- BentoGrid --------------------------------------------------------------- */

export interface BentoGridProps extends ComponentProps<"div"> {}

/** BentoGrid — a 4-column grid of mixed-size tiles. Give children BentoTile with a span. */
export const BentoGrid = ({ className, ...props }: BentoGridProps) => <div data-slot="bento-grid" className={cn("grid auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", className)} {...props} />;

export interface BentoTileProps extends ComponentProps<"div"> {
  /** Columns × rows on large screens. */
  size?: "1x1" | "2x1" | "1x2" | "2x2";
  tone?: "paper" | "tomato" | "sunny" | "mint" | "sky" | "ink";
}

const tileTone = { paper: "bg-surface text-fg", tomato: "bg-primary text-on-primary", sunny: "bg-accent text-on-accent", mint: "bg-success text-on-success", sky: "bg-sky text-ink", ink: "bg-ink text-[#fff]" };
const tileSize = { "1x1": "", "2x1": "sm:col-span-2", "1x2": "row-span-2", "2x2": "sm:col-span-2 row-span-2" };

export const BentoTile = ({ size = "1x1", tone = "paper", className, ...props }: BentoTileProps) => <div data-slot="bento-tile" className={cn("relative flex flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge p-5 shadow-sticker", tileTone[tone], tileSize[size], className)} {...props} />;

/* ---- LogoCloud --------------------------------------------------------------- */

export interface LogoCloudProps extends Omit<ComponentProps<"section">, "title"> {
  logos: { name: string; logo?: ReactNode }[];
  title?: ReactNode;
  /** "grid" or a moving strip. */
  variant?: "grid" | "marquee";
}

/** LogoCloud — "trusted by" logos as a tidy grid or a slow moving strip. */
export const LogoCloud = ({ logos, title = "Trusted by small shops everywhere", variant = "grid", className, ...props }: LogoCloudProps) => {
  const item = (l: LogoCloudProps["logos"][number]) => (
    <span className="flex min-h-12 items-center justify-center gap-2 px-1 text-center font-display text-base sm:text-lg font-extrabold text-fg-muted grayscale transition-[filter,color] hover:text-fg hover:grayscale-0 max-w-full wrap-break-word">
      {l.logo ?? null}
      <span className="min-w-0">{l.name}</span>
    </span>
  );
  return (
    <section data-slot="logo-cloud" aria-label={typeof title === "string" ? title : "Our clients"} className={cn("flex flex-col items-center gap-5", className)} {...props}>
      {title ? <p className="m-0 text-center text-sm font-semibold text-fg-muted">{title}</p> : null}
      {variant === "marquee" ? (
        <Marquee label={typeof title === "string" ? title : "Clients"} className="w-full">
          {logos.map((l) => <Fragment key={l.name}>{item(l)}</Fragment>)}
        </Marquee>
      ) : (
        <ul className="m-0 grid w-full list-none grid-cols-2 gap-2 p-0 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
          {logos.map((l) => <li key={l.name}>{item(l)}</li>)}
        </ul>
      )}
    </section>
  );
};

/* ---- ComparisonTable --------------------------------------------------------- */

export interface ComparisonTableProps extends Omit<ComponentProps<"div">, "children"> {
  plans: { name: string; highlight?: boolean; price?: ReactNode }[];
  rows: { feature: string; values: (boolean | string)[] }[];
  caption: string;
}

/** ComparisonTable — plans across the top, features down the side, ticks and crosses that are read out properly. */
export const ComparisonTable = ({ plans, rows, caption, className, ...props }: ComparisonTableProps) => {
  const box = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(box);
  const cell = (v: boolean | string) =>
    typeof v === "string" ? (
      <span className="font-semibold">{v}</span>
    ) : v ? (
      <>
        <span aria-hidden="true" className="mx-auto grid size-6 place-items-center rounded-full bg-success text-xs font-bold text-on-success">✓</span>
        <span className="sr-only">Included</span>
      </>
    ) : (
      <>
        <span aria-hidden="true" className="text-fg-muted">—</span>
        <span className="sr-only">Not included</span>
      </>
    );
  return (
    <div ref={box} tabIndex={scrolls ? 0 : undefined} data-slot="comparison-table" className={cn("relative overflow-x-auto rounded-card border-2 border-line bg-surface outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus", className)} {...props}>
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <td className="p-4" />
            {plans.map((p) => (
              <th key={p.name} scope="col" className={cn("p-4 text-center font-display text-base font-extrabold", p.highlight && "bg-accent/30")}>
                {p.name}
                {p.price ? <span className={cn("block text-sm font-semibold", p.highlight ? "text-fg" : "text-fg-muted")}>{p.price}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.feature} className="border-t-2 border-dashed border-line">
              <th scope="row" className="p-4 text-start font-semibold">{r.feature}</th>
              {r.values.map((v, i) => (
                <td key={i} className={cn("p-4 text-center", plans[i]?.highlight && "bg-accent/15")}>{cell(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
