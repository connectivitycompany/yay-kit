import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * Fieldset — a dashed die-cut frame around related fields, with its legend
 * stuck onto the frame edge like a label sticker. Uses the real <fieldset>,
 * so `disabled` disables every control inside at once.
 *
 *   <Fieldset legend="Shipping address" description="Where should we send it?">
 *     <Field label="Street"><Input /></Field>
 *   </Fieldset>
 */

export interface FieldsetProps extends ComponentProps<"fieldset"> {
  legend: ReactNode;
  description?: ReactNode;
}

export const Fieldset = ({ legend, description, className, children, ...props }: FieldsetProps) => {
  const descId = useId();
  return (
    <fieldset
      data-slot="fieldset"
      aria-describedby={description ? descId : undefined}
      className={cn(
        "relative flex min-w-0 flex-col gap-5 rounded-card border-2 border-dashed border-line px-5 pb-6 pt-2 sm:px-6",
        "disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <legend className="-ms-1 px-1">
        <span className="inline-block -rotate-2 rounded-[10px] border-[3px] border-edge bg-accent px-3 py-1 font-display text-sm font-extrabold text-on-accent shadow-sticker">
          {legend}
        </span>
      </legend>
      {description ? (
        <p id={descId} className="-mt-2 text-sm leading-relaxed text-fg-muted">
          {description}
        </p>
      ) : null}
      {children}
    </fieldset>
  );
};
