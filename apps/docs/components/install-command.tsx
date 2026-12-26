"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { ClipboardButton, cn } from "@yaykit/ui";

const managers = [
  { id: "pnpm", verb: "add" },
  { id: "npm", verb: "install" },
  { id: "yarn", verb: "add" },
  { id: "bun", verb: "add" },
] as const;

type Manager = (typeof managers)[number]["id"];

type InstallCommandProps = {
  pkg?: string;
  tone?: "surface" | "primary";
  variant?: "card" | "hero";
  className?: string;
};

const STORAGE_KEY = "yaykit-pm";
const CHANGE_EVENT = "yaykit-pm-change";
const DEFAULT_MANAGER: Manager = "pnpm";

const isManager = (value: unknown): value is Manager => managers.some(({ id }) => id === value);

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const readManager = (): Manager => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isManager(stored) ? stored : DEFAULT_MANAGER;
  } catch {
    return DEFAULT_MANAGER;
  }
};

let touched = false;

const chooseManager = (id: Manager) => {
  touched = true;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

const useManager = () => useSyncExternalStore(subscribe, readManager, () => DEFAULT_MANAGER);

/** False until someone picks a manager, so a remembered choice doesn't slide into place on page load. */
const useTouched = () => useSyncExternalStore(subscribe, () => touched, () => false);

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus";
const glide = "duration-500 ease-settle motion-reduce:transition-none";

type ManagerTabsProps = {
  current: Manager;
  animate: boolean;
  pillClassName: string;
  activeClassName: string;
  idleClassName: string;
  className?: string;
};

/** The names are monospaced, so the pill's place and width can be counted in `ch` instead of measured. */
const ManagerTabs = ({ current, animate, pillClassName, activeClassName, idleClassName, className }: ManagerTabsProps) => {
  const index = managers.findIndex(({ id }) => id === current);
  const before = managers.slice(0, index).reduce((sum, { id }) => sum + id.length, 0);
  const pill: CSSProperties = {
    insetInlineStart: `calc(${before}ch + ${index} * (2 * var(--tab-pad) + var(--tab-gap)))`,
    width: `calc(${current.length}ch + 2 * var(--tab-pad))`,
  };
  return (
    <div
      role="group"
      aria-label="Package manager"
      className={cn(
        "relative isolate flex gap-(--tab-gap) font-mono text-xs font-semibold [--tab-gap:2px] [--tab-pad:6px] sm:[--tab-pad:10px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        style={pill}
        className={cn("absolute inset-y-0 -z-10 rounded-[10px]", animate && `transition-[inset-inline-start,width] ${glide}`, pillClassName)}
      />
      {managers.map(({ id }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === current}
          onClick={() => chooseManager(id)}
          className={cn(
            "rounded-[10px] px-(--tab-pad) py-1 transition-colors",
            focusRing,
            id === current ? activeClassName : idleClassName,
          )}
        >
          {id}
        </button>
      ))}
    </div>
  );
};

type CommandTrackProps = {
  current: Manager;
  pkg: string;
  animate: boolean;
  promptClassName: string;
  className: string;
};

/** Every command sits side by side on one track. Choosing a manager slides its command in and blurs the rest. */
const CommandTrack = ({ current, pkg, animate, promptClassName, className }: CommandTrackProps) => {
  const index = managers.findIndex(({ id }) => id === current);
  return (
    <div
      dir="ltr"
      className="min-w-0 flex-1 overflow-hidden text-start [mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)]"
    >
      <div style={{ translate: `${index * -100}% 0` }} className={cn("flex", animate && `transition-[translate] ${glide}`)}>
        {managers.map(({ id, verb }) => {
          const active = id === current;
          return (
            <p
              key={id}
              aria-hidden={!active}
              className={cn(
                "m-0 flex w-full shrink-0 items-baseline gap-2 font-mono",
                animate && `transition-[filter,opacity] ${glide}`,
                !active && "select-none opacity-40 blur-[5px]",
                className,
              )}
            >
              <span aria-hidden="true" className={cn("select-none", promptClassName)}>
                $
              </span>
              <code>
                {[`${id} ${verb}`, ...pkg.split(" ")].map((part, i) => (
                  <span key={part}>
                    {i > 0 && " "}
                    <span className="whitespace-nowrap">{part}</span>
                  </span>
                ))}
              </code>
            </p>
          );
        })}
      </div>
      <span className="sr-only select-none" aria-live="polite">
        {animate ? `${current} selected` : ""}
      </span>
    </div>
  );
};

export const InstallCommand = ({ pkg = "@yaykit/ui", tone = "surface", variant = "card", className }: InstallCommandProps) => {
  const current = useManager();
  const animate = useTouched();
  const { verb } = managers.find(({ id }) => id === current) ?? managers[0];
  const command = `${current} ${verb} ${pkg}`;

  if (variant === "hero") {
    return (
      <div className={cn("flex w-full flex-col items-center gap-3 sm:w-[38rem]", className)}>
        <ManagerTabs
          current={current}
          animate={animate}
          className="text-sm [--tab-gap:4px] [--tab-pad:12px] sm:[--tab-pad:14px] [&>button]:py-1.5"
          pillClassName="bg-fg/10"
          activeClassName="text-fg"
          idleClassName="text-fg-muted hover:text-fg"
        />
        <div className="flex min-h-16 w-full items-center gap-1 rounded-[20px] border-2 border-line bg-surface pe-2.5">
          <CommandTrack
            current={current}
            pkg={pkg}
            animate={animate}
            promptClassName="text-fg-muted"
            className="py-3 ps-4 pe-3 text-[12px] sm:ps-5 sm:pe-4 sm:text-base"
          />
          <ClipboardButton value={command} size="sm" aria-label={`Copy the install command: ${command}`} className="shrink-0">
            <span className="max-sm:sr-only">Copy</span>
          </ClipboardButton>
        </div>
      </div>
    );
  }

  const onPrimary = tone === "primary";

  return (
    <div
      className={cn(
        "flex w-[min(100%,21rem)] flex-col overflow-hidden rounded-[18px] border-2 text-start",
        onPrimary
          ? "border-on-primary/25 bg-[color-mix(in_oklab,var(--yay-color-fg)_88%,var(--yay-color-primary))] text-canvas"
          : "border-line bg-surface shadow-sticker",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-1.5 border-b-2 border-dashed px-1 py-1.5 sm:gap-2 sm:px-1.5",
          onPrimary ? "border-canvas/15" : "border-line",
        )}
      >
        <ManagerTabs
          current={current}
          animate={animate}
          pillClassName={onPrimary ? "bg-canvas" : "bg-sunken"}
          activeClassName="text-fg"
          idleClassName={onPrimary ? "text-canvas/75 hover:text-canvas" : "text-fg-muted hover:text-fg"}
        />
        <ClipboardButton value={command} size="sm" aria-label={`Copy the install command: ${command}`} className="shrink-0">
          <span className="max-sm:sr-only">Copy</span>
        </ClipboardButton>
      </div>
      <CommandTrack
        current={current}
        pkg={pkg}
        animate={animate}
        promptClassName={onPrimary ? "text-canvas/45" : "text-fg-muted"}
        className="px-4 py-3.5 text-[13px] sm:text-sm"
      />
    </div>
  );
};
