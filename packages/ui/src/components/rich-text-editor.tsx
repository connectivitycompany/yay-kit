"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { isTouchDevice } from "../lib/input-modality";
import { floatingSurface } from "../lib/surfaces";
import { Button } from "./button";
import { useFieldControl, useFieldLabelId } from "./field";
import { Input } from "./input";
import { Popover, PopoverTrigger } from "./popover";
import { usePortalContainer } from "./utilities";

/**
 * RichTextEditor — a lightweight writing box with formatting: bold, italic,
 * strike, heading, lists, quote, link, and undo/redo. Output is HTML.
 *
 * It's built on the browser's contenteditable — perfect for comments,
 * descriptions and notes. For collaborative or structured documents, put a
 * full editor engine (e.g. Tiptap, Lexical) behind this same look.
 *
 * Keyboard: ⌘/Ctrl+B / I work in the text; Alt+F10 jumps to the toolbar,
 * arrows move along it, Escape returns to the text. Pasted content becomes
 * plain text, so no stray styles sneak in. Always sanitise the HTML on the server.
 */

type Cmd = "bold" | "italic" | "strikeThrough" | "insertUnorderedList" | "insertOrderedList";

export interface RichTextEditorProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  defaultValue?: string;
  onValueChange?: (html: string) => void;
  placeholder?: string;
  /** Accessible name when not inside a Field. */
  label?: string;
  minHeight?: string;
  disabled?: boolean;
}

const exec = (cmd: string, value?: string) => {
  // execCommand is deprecated but still the only cross-browser contenteditable API
  (document as Document & { execCommand?: (c: string, u: boolean, v?: string) => boolean }).execCommand?.(cmd, false, value);
};
const query = (cmd: string) => {
  try {
    return (document as Document & { queryCommandState?: (c: string) => boolean }).queryCommandState?.(cmd) ?? false;
  } catch {
    return false;
  }
};

const I = ({ d, ...p }: { d: string } & ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d={d} />
  </svg>
);

export const RichTextEditor = ({
  defaultValue = "",
  onValueChange,
  placeholder = "Write something…",
  label,
  minHeight = "10rem",
  disabled: disabledProp,
  className,
  ...props
}: RichTextEditorProps) => {
  const control = useFieldControl({ disabled: disabledProp, "aria-describedby": props["aria-describedby"] }) as {
    id?: string;
    disabled?: boolean;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  };
  const labelId = useFieldLabelId();
  const disabled = Boolean(control.disabled);
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [state, setState] = useState<Record<string, boolean>>({});
  const [empty, setEmpty] = useState(!defaultValue);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const portal = usePortalContainer();
  const editorId = useId();

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = defaultValue;
    // set once — the DOM owns the content afterwards
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = el.ownerDocument.getSelection();
    const inside = sel && sel.rangeCount && el.contains(sel.anchorNode);
    if (!inside) return;
    let block = sel!.anchorNode as Node | null;
    while (block && block !== el && !(block instanceof HTMLElement && /^(H2|BLOCKQUOTE)$/.test(block.tagName))) block = block.parentNode;
    setState({
      bold: query("bold"),
      italic: query("italic"),
      strikeThrough: query("strikeThrough"),
      insertUnorderedList: query("insertUnorderedList"),
      insertOrderedList: query("insertOrderedList"),
      h2: block instanceof HTMLElement && block.tagName === "H2",
      quote: block instanceof HTMLElement && block.tagName === "BLOCKQUOTE",
    });
  }, []);

  useEffect(() => {
    const doc = editorRef.current?.ownerDocument ?? document;
    doc.addEventListener("selectionchange", refresh);
    return () => doc.removeEventListener("selectionchange", refresh);
  }, [refresh]);

  const emit = () => {
    const el = editorRef.current;
    if (!el) return;
    const text = el.textContent?.trim() ?? "";
    setEmpty(!text && !el.querySelector("img,li"));
    onValueChange?.(el.innerHTML);
  };

  const run = (cmd: Cmd | "h2" | "quote" | "undo" | "redo" | "removeFormat") => {
    editorRef.current?.focus();
    if (cmd === "h2") exec("formatBlock", state.h2 ? "<p>" : "<h2>");
    else if (cmd === "quote") exec("formatBlock", state.quote ? "<p>" : "<blockquote>");
    else exec(cmd);
    emit();
    refresh();
  };

  const saveSelection = () => {
    const sel = editorRef.current?.ownerDocument.getSelection();
    savedRange.current = sel && sel.rangeCount && editorRef.current?.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
  };

  const applyLink = () => {
    const url = linkUrl.trim();
    editorRef.current?.focus();
    const sel = editorRef.current?.ownerDocument.getSelection();
    if (savedRange.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
    if (url && url !== "https://") {
      if (sel?.isCollapsed) exec("insertHTML", `<a href="${url.replace(/"/g, "&quot;")}">${url.replace(/</g, "&lt;")}</a>`);
      else exec("createLink", url);
    } else exec("unlink");
    setLinkOpen(false);
    emit();
  };

  const toolbarKeys = (e: ReactKeyboardEvent) => {
    const items = Array.from(toolbarRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
    const i = items.indexOf(e.target as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      editorRef.current?.focus();
      return;
    }
    if (i < 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key as "ArrowRight"];
    let to: number | null = null;
    if (next) to = (i + next + items.length) % items.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    if (to === null) return;
    e.preventDefault();
    items.forEach((b, k) => (b.tabIndex = k === to ? 0 : -1));
    items[to]!.focus();
  };

  const tools: { cmd: Parameters<typeof run>[0]; label: string; key?: string; icon: ReactNode; pressed?: boolean }[] = [
    { cmd: "bold", label: "Bold", key: "⌘B", icon: <I d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" strokeWidth="2.8" />, pressed: state.bold },
    { cmd: "italic", label: "Italic", key: "⌘I", icon: <I d="M14 5h-4M14 19h-4M14 5l-4 14" />, pressed: state.italic },
    { cmd: "strikeThrough", label: "Strikethrough", icon: <I d="M5 12h14M16 7.5C15.4 6 14 5 12 5c-2.5 0-4 1.3-4 3 0 3.5 8 2.5 8 7 0 1.8-1.7 3-4 3-2.2 0-3.7-1-4.3-2.5" />, pressed: state.strikeThrough },
    { cmd: "h2", label: "Heading", icon: <I d="M5 5v14M13 5v14M5 12h8M17 10l2-1.5V19" />, pressed: state.h2 },
    { cmd: "insertUnorderedList", label: "Bulleted list", icon: <I d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="3" />, pressed: state.insertUnorderedList },
    { cmd: "insertOrderedList", label: "Numbered list", icon: <I d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1V9M4 15.5c0-1 2.5-1.2 2.5.3 0 1-2.5 2.2-2.5 3.2h2.5" />, pressed: state.insertOrderedList },
    { cmd: "quote", label: "Quote", icon: <I d="M7 17c-2 0-3-1.5-3-3.5C4 10 6 8 9 7M17 17c-2 0-3-1.5-3-3.5 0-3.5 2-5.5 5-6.5" />, pressed: state.quote },
  ];

  const btn = cn(
    "grid size-9 place-items-center rounded-[10px] text-fg transition-[background-color,rotate] duration-300",
    "hover:bg-fg/8 aria-pressed:-rotate-3 aria-pressed:bg-accent aria-pressed:text-on-accent motion-reduce:aria-pressed:rotate-0",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4",
  );

  return (
    <div
      data-slot="rich-text-editor"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-[18px] border-2 border-line bg-surface",
        "has-[[contenteditable]:focus-visible]:border-fg has-[[contenteditable]:focus-visible]:outline-3 has-[[contenteditable]:focus-visible]:outline-dashed has-[[contenteditable]:focus-visible]:outline-offset-3 has-[[contenteditable]:focus-visible]:outline-focus",
        control["aria-invalid"] && "border-danger",
        disabled && "opacity-55",
        className,
      )}
      {...props}
    >
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label="Formatting"
        aria-controls={control.id ?? editorId}
        onKeyDown={toolbarKeys}
        className="flex flex-wrap items-center gap-0.5 border-b-2 border-dashed border-line bg-sunken/70 p-1.5"
      >
        {tools.map((t, i) => (
          <button
            key={t.label}
            type="button"
            tabIndex={i === 0 ? 0 : -1}
            disabled={disabled}
            aria-pressed={t.pressed ?? false}
            aria-label={t.label}
            title={t.key ? `${t.label} (${t.key})` : t.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(t.cmd)}
            className={btn}
          >
            {t.icon}
          </button>
        ))}
        <span aria-hidden="true" className="mx-1 h-5 border-s-2 border-dashed border-line" />
        <Popover
          open={linkOpen}
          onOpenChange={(o) => {
            if (o) saveSelection();
            setLinkOpen(o);
          }}
        >
          <PopoverTrigger asChild>
            <button type="button" tabIndex={-1} disabled={disabled} aria-label="Link" title="Link" onMouseDown={(e) => e.preventDefault()} className={btn}>
              <I d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
            </button>
          </PopoverTrigger>
          <PopoverPrimitive.Portal container={portal}>
            <PopoverPrimitive.Content sideOffset={8} align="start" className={cn(floatingSurface, "w-72 p-3")}>
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyLink();
                }}
              >
                <label htmlFor={`${editorId}-url`} className="wrap-anywhere font-display text-sm font-bold">Link address</label>
                <Input id={`${editorId}-url`} type="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} autoFocus={!isTouchDevice()} />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setLinkOpen(false)}>Cancel</Button>
                  <Button size="sm" type="submit">Add link</Button>
                </div>
              </form>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </Popover>
        <button type="button" tabIndex={-1} disabled={disabled} aria-label="Clear formatting" title="Clear formatting" onMouseDown={(e) => e.preventDefault()} onClick={() => run("removeFormat")} className={btn}>
          <I d="M6 5h12M12 5l-3 14M4 20l16-16" />
        </button>
        <span className="ms-auto flex gap-0.5">
          <button type="button" tabIndex={-1} disabled={disabled} aria-label="Undo" title="Undo (⌘Z)" onMouseDown={(e) => e.preventDefault()} onClick={() => run("undo")} className={btn}>
            <I d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
          </button>
          <button type="button" tabIndex={-1} disabled={disabled} aria-label="Redo" title="Redo (⇧⌘Z)" onMouseDown={(e) => e.preventDefault()} onClick={() => run("redo")} className={btn}>
            <I d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
          </button>
        </span>
      </div>

      <div
        ref={editorRef}
        id={control.id ?? editorId}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={label ? undefined : labelId}
        aria-label={label}
        aria-describedby={control["aria-describedby"]}
        aria-invalid={control["aria-invalid"]}
        aria-disabled={disabled || undefined}
        contentEditable={!disabled}
        suppressContentEditableWarning
        data-placeholder={placeholder}
        data-empty={empty ? "" : undefined}
        tabIndex={disabled ? -1 : 0}
        onInput={emit}
        onKeyDown={(e) => {
          if (e.altKey && e.key === "F10") {
            e.preventDefault();
            toolbarRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
          }
        }}
        onPaste={(e) => {
          e.preventDefault();
          exec("insertText", e.clipboardData.getData("text/plain"));
        }}
        className={cn(
          "relative overflow-y-auto px-4 py-3 leading-relaxed outline-none [&>*+*]:mt-3",
          "data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:text-fg-muted data-empty:before:content-[attr(data-placeholder)]",
          "[&_h2]:font-display [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:tracking-[-0.02em]",
          "[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:mt-1 [&_li]:marker:text-primary",
          "[&_blockquote]:rounded-e-[10px] [&_blockquote]:border-s-4 [&_blockquote]:border-accent [&_blockquote]:bg-sunken [&_blockquote]:px-3 [&_blockquote]:py-1.5",
          "[&_a]:font-semibold [&_a]:underline [&_a]:decoration-primary [&_a]:decoration-2 [&_a]:underline-offset-2",
          "[&_s]:decoration-2 [&_strike]:decoration-2",
        )}
        style={{ minHeight }}
      />
    </div>
  );
};
