"use client";

import * as React from "react";
import { Direction as DirectionPrimitive } from "radix-ui";
import { navigatorLocale } from "../lib/dates";

/**
 * Internationalization — LocaleProvider, DirectionProvider, FormatNumber and
 * FormatByte. Date, number and file-size components read the locale from
 * LocaleProvider, so one prop at the top switches the whole app.
 */

/* ---- Locale ------------------------------------------------------------------- */

const LocaleContext = React.createContext<string | null>(null);

export interface LocaleProviderProps {
  /** BCP 47 tag, e.g. "hy-AM", "ar-EG", "en-GB". */
  locale: string;
  children: React.ReactNode;
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/**
 * The active locale: LocaleProvider's if present, else the browser's.
 * Starts as "en-GB" on the server and during hydration so markup matches,
 * then switches to the browser's language. Text formatted with it should
 * carry suppressHydrationWarning: Node and browsers ship different locale
 * data (e.g. compact "1.3M" vs "1.3m"), and the effect corrects it anyway.
 */
export function useLocale(explicit?: string) {
  const fromContext = React.useContext(LocaleContext);
  const [browser, setBrowser] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!explicit && !fromContext) setBrowser(navigatorLocale());
  }, [explicit, fromContext]);
  return explicit ?? fromContext ?? browser ?? "en-GB";
}

/* ---- Direction ------------------------------------------------------------------ */

export interface DirectionProviderProps extends React.ComponentProps<"div"> {
  dir: "ltr" | "rtl";
  /** Render a wrapping element with the dir attribute (needed for CSS `rtl:`). Default true. */
  asWrapper?: boolean;
}

/**
 * DirectionProvider — tells every component (keyboard arrows, popover sides,
 * sliders, drawers…) which way text flows, and sets `dir` for the CSS.
 */
export function DirectionProvider({ dir, asWrapper = true, children, ...props }: DirectionProviderProps) {
  return (
    <DirectionPrimitive.Provider dir={dir}>
      {asWrapper ? (
        <div data-slot="direction-provider" dir={dir} {...props}>
          {children}
        </div>
      ) : (
        children
      )}
    </DirectionPrimitive.Provider>
  );
}

/* ---- FormatNumber ------------------------------------------------------------------ */

export interface FormatNumberProps extends Intl.NumberFormatOptions {
  value: number;
  locale?: string;
  className?: string;
}

/** FormatNumber — numbers, money, percentages and units in the reader's own format. */
export function FormatNumber({ value, locale, className, ...options }: FormatNumberProps) {
  const loc = useLocale(locale);
  const text = new Intl.NumberFormat(loc, options).format(value);
  return (
    <data value={value} className={className} data-slot="format-number" suppressHydrationWarning>
      {text}
    </data>
  );
}

/* ---- FormatByte ----------------------------------------------------------------------- */

export interface FormatByteProps {
  value: number;
  locale?: string;
  /** "byte" → kB, MB… ; "bit" → kb, Mb… */
  unit?: "byte" | "bit";
  unitDisplay?: "short" | "long" | "narrow";
  className?: string;
}

const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;
const BIT_UNITS = ["bit", "kilobit", "megabit", "gigabit", "terabit"] as const;

export function formatByte(value: number, locale: string, unit: "byte" | "bit" = "byte", unitDisplay: "short" | "long" | "narrow" = "short") {
  const units = unit === "bit" ? BIT_UNITS : BYTE_UNITS;
  let i = 0;
  let n = Math.abs(value);
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[i],
    unitDisplay,
    maximumFractionDigits: i ? 1 : 0,
  }).format(Math.sign(value) * n);
}

/** FormatByte — file sizes like “1.2 MB” in the reader's own format. */
export function FormatByte({ value, locale, unit = "byte", unitDisplay = "short", className }: FormatByteProps) {
  const loc = useLocale(locale);
  return (
    <data value={value} className={className} data-slot="format-byte" suppressHydrationWarning>
      {formatByte(value, loc, unit, unitDisplay)}
    </data>
  );
}
