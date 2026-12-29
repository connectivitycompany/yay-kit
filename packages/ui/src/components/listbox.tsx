"use client";

import { useId, useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { menuItem } from "../lib/surfaces";

/**
 * Listbox — an always-visible list you pick from (one or many).
 * The list itself takes focus; arrows move the highlighter, Space/Enter
 * picks, Home/End jump, and typing a letter jumps to a match.
 */

export interface ListboxOption {
  value: string;
  label: ReactNode;
  /** Text used for type-to-jump when label isn't a string. */
  textValue?: string;
  description?: ReactNode;
  disabled?: boolean;
}

interface Base extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  options: ListboxOption[];
  label?: string;
}
export interface ListboxSingleProps extends Base {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface ListboxMultipleProps extends Base {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type ListboxProps = ListboxSingleProps | ListboxMultipleProps;

export const Listbox = (props: ListboxProps) => {
  const { options, label, multiple = false, value: valueProp, defaultValue, onValueChange, className, ...rest } = props as Base & {
    multiple?: boolean;
    value?: string | string[] | null;
    defaultValue?: string | string[] | null;
    onValueChange?: (v: never) => void;
  };
  const [inner, setInner] = useState<string[]>(() => {
    const d = defaultValue;
    return Array.isArray(d) ? d : d ? [d] : [];
  });
  const selected: string[] = valueProp === undefined ? inner : Array.isArray(valueProp) ? valueProp : valueProp ? [valueProp] : [];
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  const [active, setActive] = useState(() => {
    const i = options.findIndex((o) => selected.includes(o.value));
    return i >= 0 ? i : (enabled[0] ?? 0);
  });
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [focused, setFocused] = useState(false);
  const [hovering, setHovering] = useState(false);

  const commit = (next: string[]) => {
    if (valueProp === undefined) setInner(next);
    (onValueChange as ((v: string[] | string | null) => void) | undefined)?.(multiple ? next : (next[0] ?? null));
  };

  const toggle = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    setActive(i);
    if (multiple) commit(selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
    else commit([o.value]);
  };

  const move = (to: number) => {
    setActive(to);
    listRef.current?.ownerDocument.getElementById(`${id}-${to}`)?.scrollIntoView?.({ block: "nearest" });
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    const pos = enabled.indexOf(active);
    // any navigation key ends the current type-to-jump word
    if (e.key.length !== 1) typed.current.text = "";
    if (e.key === "ArrowDown") move(enabled[Math.min(enabled.length - 1, pos + 1)]!);
    else if (e.key === "ArrowUp") move(enabled[Math.max(0, pos - 1)]!);
    else if (e.key === "Home") move(enabled[0]!);
    else if (e.key === "End") move(enabled[enabled.length - 1]!);
    else if (e.key === " " || e.key === "Enter") toggle(active);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const text = (o: ListboxOption) => (o.textValue ?? (typeof o.label === "string" ? o.label : "")).toLowerCase();
      const hit = enabled.find((i) => text(options[i]!).startsWith(typed.current.text));
      if (hit !== undefined) move(hit);
      else return;
    } else return;
    e.preventDefault();
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      aria-activedescendant={options[active] ? `${id}-${active}` : undefined}
      data-slot="listbox"
      onKeyDown={handleKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      className={cn(
        "flex max-h-72 flex-col gap-0.5 overflow-y-auto rounded-[18px] border-(length:--yay-edge-width) border-edge bg-surface p-1.5 shadow-sticker",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        className,
      )}
      {...rest}
    >
      {options.map((o, i) => {
        const isSel = selected.includes(o.value);
        return (
          <div
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={isSel}
            aria-disabled={o.disabled || undefined}
            // only show the highlighter while the list is in use
            data-highlighted={i === active && (focused || hovering) ? "" : undefined}
            data-disabled={o.disabled ? "" : undefined}
            onClick={() => toggle(i)}
            onPointerMove={() => !o.disabled && setActive(i)}
            className={cn(menuItem, "cursor-pointer items-start gap-3")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center border-2 transition-colors",
                multiple ? "rounded-[6px]" : "rounded-full",
                isSel ? "border-edge bg-primary text-on-primary shadow-sticker" : "border-line bg-surface",
              )}
            >
              {isSel ? (multiple ? <CheckIcon className="size-3" /> : <span className="size-2 rounded-full bg-current" />) : null}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold">{o.label}</span>
              {o.description ? <span className="text-sm opacity-75">{o.description}</span> : null}
            </span>
          </div>
        );
      })}
    </div>
  );
};
