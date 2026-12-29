"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";

/**
 * Editable — text that turns into an input when you click it (or press Enter
 * on it). Enter saves, Escape cancels, clicking away saves.
 * The resting text has a dashed "you can write here" underline and a pencil.
 */

export interface EditableProps extends Omit<ComponentProps<"div">, "defaultValue" | "onSubmit" | "onChange"> {
  value?: string;
  defaultValue?: string;
  /** Called with the new text when the edit is saved. */
  onSubmit?: (value: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  /** Accessible name, e.g. "Pack name". Required unless inside a labelled context. */
  label: string;
  multiline?: boolean;
  /** Ignore empty saves (restore the previous text). */
  required?: boolean;
  disabled?: boolean;
  submitOnBlur?: boolean;
  textClassName?: string;
}

export const Editable = ({
  value: valueProp,
  defaultValue = "",
  onSubmit,
  onCancel,
  placeholder = "Click to add…",
  label,
  multiline = false,
  required = false,
  disabled = false,
  submitOnBlur = true,
  className,
  textClassName,
  ...props
}: EditableProps) => {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      previewRef.current?.focus();
    }
  }, [editing]);

  const start = () => {
    if (disabled) return;
    setDraft(value);
    setEditing(true);
  };

  const save = (refocus: boolean) => {
    const next = draft.trim();
    if (required && !next) {
      cancel(refocus);
      return;
    }
    if (valueProp === undefined) setInner(next);
    if (next !== value) onSubmit?.(next);
    returnFocus.current = refocus;
    setEditing(false);
  };

  const cancel = (refocus: boolean) => {
    setDraft(value);
    returnFocus.current = refocus;
    setEditing(false);
    onCancel?.();
  };

  const shared = cn(
    "w-full rounded-[10px] px-2 py-1 -mx-2 text-inherit",
    multiline ? "min-h-20 leading-relaxed" : "",
    textClassName,
  );

  return (
    <div data-slot="editable" data-editing={editing ? "" : undefined} className={cn("group/editable relative", className)} {...props}>
      {editing ? (
        multiline ? (
          <textarea
            ref={inputRef}
            aria-label={label}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancel(true);
              } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                save(true);
              }
            }}
            onBlur={() => (submitOnBlur ? save(false) : cancel(false))}
            className={cn(shared, "field-sizing-content resize-none border-2 border-fg bg-surface outline-3 outline-dashed outline-offset-2 outline-focus")}
          />
        ) : (
          <input
            ref={inputRef}
            aria-label={label}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancel(true);
              } else if (e.key === "Enter") {
                e.preventDefault();
                save(true);
              }
            }}
            onBlur={() => (submitOnBlur ? save(false) : cancel(false))}
            className={cn(shared, "border-2 border-fg bg-surface outline-3 outline-dashed outline-offset-2 outline-focus")}
          />
        )
      ) : (
        <button
          ref={previewRef}
          type="button"
          disabled={disabled}
          onClick={start}
          aria-label={`${label}: ${value || "empty"}. Edit`}
          className={cn(
            shared,
            "group/edit flex w-full items-start justify-between gap-2 border-2 border-transparent text-start",
            "transition-[background-color,border-color] duration-300 hover:border-dashed hover:border-line hover:bg-fg/4",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          <span
            className={cn(
              "min-w-0 underline decoration-dashed decoration-2 decoration-line underline-offset-[6px]",
              !value && "text-fg-muted",
              multiline ? "whitespace-pre-wrap" : "truncate",
            )}
          >
            {value || placeholder}
          </span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 5l5 5L9 20H4v-5z M12 7l5 5" />
          </svg>
        </button>
      )}
    </div>
  );
};
