"use client";

import { useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { useFieldControl } from "./field";
import { Tag, type TagProps } from "./tag";

/**
 * TagsInput — type a word, press Enter (or comma) and it becomes a tag sticker.
 * Backspace in an empty field removes the last tag; pasting "a, b, c" adds three.
 * Changes are announced to screen readers. Works inside <Field>.
 */

export interface TagsInputProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  max?: number;
  allowDuplicates?: boolean;
  /** Return false (or an error message) to reject a tag. */
  validate?: (tag: string) => boolean | string;
  tone?: TagProps["tone"];
  /** Keys that turn the text into a tag. */
  delimiters?: string[];
  addedLabel?: (tag: string) => string;
  removedLabel?: (tag: string) => string;
}

export const TagsInput = ({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max,
  allowDuplicates = false,
  validate,
  tone = "sunny",
  delimiters = ["Enter", ","],
  addedLabel = (t) => `Added ${t}`,
  removedLabel = (t) => `Removed ${t}`,
  placeholder = "Add a tag…",
  className,
  onKeyDown,
  onBlur,
  onPaste,
  ...props
}: TagsInputProps) => {
  const controlProps = useFieldControl(props) as ComponentProps<"input">;
  const [inner, setInner] = useState(defaultValue);
  const tags = valueProp ?? inner;
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");
  const [rejected, setRejected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = max !== undefined && tags.length >= max;

  const commit = (next: string[]) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };

  const addMany = (raw: string[]) => {
    let next = [...tags];
    const added: string[] = [];
    for (const r of raw) {
      const t = r.trim();
      if (!t) continue;
      if (max !== undefined && next.length >= max) break;
      if (!allowDuplicates && next.some((x) => x.toLowerCase() === t.toLowerCase())) {
        setRejected(`“${t}” is already added`);
        continue;
      }
      const check = validate?.(t);
      if (check === false || typeof check === "string") {
        setRejected(typeof check === "string" ? check : `“${t}” isn’t allowed`);
        continue;
      }
      next = [...next, t];
      added.push(t);
    }
    if (added.length) {
      commit(next);
      setRejected(null);
      setAnnounce(added.map(addedLabel).join(", "));
    }
    return added.length > 0;
  };

  const remove = (i: number) => {
    const t = tags[i]!;
    commit(tags.filter((_, k) => k !== i));
    setAnnounce(removedLabel(t));
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (delimiters.includes(e.key) && draft.trim()) {
      e.preventDefault();
      // keep the text when it was rejected, so the user can fix it
      if (addMany([draft])) setDraft("");
    } else if (e.key === "Backspace" && !draft && tags.length) {
      e.preventDefault();
      remove(tags.length - 1);
    }
  };

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <div
        data-slot="tags-input"
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-sticker border-2 border-line bg-surface px-2 py-1.5",
          "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
          "transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
          "has-[input:focus-visible]:border-fg has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-dashed has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-focus",
          "has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger/5",
          "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-55",
        )}
      >
        {tags.length ? (
          <ul aria-label="Tags" className="contents">
            {tags.map((t, i) => (
              <li key={`${t}-${i}`} className="contents">
                <Tag size="sm" tone={tone} className={i % 2 ? "rotate-1" : "-rotate-1"} onRemove={controlProps.disabled ? undefined : () => remove(i)}>
                  {t}
                </Tag>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          ref={inputRef}
          {...controlProps}
          value={draft}
          disabled={controlProps.disabled || undefined}
          placeholder={full ? undefined : placeholder}
          readOnly={full || controlProps.readOnly}
          enterKeyHint="done"
          onChange={(e) => {
            setDraft(e.target.value);
            if (rejected) setRejected(null);
          }}
          onKeyDown={handleKeyDown}
          onPaste={(e) => {
            onPaste?.(e);
            const text = e.clipboardData.getData("text");
            if (/[,\n]/.test(text)) {
              e.preventDefault();
              addMany(text.split(/[,\n]/));
            }
          }}
          onBlur={(e) => {
            onBlur?.(e);
            if (draft.trim() && addMany([draft])) setDraft("");
          }}
          className="h-8 min-w-24 flex-1 bg-transparent px-1.5 text-base text-fg outline-none placeholder:text-fg-muted"
        />
      </div>
      <p className="sr-only" aria-live="polite">{announce}</p>
      {rejected ? (
        <p role="status" className="text-sm font-semibold text-danger">{rejected}</p>
      ) : max !== undefined ? (
        <p className="text-xs text-fg-muted">
          {tags.length} / {max}
        </p>
      ) : null}
    </div>
  );
};
