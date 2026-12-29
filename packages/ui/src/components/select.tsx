"use client";

import type { ComponentProps } from "react";
import { Select as SelectPrimitive } from "radix-ui";
import { anchored } from "../lib/anchored";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "../lib/icons";
import { menuItem, menuLabel, menuSeparator, menuSurface } from "../lib/surfaces";
import { useFieldControl } from "./field";

/**
 * Select — the trigger is a paper slot like Input (so it sits in a Field),
 * the list is a sticker menu. Chosen item gets a stamped check.
 *
 *   <Field label="Finish">
 *     <Select defaultValue="matte">
 *       <SelectTrigger><SelectValue placeholder="Pick one" /></SelectTrigger>
 *       <SelectContent>
 *         <SelectItem value="matte">Matte</SelectItem>
 *       </SelectContent>
 *     </Select>
 *   </Field>
 */

const { Root, useAnchor } = anchored<ComponentProps<typeof SelectPrimitive.Root>>(SelectPrimitive.Root);

/** Its list closes by itself when the select leaves the page. */
export const Select = Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

export const SelectTrigger = ({
  className,
  children,
  ref,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) => {
  const controlProps = useFieldControl(props);
  const anchorRef = useAnchor(ref);
  return (
    <SelectPrimitive.Trigger
      ref={anchorRef}
      data-slot="select-trigger"
      className={cn(
        "group flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-sticker border-2 border-line bg-surface ps-3.5 pe-1.5 text-start text-base text-fg",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
        "transition-[border-color,background-color] duration-(--yay-duration-base) ease-settle",
        "hover:border-fg-muted/60 data-[state=open]:border-fg",
        "data-placeholder:text-fg-muted",
        "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        "aria-invalid:border-danger aria-invalid:bg-danger/5",
        "disabled:cursor-not-allowed disabled:opacity-55",
        "[&>span]:truncate",
        className,
      )}
      {...controlProps}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker",
            "transition-[rotate] duration-(--yay-duration-base) ease-pop group-data-[state=open]:rotate-180",
            "motion-reduce:transition-none",
          )}
        >
          <ChevronDownIcon className="size-4" />
        </span>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
};

export const SelectContent = ({
  className,
  children,
  position = "popper",
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) => (
  <SelectPrimitive.Portal container={usePortalContainer()}>
    <SelectPrimitive.Content
      data-slot="select-content"
      position={position}
      sideOffset={position === "popper" ? 8 : undefined}
      collisionPadding={12}
      className={cn(
        menuSurface,
        "relative max-h-(--radix-select-content-available-height) origin-(--radix-select-content-transform-origin) overflow-hidden p-0",
        position === "popper" && "min-w-(--radix-select-trigger-width)",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ScrollUpButton className="flex h-7 items-center justify-center text-fg-muted">
        <ChevronUpIcon className="size-4" />
      </SelectPrimitive.ScrollUpButton>
      <SelectPrimitive.Viewport className="p-1.5">{children}</SelectPrimitive.Viewport>
      <SelectPrimitive.ScrollDownButton className="flex h-7 items-center justify-center text-fg-muted">
        <ChevronDownIcon className="size-4" />
      </SelectPrimitive.ScrollDownButton>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);

export const SelectItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) => (
  <SelectPrimitive.Item
    data-slot="select-item"
    className={cn(menuItem, "pe-9", className)}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    <span className="absolute end-3 grid size-4 place-items-center">
      <SelectPrimitive.ItemIndicator className="animate-yay-stamp motion-reduce:animate-none">
        <CheckIcon />
      </SelectPrimitive.ItemIndicator>
    </span>
  </SelectPrimitive.Item>
);

export const SelectLabel = ({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) => <SelectPrimitive.Label data-slot="select-label" className={cn(menuLabel, className)} {...props} />;

export const SelectSeparator = ({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>) => (
  <SelectPrimitive.Separator
    data-slot="select-separator"
    className={cn(menuSeparator, className)}
    {...props}
  />
);
