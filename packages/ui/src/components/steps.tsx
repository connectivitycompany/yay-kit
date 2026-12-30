"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";

/**
 * Steps — progress through a multi-step flow. Done steps get a mint check
 * stamp, the current one is a tilted tomato sticker, upcoming ones are dashed
 * outlines waiting to be filled. The connector line turns solid as you go.
 *
 *   <Steps current={1} steps={[{ title: "Design" }, { title: "Print" }, { title: "Ship" }]} />
 */

export interface StepItem {
  title: ReactNode;
  description?: ReactNode;
}

export interface StepsProps extends Omit<ComponentProps<"ol">, "onChange"> {
  steps: StepItem[];
  /** Index of the current step (0-based). steps.length means "all done". */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** Make finished steps clickable to jump back. */
  onStepClick?: (index: number) => void;
  completedLabel?: string;
}

export const Steps = ({
  steps,
  current,
  orientation = "horizontal",
  onStepClick,
  completedLabel = "completed",
  className,
  ...props
}: StepsProps) => {
  const vertical = orientation === "vertical";
  return (
    <ol
      data-slot="steps"
      data-orientation={orientation}
      className={cn("flex w-full", vertical ? "flex-col" : "flex-row items-start", className)}
      {...props}
    >
      {steps.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming";
        const last = i === steps.length - 1;
        const marker = (
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 grid size-10 shrink-0 place-items-center rounded-full font-display font-extrabold",
              "transition-[background-color,rotate,box-shadow] duration-(--yay-duration-base) ease-pop",
              state === "done" && "border-[3px] border-edge bg-success text-on-success shadow-sticker",
              state === "current" && "-rotate-6 border-[3px] border-edge bg-primary text-on-primary shadow-sticker-lift motion-reduce:rotate-0",
              state === "upcoming" && "border-2 border-dashed border-fg-muted/50 bg-surface text-fg-muted",
            )}
          >
            {state === "done" ? <CheckIcon className="size-4.5 animate-yay-stamp motion-reduce:animate-none" /> : i + 1}
          </span>
        );
        const clickable = onStepClick && state === "done";
        return (
          <li
            key={i}
            aria-current={state === "current" ? "step" : undefined}
            className={cn("relative flex flex-1", vertical ? "gap-4 pb-8 last:pb-0" : "flex-col items-center gap-2.5 text-center")}
          >
            {/* connector */}
            {!last ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute",
                  vertical
                    ? "start-5 top-10 bottom-0 -ms-px w-0 border-s-2"
                    : "start-[calc(50%+1.5rem)] end-[calc(-50%+1.5rem)] top-5 h-0 border-t-2",
                  i < current ? "border-solid border-success" : "border-dashed border-line",
                )}
              />
            ) : null}
            {clickable ? (
              <button
                type="button"
                onClick={() => onStepClick(i)}
                className="rounded-full outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus"
                aria-label={`${typeof step.title === "string" ? step.title : `Step ${i + 1}`}, ${completedLabel}. Go back to this step`}
              >
                {marker}
              </button>
            ) : (
              marker
            )}
            <span className={cn("flex min-w-0 flex-col gap-0.5", vertical ? "pt-1.5" : "px-2")}>
              <span className={cn("font-display text-sm font-extrabold leading-tight min-w-0 wrap-anywhere", state === "upcoming" && "text-fg-muted")}>
                {step.title}
                {state === "done" ? <span className="sr-only"> ({completedLabel})</span> : null}
              </span>
              {step.description ? <span className="text-xs leading-snug text-fg-muted min-w-0 wrap-anywhere">{step.description}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
};
