"use client";

import * as React from "react";
import { ClipboardButton, cn } from "@yaykit/ui";

const managers = [
  { id: "pnpm", cmd: "pnpm add" },
  { id: "npm", cmd: "npm install" },
  { id: "yarn", cmd: "yarn add" },
  { id: "bun", cmd: "bun add" },
] as const;
type Manager = (typeof managers)[number]["id"];

const KEY = "yaykit-pm";
const EVENT = "yaykit-pm-change";

// One shared choice: pick npm in the hero and the closing block follows, and it's remembered next visit.
function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
function read(): Manager {
  try {
    const v = localStorage.getItem(KEY);
    return managers.some((m) => m.id === v) ? (v as Manager) : "pnpm";
  } catch {
    return "pnpm";
  }
}
function choose(id: Manager) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode: still switches for this page */
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The install line with a package-manager switch (pnpm, npm, yarn, bun) and a copy button.
 * A small terminal card; it has a fixed width, so switching managers never moves anything around it.
 */
export function InstallCommand({ pkg = "@yaykit/ui", tone = "surface", className }: { pkg?: string; tone?: "surface" | "primary"; className?: string }) {
  const current = React.useSyncExternalStore(subscribe, read, () => "pnpm" as Manager);
  const command = `${managers.find((m) => m.id === current)!.cmd} ${pkg}`;
  const onPrimary = tone === "primary";

  return (
    <div
      className={cn(
        "flex w-[min(100%,21rem)] flex-col overflow-hidden rounded-[18px] border-2 text-start",
        onPrimary ? "border-on-primary/25 bg-[color-mix(in_oklab,var(--yay-color-fg)_88%,var(--yay-color-primary))] text-canvas" : "border-line bg-surface shadow-sticker",
        className,
      )}
    >
      {/* top bar: package managers, then copy */}
      <div
        className={cn(
          "flex items-center justify-between gap-1.5 border-b-2 border-dashed px-1 py-1.5 sm:gap-2 sm:px-1.5",
          onPrimary ? "border-canvas/15" : "border-line",
        )}
      >
        <div role="group" aria-label="Package manager" className="flex gap-0.5">
          {managers.map((m) => {
            const active = m.id === current;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(m.id)}
                className={cn(
                  "rounded-[10px] px-1.5 py-1 font-mono text-xs sm:px-2.5 font-semibold outline-none transition-colors",
                  "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                  onPrimary
                    ? active
                      ? "bg-canvas text-fg"
                      : "text-canvas/75 hover:bg-canvas/10 hover:text-canvas"
                    : active
                      ? "bg-sunken text-fg"
                      : "text-fg-muted hover:bg-fg/5 hover:text-fg",
                )}
              >
                {m.id}
              </button>
            );
          })}
        </div>
        <ClipboardButton value={command} size="sm" aria-label={`Copy the install command: ${command}`} className="shrink-0" />
      </div>
      {/* the command; the box is a fixed width, so switching managers never moves anything */}
      <p className="m-0 flex items-baseline gap-2 whitespace-nowrap px-4 py-3.5 font-mono text-[13px] sm:text-sm">
        <span aria-hidden="true" className={cn("select-none", onPrimary ? "text-canvas/45" : "text-fg-muted")}>
          $
        </span>
        <code aria-live="polite">{command}</code>
      </p>
    </div>
  );
}
