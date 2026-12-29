"use client";

import { useMemo, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { encodeQr, type QrLevel } from "../lib/qr";

/**
 * QrCode — turns a link or text into a scannable code, printed on a white
 * sticker (QR codes need dark-on-light, so it stays light in dark mode too).
 * A `logo` sits on a little sticker in the middle; that switches the error
 * correction to H so the code still scans with the centre covered.
 */

export interface QrCodeProps extends Omit<ComponentProps<"figure">, "children"> {
  value: string;
  /** Accessible name. Defaults to "QR code for <value>". */
  label?: string;
  size?: number;
  level?: QrLevel;
  logo?: ReactNode;
  caption?: ReactNode;
}

export const QrCode = ({ value, label, size = 176, level, logo, caption, className, ...props }: QrCodeProps) => {
  const ecl: QrLevel = logo ? "H" : (level ?? "M");
  const result = useMemo(() => {
    try {
      return { matrix: encodeQr(value, ecl), error: null as string | null };
    } catch (e) {
      return { matrix: null, error: (e as Error).message };
    }
  }, [value, ecl]);

  const quiet = 4;
  const n = result.matrix ? result.matrix.length + quiet * 2 : 21;
  const path = useMemo(() => {
    if (!result.matrix) return "";
    let d = "";
    result.matrix.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) d += `M${x + quiet},${y + quiet}h1v1h-1z`;
      }),
    );
    return d;
  }, [result.matrix]);

  return (
    <figure data-slot="qr-code" className={cn("m-0 inline-flex flex-col items-center gap-2", className)} {...props}>
      <div className="relative rounded-[18px] border-[5px] border-[#ffffff] bg-[#ffffff] p-1 shadow-sticker-lift ring-1 ring-cutline">
        {result.matrix ? (
          <svg
            role="img"
            aria-label={label ?? `QR code for ${value}`}
            viewBox={`0 0 ${n} ${n}`}
            width={size}
            height={size}
            shapeRendering="crispEdges"
            className="block"
          >
            <path d={path} fill="#1d1a2b" />
          </svg>
        ) : (
          <div role="alert" className="grid place-items-center p-4 text-center text-sm font-semibold text-[#b52a12]" style={{ width: size, height: size }}>
            {result.error}
          </div>
        )}
        {logo && result.matrix ? (
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 -rotate-6 place-items-center rounded-[10px] border-[3px] border-[#ffffff] bg-[#ffc531] font-display font-extrabold text-[#1d1a2b] shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
            style={{ width: size * 0.22, height: size * 0.22, fontSize: size * 0.1 }}
          >
            {logo}
          </span>
        ) : null}
      </div>
      {caption ? <figcaption className="max-w-[16rem] break-all text-center text-xs text-fg-muted">{caption}</figcaption> : null}
    </figure>
  );
};
