"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";

/**
 * TreeView — nested folders that open and close, with dashed guide lines.
 * Follows the ARIA tree pattern: one Tab stop; Up/Down move, Right opens or
 * goes to the first child, Left closes or goes to the parent, Home/End jump,
 * Enter/Space selects, `*` opens all siblings, typing jumps to a match.
 */

export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
}

export interface TreeViewProps extends Omit<React.ComponentProps<"ul">, "onSelect"> {
  nodes: TreeNode[];
  label: string;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
}

interface Flat {
  node: TreeNode;
  level: number;
  parent: string | null;
  setsize: number;
  posinset: number;
}

function flatten(nodes: TreeNode[], open: Set<string>, level = 1, parent: string | null = null, out: Flat[] = []) {
  nodes.forEach((n, i) => {
    out.push({ node: n, level, parent, setsize: nodes.length, posinset: i + 1 });
    if (n.children?.length && open.has(n.id)) flatten(n.children, open, level + 1, n.id, out);
  });
  return out;
}

function findNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const c = n.children && findNode(n.children, id);
    if (c) return c;
  }
}

export function TreeView({
  nodes,
  label,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  className,
  ...props
}: TreeViewProps) {
  const [innerExpanded, setInnerExpanded] = React.useState(defaultExpanded);
  const expanded = new Set(expandedProp ?? innerExpanded);
  const [innerSelected, setInnerSelected] = React.useState(defaultSelected);
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const visible = flatten(nodes, expanded);
  const [focusId, setFocusId] = React.useState<string>(() => selected ?? nodes[0]?.id ?? "");
  const refs = React.useRef(new Map<string, HTMLLIElement>());
  const typed = React.useRef({ text: "", at: 0 });
  const shouldFocus = React.useRef(false);

  React.useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    refs.current.get(focusId)?.focus();
  }, [focusId]);

  function setOpen(ids: string[]) {
    if (expandedProp === undefined) setInnerExpanded(ids);
    onExpandedChange?.(ids);
  }
  const toggle = (id: string, open: boolean) =>
    setOpen(open ? [...expanded, id] : [...expanded].filter((x) => x !== id));

  function focus(id: string) {
    shouldFocus.current = true;
    setFocusId(id);
    if (id === focusId) refs.current.get(id)?.focus();
  }

  function select(n: TreeNode) {
    if (n.disabled) return;
    if (selectedProp === undefined) setInnerSelected(n.id);
    onSelect?.(n.id, n);
  }

  function handleKeyDown(e: React.KeyboardEvent, f: Flat) {
    const i = visible.findIndex((v) => v.node.id === f.node.id);
    const hasKids = !!f.node.children?.length;
    const isOpen = expanded.has(f.node.id);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const right = rtl ? "ArrowLeft" : "ArrowRight";
    const left = rtl ? "ArrowRight" : "ArrowLeft";
    // any navigation key ends the current type-to-jump word
    if (e.key.length !== 1) typed.current.text = "";
    switch (e.key) {
      case "ArrowDown":
        if (visible[i + 1]) focus(visible[i + 1]!.node.id);
        break;
      case "ArrowUp":
        if (visible[i - 1]) focus(visible[i - 1]!.node.id);
        break;
      case right:
        if (hasKids && !isOpen) toggle(f.node.id, true);
        else if (hasKids && isOpen) focus(f.node.children![0]!.id);
        break;
      case left:
        if (hasKids && isOpen) toggle(f.node.id, false);
        else if (f.parent) focus(f.parent);
        break;
      case "Home":
        focus(visible[0]!.node.id);
        break;
      case "End":
        focus(visible[visible.length - 1]!.node.id);
        break;
      case "Enter":
      case " ":
        select(f.node);
        break;
      case "*": {
        const siblings = f.parent ? findNode(nodes, f.parent)?.children ?? [] : nodes;
        setOpen([...new Set([...expanded, ...siblings.filter((s) => s.children?.length).map((s) => s.id)])]);
        break;
      }
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = Date.now();
          typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
          const order = [...visible.slice(i + 1), ...visible.slice(0, i + 1)];
          const hit = order.find((v) => v.node.label.toLowerCase().startsWith(typed.current.text));
          if (hit) focus(hit.node.id);
          break;
        }
        return;
    }
    e.preventDefault();
    e.stopPropagation();
  }

  function renderLevel(list: TreeNode[], level: number, parent: string | null): React.ReactNode {
    return list.map((n, idx) => {
      const hasKids = !!n.children?.length;
      const isOpen = expanded.has(n.id);
      const isSel = selected === n.id;
      const f: Flat = { node: n, level, parent, setsize: list.length, posinset: idx + 1 };
      return (
        <li
          key={n.id}
          ref={(el) => {
            if (el) refs.current.set(n.id, el);
            else refs.current.delete(n.id);
          }}
          role="treeitem"
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={idx + 1}
          aria-expanded={hasKids ? isOpen : undefined}
          aria-selected={isSel}
          aria-disabled={n.disabled || undefined}
          tabIndex={focusId === n.id ? 0 : -1}
          onKeyDown={(e) => handleKeyDown(e, f)}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(n.id);
          }}
          className="group/item outline-none"
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              focus(n.id);
              if (hasKids) toggle(n.id, !isOpen);
              select(n);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-[10px] px-2 py-1.5 transition-[background-color,rotate] duration-100",
              "hover:bg-fg/5",
              "group-focus-visible/item:outline-3 group-focus-visible/item:outline-dashed group-focus-visible/item:outline-focus",
              isSel && "-rotate-[0.6deg] bg-accent font-bold text-on-accent hover:bg-accent motion-reduce:rotate-0",
              n.disabled && "pointer-events-none opacity-45",
            )}
          >
            <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
              {hasKids ? (
                <ChevronRightIcon className={cn("size-3.5 transition-[rotate] duration-(--yay-duration-base) ease-pop rtl:rotate-180 motion-reduce:transition-none", isOpen && "rotate-90 rtl:rotate-90")} />
              ) : null}
            </span>
            {n.icon ? <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center [&_svg]:size-full">{n.icon}</span> : null}
            <span className="truncate">{n.label}</span>
          </div>
          {hasKids && isOpen ? (
            <ul role="group" className="ms-[1.05rem] border-s-2 border-dashed border-line ps-1.5">
              {renderLevel(n.children!, level + 1, n.id)}
            </ul>
          ) : null}
        </li>
      );
    });
  }

  return (
    <ul role="tree" aria-label={label} data-slot="tree-view" className={cn("flex flex-col text-[0.95rem]", className)} {...props}>
      {renderLevel(nodes, 1, null)}
    </ul>
  );
}
