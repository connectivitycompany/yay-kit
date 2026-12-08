"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { menuItem, menuSeparator } from "../lib/surfaces";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { isTouchDevice } from "../lib/input-modality";

/**
 * Command — a search box over a list of actions. Type to filter, arrow keys to
 * move, Enter to run. Put it in a page, a popover, or the ⌘K CommandDialog.
 *
 *   <Command label="Commands">
 *     <CommandInput placeholder="Type a command…" />
 *     <CommandList>
 *       <CommandEmpty>Nothing found.</CommandEmpty>
 *       <CommandGroup heading="Packs">
 *         <CommandItem onSelect={newPack}>New pack</CommandItem>
 *       </CommandGroup>
 *     </CommandList>
 *   </Command>
 *
 * ARIA: the input is a combobox that owns a listbox; the active option is
 * announced with aria-activedescendant, so focus never leaves the input.
 */

interface CommandContextValue {
  query: string;
  setQuery: (q: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  listId: string;
  count: number;
  label: string;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

function useCommand() {
  const ctx = React.useContext(CommandContext);
  if (!ctx) throw new Error("Command parts must be used inside <Command>.");
  return ctx;
}

/** Default matcher: every word of the query appears in the value or keywords. */
export function defaultCommandFilter(query: string, haystack: string[]) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const text = haystack.join(" ").toLowerCase();
  return words.every((w) => text.includes(w));
}

const CommandFilterContext = React.createContext(defaultCommandFilter);

export interface CommandProps extends React.ComponentProps<"div"> {
  /** Accessible name for the list, e.g. "Commands". */
  label?: string;
  filter?: (query: string, haystack: string[]) => boolean;
  /** Controlled search text. */
  search?: string;
  onSearchChange?: (search: string) => void;
}

export function Command({
  label = "Commands",
  filter = defaultCommandFilter,
  search,
  onSearchChange,
  className,
  children,
  onKeyDown,
  ...props
}: CommandProps) {
  const [innerQuery, setInnerQuery] = React.useState("");
  const query = search ?? innerQuery;
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [count, setCount] = React.useState(0);
  const listId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);

  const setQuery = React.useCallback(
    (q: string) => {
      if (search === undefined) setInnerQuery(q);
      onSearchChange?.(q);
    },
    [search, onSearchChange],
  );

  const options = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []);

  // keep count + active option in sync with what's rendered
  React.useLayoutEffect(() => {
    const all = rootRef.current?.querySelectorAll('[role="option"]').length ?? 0;
    if (all !== count) setCount(all);
    const enabled = options();
    const stillThere = activeId !== null && enabled.some((o) => o.id === activeId);
    if (!stillThere) {
      const next = query ? (enabled[0]?.id ?? null) : null;
      if (next !== activeId) setActiveId(next);
    }
  });

  React.useEffect(() => {
    if (!activeId) return;
    rootRef.current?.ownerDocument.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);

  function move(delta: number | "first" | "last") {
    const list = options();
    if (list.length === 0) return;
    const i = list.findIndex((o) => o.id === activeId);
    const last = list.length - 1;
    const next =
      delta === "first"
        ? 0
        : delta === "last"
          ? last
          : i < 0
            ? delta > 0
              ? 0
              : last
            : (i + delta + list.length) % list.length;
    setActiveId(list[next]!.id);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Home: () => move("first"),
      End: () => move("last"),
      Enter: () => activeId && rootRef.current?.ownerDocument.getElementById(activeId)?.click(),
    };
    // Home/End only steal the keys when the input is empty, so editing text still works
    if ((e.key === "Home" || e.key === "End") && query) return;
    const fn = keys[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }

  const value = React.useMemo(
    () => ({ query, setQuery, activeId, setActiveId, listId, count, label }),
    [query, setQuery, activeId, listId, count, label],
  );

  return (
    <CommandContext.Provider value={value}>
      <CommandFilterContext.Provider value={filter}>
        <div
          ref={rootRef}
          data-slot="command"
          onKeyDown={handleKeyDown}
          className={cn(
            "flex w-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </CommandFilterContext.Provider>
    </CommandContext.Provider>
  );
}

export function CommandInput({ className, placeholder = "Search…", ...props }: React.ComponentProps<"input">) {
  const { query, setQuery, activeId, listId, label } = useCommand();
  return (
    <div data-slot="command-input" className="flex items-center gap-3 border-b-2 border-dashed border-line px-4">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5 20 20" />
      </svg>
      <input
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={activeId ?? undefined}
        aria-autocomplete="list"
        aria-label={props["aria-label"] ?? label}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={cn("h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-fg-muted", className)}
        {...props}
      />
    </div>
  );
}

export function CommandList({ className, ...props }: React.ComponentProps<"div">) {
  const { listId, label } = useCommand();
  return (
    <div
      id={listId}
      role="listbox"
      aria-label={label}
      data-slot="command-list"
      className={cn("max-h-80 overflow-y-auto overscroll-contain p-1.5", className)}
      {...props}
    />
  );
}

export function CommandEmpty({ className, ...props }: React.ComponentProps<"div">) {
  const { count } = useCommand();
  if (count > 0) return null;
  return (
    <div
      data-slot="command-empty"
      role="status"
      className={cn("px-4 py-10 text-center font-display font-bold text-fg-muted", className)}
      {...props}
    />
  );
}

export function CommandGroup({
  heading,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { heading?: React.ReactNode }) {
  const headingId = React.useId();
  const { query } = useCommand(); // re-render when the search changes
  const ref = React.useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = React.useState(false);
  // a group with no matching options disappears (and leaves the a11y tree)
  React.useLayoutEffect(() => {
    const none = !ref.current?.querySelector('[role="option"]');
    if (none !== empty) setEmpty(none);
  });
  void query;
  return (
    <div
      ref={ref}
      data-slot="command-group"
      role="group"
      aria-labelledby={heading ? headingId : undefined}
      hidden={empty}
      className={className}
      {...props}
    >
      {heading ? (
        <div id={headingId} className="px-3 pb-1 pt-2.5 font-display text-[0.7rem] font-bold uppercase tracking-[0.1em] text-fg-muted">
          {heading}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export interface CommandItemProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Text used for filtering. Defaults to the item's text when children is a string. */
  value?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
  /** Keep showing this item whatever the search says. */
  forceMount?: boolean;
}

export function CommandItem({
  value,
  keywords = [],
  disabled = false,
  onSelect,
  forceMount = false,
  className,
  children,
  ...props
}: CommandItemProps) {
  const { query, activeId, setActiveId } = useCommand();
  const filter = React.useContext(CommandFilterContext);
  const id = React.useId();
  const text = value ?? (typeof children === "string" ? children : "");

  if (!forceMount && query && !filter(query, [text, ...keywords])) return null;
  const active = activeId === id;

  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-slot="command-item"
      data-highlighted={active ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      onPointerMove={() => !disabled && !active && setActiveId(id)}
      onPointerLeave={() => active && setActiveId(null)}
      onClick={() => !disabled && onSelect?.(text)}
      className={cn(menuItem, "cursor-pointer", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CommandSeparator({ className, ...props }: React.ComponentProps<"div">) {
  const { query } = useCommand();
  if (query) return null;
  return <div role="separator" data-slot="command-separator" className={cn(menuSeparator, className)} {...props} />;
}

export function CommandShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-shortcut"
      className={cn(
        "ms-auto rounded-[6px] border-2 border-line bg-sunken px-1.5 py-px font-mono text-[0.7rem] font-semibold text-fg-muted",
        "in-data-highlighted:border-current/25 in-data-highlighted:bg-transparent in-data-highlighted:text-current",
        className,
      )}
      {...props}
    />
  );
}

/* ---- ⌘K dialog --------------------------------------------------------------- */

export interface CommandDialogProps extends Omit<CommandProps, "title"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
}

export function CommandDialog({
  open,
  onOpenChange,
  title = "Command menu",
  description = "Search for a command to run.",
  className,
  children,
  ...props
}: CommandDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="top-[18%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(e) => {
          if (isTouchDevice()) return;
          e.preventDefault();
          (e.currentTarget as HTMLElement).querySelector<HTMLInputElement>('[data-slot="command-input"] input')?.focus();
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command className={cn("rounded-none border-0 shadow-none", className)} {...props}>
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

/** Opens something on ⌘K / Ctrl+K (or another key). */
export function useCommandShortcut(onTrigger: () => void, key = "k") {
  React.useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key.toLowerCase() === key && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onTrigger();
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [onTrigger, key]);
}
