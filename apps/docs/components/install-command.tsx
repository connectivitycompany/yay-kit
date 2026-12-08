"use client";

import { useSyncExternalStore } from "react";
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
  variant?: "card" | "inline";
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

const chooseManager = (id: Manager) => {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

const useManager = () => useSyncExternalStore(subscribe, readManager, () => DEFAULT_MANAGER);

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus";

export const InstallCommand = ({ pkg = "@yaykit/ui", tone = "surface", variant = "card", className }: InstallCommandProps) => {
  const current = useManager();
  const { verb } = managers.find(({ id }) => id === current) ?? managers[0];
  const command = `${current} ${verb} ${pkg}`;

  if (variant === "inline") {
    const next = managers[(managers.findIndex(({ id }) => id === current) + 1) % managers.length]?.id ?? DEFAULT_MANAGER;
    return (
      <div
        className={cn(
          "flex min-h-12 w-full items-center gap-2 rounded-[16px] border-2 border-line bg-surface ps-3.5 pe-1.5 font-mono text-[12px] sm:w-[32rem] sm:text-sm",
          className,
        )}
      >
        <span aria-hidden="true" className="select-none text-fg-muted max-sm:hidden">
          $
        </span>
        <p className="m-0 flex min-w-0 flex-1 items-baseline gap-[1ch] overflow-x-auto whitespace-nowrap py-3">
          <button
            type="button"
            onClick={() => chooseManager(next)}
            aria-label={`Package manager: ${current}. Switch to ${next}`}
            className={cn("rounded-[6px] font-semibold text-primary underline decoration-dotted underline-offset-4 hover:decoration-solid", focusRing)}
          >
            {current}
          </button>
          <code aria-live="polite">
            {verb} {pkg}
          </code>
        </p>
        <ClipboardButton value={command} size="sm" aria-label={`Copy the install command: ${command}`} className="shrink-0">
          <span className="max-sm:sr-only">Copy</span>
        </ClipboardButton>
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
        <div role="group" aria-label="Package manager" className="flex gap-0.5">
          {managers.map(({ id }) => {
            const active = id === current;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => chooseManager(id)}
                className={cn(
                  "rounded-[10px] px-1.5 py-1 font-mono text-xs font-semibold transition-colors sm:px-2.5",
                  focusRing,
                  onPrimary
                    ? active
                      ? "bg-canvas text-fg"
                      : "text-canvas/75 hover:bg-canvas/10 hover:text-canvas"
                    : active
                      ? "bg-sunken text-fg"
                      : "text-fg-muted hover:bg-fg/5 hover:text-fg",
                )}
              >
                {id}
              </button>
            );
          })}
        </div>
        <ClipboardButton value={command} size="sm" aria-label={`Copy the install command: ${command}`} className="shrink-0" />
      </div>
      <p className="m-0 flex items-baseline gap-2 overflow-x-auto whitespace-nowrap px-4 py-3.5 font-mono text-[13px] sm:text-sm">
        <span aria-hidden="true" className={cn("select-none", onPrimary ? "text-canvas/45" : "text-fg-muted")}>
          $
        </span>
        <code aria-live="polite">{command}</code>
      </p>
    </div>
  );
};
