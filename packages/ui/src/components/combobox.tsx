"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { Popover, PopoverAnchor } from "./popover";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronDownIcon } from "../lib/icons";
import { menuItem, menuSurface } from "../lib/surfaces";
import { useFieldControl, useFieldLabelId } from "./field";

/**
 * Combobox — type to filter a list, then pick one option.
 * Looks like Input with the yellow chevron sticker; the list is a sticker menu.
 *
 *   <Field label="Country">
 *     <Combobox options={countries} value={country} onValueChange={setCountry} />
 *   </Field>
 *
 * Keyboard: ArrowDown opens / moves, ArrowUp moves, Enter picks, Escape closes
 * (a second Escape clears the text). Focus always stays in the input.
 */

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Extra words that should match, e.g. a country code. */
  keywords?: string[];
}

export interface ComboboxProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> {
  options: ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  emptyText?: ReactNode;
  toggleLabel?: string;
}

export const Combobox = ({
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  emptyText = "No matches",
  toggleLabel = "Show options",
  placeholder = "Search…",
  className,
  onKeyDown,
  onBlur,
  ...props
}: ComboboxProps) => {
  const controlProps = useFieldControl(props) as ComponentProps<"input">;
  const labelId = useFieldLabelId();
  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const selected = options.find((o) => o.value === value) ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(selected?.label ?? "");
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const optionId = (i: number) => `${listId}-opt-${i}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  // when the value changes from outside, show its label
  useEffect(() => {
    if (!typing) setQuery(selected?.label ?? "");
  }, [selected?.label, typing]);

  const filtered = useMemo(() => {
    const q = typing ? query.trim().toLowerCase() : "";
    if (!q) return options;
    return options.filter((o) => [o.label, ...(o.keywords ?? [])].some((s) => s.toLowerCase().includes(q)));
  }, [options, query, typing]);

  const enabledIndexes = filtered.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  const openList = (startAt?: "selected" | "first" | "last") => {
    setOpen(true);
    const selIdx = filtered.findIndex((o) => o.value === value);
    if (startAt === "last") setActive(enabledIndexes[enabledIndexes.length - 1] ?? 0);
    else if (startAt === "selected" && selIdx >= 0) setActive(selIdx);
    else setActive(enabledIndexes[0] ?? 0);
  };

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (valueProp === undefined) setInner(option.value);
    onValueChange?.(option.value);
    setQuery(option.label);
    setTyping(false);
    setOpen(false);
  };

  const step = (delta: number) => {
    if (enabledIndexes.length === 0) return;
    const pos = enabledIndexes.indexOf(active);
    const next = pos < 0 ? enabledIndexes[delta > 0 ? 0 : enabledIndexes.length - 1]! : enabledIndexes[(pos + delta + enabledIndexes.length) % enabledIndexes.length]!;
    setActive(next);
    inputRef.current?.ownerDocument.getElementById(optionId(next))?.scrollIntoView?.({ block: "nearest" });
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList(e.altKey ? "selected" : "selected");
        else step(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList("last");
        else step(-1);
        break;
      case "Enter":
        if (open && filtered[active]) {
          e.preventDefault();
          choose(filtered[active]!);
        }
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
          setTyping(false);
          setQuery(selected?.label ?? "");
        } else if (query) {
          e.preventDefault();
          setQuery("");
          if (valueProp === undefined) setInner(null);
          onValueChange?.(null);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const activeOption = open && filtered[active] ? optionId(active) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          ref={anchorRef}
          data-slot="combobox"
          className={cn(
            "flex h-11 w-full min-w-0 items-center rounded-sticker border-2 border-line bg-surface ps-3.5 pe-1.5",
            "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
            "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
            "has-[input:focus-visible]:border-fg has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-dashed has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-focus",
            "has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger/5",
            "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-55",
            className,
          )}
        >
          <input
            ref={inputRef}
            {...controlProps}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeOption}
            autoComplete="off"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setTyping(true);
              if (!open) setOpen(true);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
            // select the shown label so typing replaces it instead of appending
            onFocus={(e) => {
              props.onFocus?.(e);
              e.currentTarget.select();
            }}
            onBlur={(e) => {
              onBlur?.(e);
              // leaving the field without picking restores the chosen label
              if (!anchorRef.current?.contains(e.relatedTarget as Node)) {
                setTyping(false);
                setQuery(selected?.label ?? "");
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed"
          />
          <button
            type="button"
            tabIndex={-1}
            aria-label={toggleLabel}
            aria-expanded={open}
            aria-controls={listId}
            disabled={controlProps.disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (open) setOpen(false);
              else openList("selected");
              inputRef.current?.focus();
            }}
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker",
              "transition-[rotate] duration-(--yay-duration-base) ease-pop motion-reduce:transition-none",
              open && "rotate-180",
            )}
          >
            <ChevronDownIcon className="size-4" />
          </button>
        </div>
      </PopoverAnchor>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          sideOffset={8}
          align="start"
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          // Radix catches Escape before the input does; close + restore the label here
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            setOpen(false);
            setTyping(false);
            setQuery(selected?.label ?? "");
          }}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (anchorRef.current?.contains(e.target as Node)) e.preventDefault();
          }}
          className={cn(
            menuSurface,
            "w-(--radix-popover-trigger-width) min-w-52 origin-(--radix-popover-content-transform-origin) max-h-[min(20rem,var(--radix-popover-content-available-height))]",
          )}
        >
          <div
            id={listId}
            role="listbox"
            aria-labelledby={controlProps["aria-label"] ? undefined : labelId}
            aria-label={controlProps["aria-label"] ?? (labelId ? undefined : "Options")}
          >
            {filtered.length === 0 ? (
              <div role="status" className="px-3 py-6 text-center font-display text-sm font-bold text-fg-muted">
                {emptyText}
              </div>
            ) : (
              filtered.map((o, i) => (
                <div
                  key={o.value}
                  id={optionId(i)}
                  role="option"
                  aria-selected={o.value === value}
                  aria-disabled={o.disabled || undefined}
                  data-highlighted={i === active ? "" : undefined}
                  data-disabled={o.disabled ? "" : undefined}
                  onMouseDown={(e) => e.preventDefault()}
                  onPointerMove={() => !o.disabled && setActive(i)}
                  onPointerLeave={() => setActive((a) => (a === i ? -1 : a))}
                  onClick={() => choose(o)}
                  className={cn(menuItem, "cursor-pointer pe-9")}
                >
                  {o.label}
                  {o.value === value ? (
                    <CheckIcon className="absolute end-3 animate-yay-stamp motion-reduce:animate-none" />
                  ) : null}
                </div>
              ))
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
};
