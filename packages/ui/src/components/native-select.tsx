"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "../lib/icons";
import { useFieldControl } from "./field";

/**
 * NativeSelect — the browser's own <select>, dressed as a paper slot with the
 * yellow chevron sticker. Best on phones (native picker), in long forms, and
 * when the form must work without JavaScript. Works inside <Field>.
 */
export const NativeSelect = ({ className, children, ...props }: ComponentProps<"select">) => {
  const controlProps = useFieldControl(props);
  return (
    <div data-slot="native-select" className={cn("relative h-11 w-full", className)}>
      <select
        className={cn(
          "h-full w-full min-w-0 cursor-pointer appearance-none rounded-sticker border-2 border-line bg-surface ps-3.5 pe-12 text-base text-fg",
          "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
          "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
          "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
          "aria-invalid:border-danger aria-invalid:bg-danger/5",
          "disabled:cursor-not-allowed disabled:opacity-55",
        )}
        {...controlProps}
      >
        {children}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1.5 end-1.5 grid aspect-square place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker"
      >
        <ChevronDownIcon className="size-4" />
      </span>
    </div>
  );
};
