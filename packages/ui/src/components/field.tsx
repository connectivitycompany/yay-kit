"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { AlertIcon } from "../lib/icons";
import { Label } from "./label";

/**
 * Field — wires a label, hint and error to one control.
 *
 *   <Field label="Email" hint="We never share it." error={error} required>
 *     <Input type="email" />
 *   </Field>
 *
 * Controls read the context through `useFieldControl()` and get `id`,
 * `aria-describedby`, `aria-invalid` and `required` automatically.
 */

interface FieldContextValue {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

export interface FieldProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: React.ReactNode;
  hint?: React.ReactNode;
  /** Truthy error marks the control invalid and is announced to screen readers. */
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Override the generated id (useful when a label elsewhere needs it). */
  id?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  id: idProp,
  className,
  children,
  ...props
}: FieldProps) {
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const value = React.useMemo<FieldContextValue>(
    () => ({ id, describedBy, invalid: Boolean(error), required, disabled }),
    [id, describedBy, error, required, disabled],
  );

  return (
    <FieldContext.Provider value={value}>
      <div
        data-slot="field"
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("flex flex-col gap-2 data-disabled:opacity-60", className)}
        {...props}
      >
        <Label htmlFor={id} id={`${id}-label`}>
          {label}
          {required ? (
            <span aria-hidden="true" className="text-danger">
              *
            </span>
          ) : null}
        </Label>
        {children}
        {hint ? (
          <p id={hintId} className="text-sm leading-snug text-fg-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-danger"
          >
            <AlertIcon className="mt-px size-4 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/** The id of the enclosing Field's label — for composite controls that need aria-labelledby. */
export function useFieldLabelId() {
  const field = React.useContext(FieldContext);
  return field ? `${field.id}-label` : undefined;
}

/** For custom controls: spread the result onto your focusable element. */
export function useFieldControl<P extends { "aria-describedby"?: string | undefined }>(props: P) {
  const field = React.useContext(FieldContext);
  if (!field) return props;
  const own = props as P & {
    id?: string;
    required?: boolean;
    disabled?: boolean;
    "aria-invalid"?: boolean | "true" | "false";
  };
  // the control's own props win — but only when actually set; `undefined` must not erase the Field's value
  return {
    ...props,
    id: own.id ?? field.id,
    required: own.required ?? (field.required || undefined),
    disabled: own.disabled ?? (field.disabled || undefined),
    "aria-invalid": own["aria-invalid"] ?? (field.invalid || undefined),
    "aria-describedby": [field.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined,
  };
}
