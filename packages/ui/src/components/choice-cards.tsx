"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { selectFocusedRadioOnArrow } from "../lib/radio-arrow-fix";
import { CheckIcon } from "../lib/icons";

/**
 * CheckboxCard & RadioCard — whole cards that work like a checkbox or a radio.
 * Unchosen, a card lies flat on the page; chosen, it peels up into a sticker
 * with a mint check stamped in the corner.
 */

const cardBase = [
  "group relative flex w-full cursor-pointer items-start gap-3.5 rounded-[18px] p-4 pe-12 text-start",
  "border-2 border-line bg-surface text-fg",
  "transition-[border-color,box-shadow,translate,rotate,background-color] duration-(--yay-duration-base) ease-pop",
  "hover:border-fg-muted/60",
  "data-[state=checked]:border-(length:--yay-edge-width) data-[state=checked]:border-edge data-[state=checked]:shadow-sticker-lift",
  "data-[state=checked]:-translate-y-0.5 data-[state=checked]:-rotate-[0.6deg]",
  "motion-reduce:transition-colors motion-reduce:data-[state=checked]:translate-y-0 motion-reduce:data-[state=checked]:rotate-0",
  "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
  "disabled:cursor-not-allowed disabled:opacity-50",
];

function Stamp({ round }: { round?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute end-3.5 top-3.5 grid size-6 place-items-center border-2 transition-colors",
        round ? "rounded-full" : "rounded-[7px]",
        "border-line bg-sunken text-transparent",
        "group-data-[state=checked]:border-edge group-data-[state=checked]:bg-success group-data-[state=checked]:text-on-success group-data-[state=checked]:shadow-sticker",
      )}
    >
      <CheckIcon className="size-3.5 group-data-[state=checked]:animate-yay-stamp motion-reduce:animate-none!" />
    </span>
  );
}

export interface ChoiceCardContentProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Extra content on the right of the title, e.g. a price. */
  meta?: React.ReactNode;
}

function CardBody({
  title,
  description,
  icon,
  meta,
  titleId,
  descId,
}: ChoiceCardContentProps & { titleId: string; descId: string }) {
  return (
    <>
      {icon ? (
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-[12px] border-2 border-edge bg-sunken shadow-sticker transition-colors group-data-[state=checked]:bg-accent group-data-[state=checked]:text-on-accent [&_svg]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <span id={titleId} className="font-display text-base font-extrabold leading-tight">{title}</span>
          {meta ? <span className="font-display text-sm font-bold text-fg-muted">{meta}</span> : null}
        </span>
        {description ? <span id={descId} className="text-sm leading-snug text-fg-muted">{description}</span> : null}
      </span>
    </>
  );
}

/* ---- CheckboxCard ---------------------------------------------------------- */

export interface CheckboxCardProps
  extends Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, "title">,
    ChoiceCardContentProps {}

export function CheckboxCard({ className, title, description, icon, meta, ...props }: CheckboxCardProps) {
  const titleId = React.useId();
  const descId = React.useId();
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox-card"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn(cardBase, className)}
      {...props}
    >
      <CardBody title={title} description={description} icon={icon} meta={meta} titleId={titleId} descId={descId} />
      <Stamp />
    </CheckboxPrimitive.Root>
  );
}

/* ---- RadioCard --------------------------------------------------------------- */

export function RadioCardGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-card-group"
      className={cn("grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]", className)}
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        selectFocusedRadioOnArrow(e);
      }}
    />
  );
}

export interface RadioCardProps
  extends Omit<React.ComponentProps<typeof RadioGroupPrimitive.Item>, "title">,
    ChoiceCardContentProps {}

export function RadioCard({ className, title, description, icon, meta, ...props }: RadioCardProps) {
  const titleId = React.useId();
  const descId = React.useId();
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-card"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn(cardBase, className)}
      {...props}
    >
      <CardBody title={title} description={description} icon={icon} meta={meta} titleId={titleId} descId={descId} />
      <Stamp round />
    </RadioGroupPrimitive.Item>
  );
}
