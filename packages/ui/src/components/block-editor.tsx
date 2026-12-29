"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "../lib/cn";

export type BlockType = "p" | "h1" | "h2" | "h3" | "todo" | "bullet" | "number" | "quote" | "callout" | "code" | "divider";

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
}

export interface BlockEditorProps extends Omit<ComponentProps<"div">, "onChange"> {
  value: Block[];
  onValueChange: (blocks: Block[]) => void;
  /** Names the editor for screen readers, e.g. the page title. */
  label?: string;
  placeholder?: string;
  readOnly?: boolean;
}

const TYPES: { type: BlockType; name: string; hint: string; icon: string; keywords: string }[] = [
  { type: "p", name: "Text", hint: "Plain text", icon: "¶", keywords: "text paragraph plain" },
  { type: "h1", name: "Heading 1", hint: "Big section heading", icon: "H1", keywords: "heading title h1" },
  { type: "h2", name: "Heading 2", hint: "Medium heading", icon: "H2", keywords: "heading subtitle h2" },
  { type: "h3", name: "Heading 3", hint: "Small heading", icon: "H3", keywords: "heading h3" },
  { type: "todo", name: "To-do", hint: "A checkbox", icon: "☐", keywords: "todo task checkbox check" },
  { type: "bullet", name: "Bulleted list", hint: "A simple list", icon: "•", keywords: "bullet list ul" },
  { type: "number", name: "Numbered list", hint: "A list with numbers", icon: "1.", keywords: "number numbered list ol" },
  { type: "quote", name: "Quote", hint: "Someone's words", icon: "❝", keywords: "quote blockquote" },
  { type: "callout", name: "Callout", hint: "Make it stand out", icon: "💡", keywords: "callout note tip info" },
  { type: "code", name: "Code", hint: "Code snippet", icon: "</>", keywords: "code snippet pre" },
  { type: "divider", name: "Divider", hint: "A line between parts", icon: "—", keywords: "divider line hr separator" },
];
const nameOf = (t: BlockType) => TYPES.find((x) => x.type === t)!.name;

/** Markdown-style shortcuts typed at the start of a block. */
const SHORTCUTS: [RegExp, BlockType][] = [
  [/^# $/, "h1"], [/^## $/, "h2"], [/^### $/, "h3"], [/^(-|\*) $/, "bullet"], [/^1\. $/, "number"],
  [/^\[\] $/, "todo"], [/^> $/, "quote"], [/^```$/, "code"], [/^---$/, "divider"],
];

let n = 0;
export const newBlock = (type: BlockType = "p", text = ""): Block => ({ id: `b${Date.now().toString(36)}${(n++).toString(36)}`, type, text });

const style: Record<BlockType, string> = {
  p: "text-base leading-relaxed",
  h1: "font-display text-3xl font-extrabold leading-tight tracking-[-0.02em] mt-4",
  h2: "font-display text-2xl font-extrabold leading-tight mt-3",
  h3: "font-display text-xl font-bold leading-snug mt-2",
  todo: "text-base leading-relaxed",
  bullet: "text-base leading-relaxed",
  number: "text-base leading-relaxed",
  quote: "text-lg italic leading-relaxed",
  callout: "text-base leading-relaxed",
  code: "font-mono text-sm leading-relaxed",
  divider: "",
};

/**
 * BlockEditor — a page made of blocks, like Notion. Type "/" for the block
 * menu, or a Markdown shortcut ("# ", "- ", "[] ", "> "). Enter starts a new
 * block, Backspace at the start joins it to the one above, ↑/↓ move between
 * blocks. Every block is a plain labelled text box, so it works with any
 * screen reader, and type changes are announced.
 */
export const BlockEditor = ({ value, onValueChange, label = "Page", placeholder = "Type '/' for commands", readOnly, className, ...props }: BlockEditorProps) => {
  const refs = useRef(new Map<string, HTMLTextAreaElement | HTMLDivElement>());
  const focusNext = useRef<{ id: string; pos: number | "end" } | null>(null);
  const [menu, setMenu] = useState<{ id: string; query: string; active: number } | null>(null);
  const [said, setSaid] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const menuId = useId();

  useEffect(() => {
    const f = focusNext.current;
    if (!f) return;
    focusNext.current = null;
    const el = refs.current.get(f.id);
    if (!el) return;
    el.focus();
    if (el instanceof HTMLTextAreaElement) {
      const p = f.pos === "end" ? el.value.length : f.pos;
      el.setSelectionRange(p, p);
    }
  });

  const set = (blocks: Block[], focus?: { id: string; pos: number | "end" }) => {
    if (focus) focusNext.current = focus;
    onValueChange(blocks.length ? blocks : [newBlock()]);
  };
  const at = (id: string) => value.findIndex((b) => b.id === id);
  const update = (id: string, patch: Partial<Block>) => set(value.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const options = menu ? TYPES.filter((t) => !menu.query || t.keywords.includes(menu.query.toLowerCase()) || t.name.toLowerCase().includes(menu.query.toLowerCase())) : [];

  const turnInto = (id: string, type: BlockType, text?: string) => {
    const i = at(id);
    const b = value[i]!;
    setMenu(null);
    setSaid(`Turned into ${nameOf(type)}`);
    if (type === "divider") {
      const after = newBlock();
      const next = [...value];
      next.splice(i, 1, { ...b, type: "divider", text: "" }, after);
      set(next, { id: after.id, pos: 0 });
      return;
    }
    set(value.map((x) => (x.id === id ? { ...x, type, text: text ?? x.text, checked: type === "todo" ? false : undefined } : x)), { id, pos: "end" });
  };

  const onKey = (e: ReactKeyboardEvent<HTMLTextAreaElement>, b: Block) => {
    const el = e.currentTarget;
    const i = at(b.id);
    const caret = el.selectionStart;
    const whole = el.selectionStart === el.selectionEnd;

    if (menu && menu.id === b.id && options.length) {
      if (e.key === "ArrowDown") { e.preventDefault(); setMenu({ ...menu, active: (menu.active + 1) % options.length }); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setMenu({ ...menu, active: (menu.active - 1 + options.length) % options.length }); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); turnInto(b.id, options[menu.active]!.type, b.text.replace(/\/[^\s/]*$/, "")); return; }
      if (e.key === "Escape") { e.preventDefault(); setMenu(null); return; }
    }

    if (e.key === "Enter" && !e.shiftKey && b.type !== "code" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const isList = b.type === "bullet" || b.type === "number" || b.type === "todo";
      if (isList && !b.text) {
        turnInto(b.id, "p");
        return;
      }
      const nextType: BlockType = isList ? b.type : "p";
      const nb = newBlock(nextType, b.text.slice(caret));
      const next = [...value];
      next.splice(i, 1, { ...b, text: b.text.slice(0, caret) }, nb);
      set(next, { id: nb.id, pos: 0 });
      return;
    }
    if (e.key === "Enter" && b.type === "code" && e.shiftKey) {
      // Shift+Enter leaves a code block
      e.preventDefault();
      const nb = newBlock();
      const next = [...value];
      next.splice(i + 1, 0, nb);
      set(next, { id: nb.id, pos: 0 });
      return;
    }
    if (e.key === "Backspace" && whole && caret === 0) {
      if (b.type !== "p" && b.type !== "divider") {
        e.preventDefault();
        turnInto(b.id, "p");
        return;
      }
      if (i > 0) {
        e.preventDefault();
        const prev = value[i - 1]!;
        if (prev.type === "divider") {
          set(value.filter((x) => x.id !== prev.id), { id: b.id, pos: 0 });
          return;
        }
        const pos = prev.text.length;
        set(value.filter((x) => x.id !== b.id).map((x) => (x.id === prev.id ? { ...x, text: x.text + b.text } : x)), { id: prev.id, pos });
        return;
      }
    }
    if (e.key === "ArrowUp" && whole && !el.value.slice(0, caret).includes("\n") && i > 0) {
      e.preventDefault();
      focusNext.current = { id: value[i - 1]!.id, pos: "end" };
      onValueChange([...value]);
      return;
    }
    if (e.key === "ArrowDown" && whole && !el.value.slice(caret).includes("\n") && i < value.length - 1) {
      e.preventDefault();
      focusNext.current = { id: value[i + 1]!.id, pos: 0 };
      onValueChange([...value]);
    }
  };

  const onInput = (b: Block, text: string, caret: number) => {
    for (const [re, type] of SHORTCUTS) {
      if (re.test(text) && b.type === "p") {
        turnInto(b.id, type, "");
        return;
      }
    }
    update(b.id, { text });
    const m = /(?:^|\s)\/([^\s/]*)$/.exec(text.slice(0, caret));
    setMenu(m ? { id: b.id, query: m[1]!, active: 0 } : null);
  };

  let num = 0;
  return (
    <div role="group" aria-label={label} data-slot="block-editor" className={cn("relative flex flex-col gap-0.5 text-fg", className)} {...props}>
      {value.map((b, i) => {
        num = b.type === "number" ? (value[i - 1]?.type === "number" ? num + 1 : 1) : 0;
        if (b.type === "divider") {
          return (
            <div
              key={b.id}
              ref={(el) => { if (el) refs.current.set(b.id, el); else refs.current.delete(b.id); }}
              role="group"
              aria-roledescription="divider"
              tabIndex={0}
              aria-label="Divider. Press Backspace to remove."
              onKeyDown={(e) => {
                if (e.key === "Backspace" || e.key === "Delete") {
                  e.preventDefault();
                  const nxt = value[i + 1] ?? value[i - 1];
                  set(value.filter((x) => x.id !== b.id), nxt ? { id: nxt.id, pos: 0 } : undefined);
                }
                if (e.key === "ArrowDown" && value[i + 1]) { e.preventDefault(); focusNext.current = { id: value[i + 1]!.id, pos: 0 }; onValueChange([...value]); }
                if (e.key === "ArrowUp" && value[i - 1]) { e.preventDefault(); focusNext.current = { id: value[i - 1]!.id, pos: "end" }; onValueChange([...value]); }
              }}
              className="my-3 rounded-[4px] py-1 outline-none focus-visible:outline-2 focus-visible:outline-focus"
            >
              <hr className="m-0 border-0 border-t-2 border-line" />
            </div>
          );
        }
        const showMenu = menu?.id === b.id && options.length > 0;
        const empty = !b.text;
        return (
          <div key={b.id} className={cn("relative flex items-start gap-2 rounded-[8px]", b.type === "quote" && "border-s-4 border-fg ps-3", b.type === "callout" && "bg-sunken p-3", b.type === "code" && "rounded-[12px] bg-sunken p-3")}>
            {b.type === "todo" ? (
              <input type="checkbox" checked={!!b.checked} disabled={readOnly} onChange={() => update(b.id, { checked: !b.checked })} aria-label={`Done: ${b.text || "empty to-do"}`} className="mt-1.5 size-4 shrink-0 accent-[var(--yay-color-success)]" />
            ) : b.type === "bullet" ? (
              <span aria-hidden="true" className="mt-0.5 w-4 shrink-0 text-center text-lg leading-relaxed">•</span>
            ) : b.type === "number" ? (
              <span aria-hidden="true" className="mt-px w-5 shrink-0 text-end leading-relaxed tabular-nums">{num}.</span>
            ) : b.type === "callout" ? (
              <span aria-hidden="true" className="leading-relaxed">💡</span>
            ) : null}
            <textarea
              ref={(el) => { if (el) refs.current.set(b.id, el); else refs.current.delete(b.id); }}
              rows={1}
              readOnly={readOnly}
              value={b.text}
              spellCheck={b.type !== "code"}
              aria-label={`${nameOf(b.type)}${b.type === "number" ? ` ${num}` : ""}`}
              aria-autocomplete="list"
              aria-controls={showMenu ? menuId : undefined}
              aria-activedescendant={showMenu ? `${menuId}-${options[menu!.active]!.type}` : undefined}
              placeholder={focused === b.id && empty ? (b.type === "p" ? placeholder : nameOf(b.type)) : i === 0 && value.length === 1 ? placeholder : undefined}
              onFocus={() => setFocused(b.id)}
              onBlur={() => { setFocused((f) => (f === b.id ? null : f)); setTimeout(() => setMenu((m) => (m?.id === b.id ? null : m)), 120); }}
              onChange={(e) => onInput(b, e.target.value, e.target.selectionStart)}
              onKeyDown={(e) => onKey(e, b)}
              className={cn(
                "field-sizing-content min-h-[1.75em] w-full resize-none bg-transparent px-1 outline-none placeholder:text-fg-muted/70 focus-visible:bg-sunken/40",
                style[b.type],
                b.type === "todo" && b.checked && "text-fg-muted line-through",
              )}
            />
            {showMenu ? (
              <ul id={menuId} role="listbox" aria-label="Turn into" className="yay-popup absolute start-4 top-full z-20 mt-1 flex max-h-72 w-64 flex-col overflow-y-auto rounded-[14px] border-2 border-line bg-surface p-1 shadow-sticker-lift">
                {options.map((o, k) => (
                  <li
                    key={o.type}
                    id={`${menuId}-${o.type}`}
                    role="option"
                    aria-selected={k === menu!.active}
                    onMouseDown={(e) => { e.preventDefault(); turnInto(b.id, o.type, b.text.replace(/\/[^\s/]*$/, "")); }}
                    onMouseEnter={() => setMenu({ ...menu!, active: k })}
                    className={cn("flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1.5", k === menu!.active && "bg-sunken")}
                  >
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-[8px] border border-line bg-canvas text-xs font-bold">{o.icon}</span>
                    <span className="flex flex-col">
                      <span className="text-sm font-semibold">{o.name}</span>
                      <span className="text-xs text-fg-muted">{o.hint}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
      <span role="status" className="sr-only">{menu ? `${options.length} block types. Use up and down arrows, Enter to choose.` : said}</span>
    </div>
  );
};

/** Plain text of a page, e.g. for search or a preview. */
export const blocksToText = (blocks: Block[]): string => blocks.map((b) => (b.type === "divider" ? "—" : b.type === "todo" ? `${b.checked ? "[x]" : "[ ]"} ${b.text}` : b.text)).join("\n");
