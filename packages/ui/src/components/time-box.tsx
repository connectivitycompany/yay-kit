"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { floatingSurface } from "../lib/surfaces";
import { Input } from "./input";
import { Popover, PopoverAnchor } from "./popover";
import { usePortalContainer } from "./utilities";

/* A time you can type or pick from our own list, in place of the browser's. Shared inside the kit, not exported. */

const pad = (n: number) => String(n).padStart(2, "0");

/** Reads "9", "930", "9:30", "9.30 pm" or "21". Gives "HH:mm", or null if it isn't a time. */
export const parseTime = (text: string, pm = "pm"): string | null => {
  const t = text.trim().toLowerCase().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
  const m = /^\D*?(\d{1,2})(?:\s*[:.h]\s*(\d{2})|(\d{2}))?(?!\d)(.*)$/.exec(t);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? m[3] ?? 0), rest = t.replace(/[\d:.\s]/g, "");
  const late = rest.startsWith("p") || (rest !== "" && rest === pm.toLowerCase().replace(/[.\s]/g, "")), early = !late && rest.startsWith("a");
  if ((late || early) && (h < 1 || h > 12)) return null;
  if (late || early) h = (h % 12) + (late ? 12 : 0);
  return h > 23 || min > 59 ? null : `${pad(h)}:${pad(min)}`;
};

export interface TimeBoxProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> {
  /** "09:30", on a 24 hour clock. */
  value: string;
  onValueChange: (value: string) => void;
  locale: string;
  /** Minutes between the times in the list. */
  every?: number;
}

export const TimeBox = ({ value, onValueChange, locale, every = 30, className, "aria-label": label, ...props }: TimeBoxProps) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null), id = useId();
  // the list arrives a moment after opening, so it is state: that is when it can scroll
  const [ul, setUl] = useState<HTMLUListElement | null>(null);
  const container = usePortalContainer();
  const f = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }), [locale]);
  const show = (t: string) => f.format(new Date(2026, 0, 1, Number(t.slice(0, 2)), Number(t.slice(3, 5))));
  const pm = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(new Date(2026, 0, 1, 15)).find((p) => p.type === "dayPeriod")?.value, [locale]);
  // an odd time like 10:02 gets its own place in the list
  const times = useMemo(() => [...new Set([...Array.from({ length: Math.floor(1440 / every) }, (_, i) => `${pad(Math.floor((i * every) / 60))}:${pad((i * every) % 60)}`), value])].sort(), [every, value]);

  const close = () => { setOpen(false); setActive(-1); };
  const choose = (t: string) => { setText(null); close(); if (t !== value) onValueChange(t); };
  const commit = () => {
    const t = text === null ? null : parseTime(text, pm);
    setText(null);
    close();
    if (t && t !== value) onValueChange(t);
  };
  // open on the time that's set, or on whatever the arrow keys reached
  useLayoutEffect(() => {
    const li = ul?.children[active < 0 ? times.indexOf(value) : active] as HTMLElement | undefined;
    if (!ul || !li) return;
    if (active < 0) ul.scrollTop = li.offsetTop - ul.clientHeight / 2 + li.offsetHeight / 2;
    else li.scrollIntoView?.({ block: "nearest" });
  }, [ul, active, times, value]);

  return (
    <Popover open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <PopoverAnchor asChild>
        <div ref={box} className={cn("relative", className)}>
          <Input
            {...props}
            role="combobox"
            aria-label={label}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? id : undefined}
            aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
            autoComplete="off"
            value={text ?? show(value)}
            className="w-full px-1 text-center tabular-nums @max-sm:text-[0.95rem] @max-sm:tracking-tight @sm:pe-9 @sm:ps-3.5 @sm:text-start"
            onClick={() => setOpen(true)}
            onChange={(e) => { setText(e.target.value); setActive(-1); }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const from = active < 0 ? times.indexOf(value) : active;
                setActive(open ? Math.min(times.length - 1, Math.max(0, from + (e.key === "ArrowDown" ? 1 : -1))) : from);
                setOpen(true);
              } else if (e.key === "Enter") {
                if (open || text !== null) e.preventDefault();
                if (open && active >= 0) choose(times[active]!);
                else commit();
              } else if (e.key === "Escape" && (open || text !== null)) {
                e.stopPropagation();
                setText(null);
                close();
              }
            }}
          />
          <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4.5 text-fg-muted @max-sm:hidden" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
        </div>
      </PopoverAnchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          role="presentation"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => { if (box.current?.contains(e.target as Node)) e.preventDefault(); }}
          className={cn(floatingSurface, "w-(--radix-popover-trigger-width) min-w-34 overflow-hidden")}
        >
          <ul ref={setUl} id={id} role="listbox" aria-label={label} className="yay-menu relative m-0 max-h-64 list-none overflow-y-auto p-1.5">
            {times.map((t, i) => (
              <li key={t} id={`${id}-${i}`} role="option" aria-selected={t === value} onPointerDown={(e) => e.preventDefault()} onClick={() => choose(t)} className={cn("flex min-h-10 cursor-pointer items-center rounded-[10px] px-3 font-medium tabular-nums", t === value ? "bg-primary font-bold text-on-primary" : "hover:bg-fg/8", i === active && "outline-2 -outline-offset-2 outline-solid outline-focus", i === active && t !== value && "bg-fg/8")}>{show(t)}</li>
            ))}
          </ul>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
};
