"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "./field";

/**
 * InputGroup — one paper slot holding an input plus text, icons or buttons.
 * The whole group gets the dashed focus cut line when the input is focused.
 *
 *   <Field label="Website">
 *     <InputGroup>
 *       <InputGroupAddon>https://</InputGroupAddon>
 *       <InputGroupInput placeholder="yaykit.dev" />
 *     </InputGroup>
 *   </Field>
 */

export const InputGroup = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="input-group"
    className={cn(
      "flex min-h-11 w-full min-w-0 items-center overflow-hidden rounded-sticker border-2 border-line bg-surface text-fg",
      "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
      "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
      "has-[input:focus-visible]:border-fg has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-dashed has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-focus",
      "has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger/5",
      "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-55",
      className,
    )}
    {...props}
  />
);

export const InputGroupInput = ({ className, ...props }: ComponentProps<"input">) => {
  const controlProps = useFieldControl(props);
  return (
    <input
      data-slot="input-group-input"
      className={cn(
        "h-10 w-0 min-w-0 flex-1 bg-transparent px-3.5 text-base text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed",
        className,
      )}
      {...controlProps}
    />
  );
};

/** Text or an icon at either end. Put it before or after the input. */
export const InputGroupAddon = ({ className, ...props }: ComponentProps<"span">) => (
  <span
    data-slot="input-group-addon"
    className={cn(
      "flex max-w-[36%] shrink-0 self-stretch select-none items-center gap-1.5 px-3 py-1 leading-tight font-display text-sm font-bold text-fg-muted wrap-anywhere",
      "first:border-e-2 first:border-dashed first:border-line last:border-s-2 last:border-dashed last:border-line",
      "only:border-0 [&_svg]:size-4",
      // icon-only addons sit inside the slot without a divider
      "data-[variant=icon]:border-0 data-[variant=icon]:pe-0 data-[variant=icon]:last:ps-0 data-[variant=icon]:last:pe-3",
      className,
    )}
    {...props}
  />
);

/** A small button tucked inside the group (copy, clear, search…). */
export const InputGroupButton = ({ className, type = "button", ...props }: ComponentProps<"button">) => (
  <button
    data-slot="input-group-button"
    type={type}
    className={cn(
      "me-1.5 grid h-fit min-h-8 max-w-[36%] shrink-0 py-0.5 leading-tight place-items-center gap-1.5 rounded-[9px] border-2 border-edge bg-accent px-2.5 font-display text-sm font-bold text-on-accent shadow-sticker wrap-anywhere",
      "transition-[scale] duration-(--yay-duration-base) ease-pop active:scale-95 motion-reduce:active:scale-100",
      "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
      "disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4",
      className,
    )}
    {...props}
  />
);
