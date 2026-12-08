import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";

/**
 * Typography — Heading, Text, Link, Blockquote, Code, List and Highlight.
 * The visual size is separate from the semantic level, so a page can keep a
 * correct heading outline while choosing any look.
 */

/* ---- Heading -------------------------------------------------------------- */

export const headingVariants = cva("font-display font-extrabold text-fg text-balance", {
  variants: {
    size: {
      xs: "text-base leading-snug tracking-[-0.01em]",
      sm: "text-lg leading-snug tracking-[-0.015em]",
      md: "text-2xl leading-tight tracking-[-0.025em]",
      lg: "text-3xl leading-tight tracking-[-0.03em] sm:text-4xl",
      xl: "text-4xl leading-[0.98] tracking-[-0.04em] sm:text-5xl",
      "2xl": "text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.045em]",
    },
  },
  defaultVariants: { size: "lg" },
});

export interface HeadingProps extends React.ComponentProps<"h2">, VariantProps<typeof headingVariants> {
  /** Semantic level (h1–h6). Pick the size separately. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  asChild?: boolean;
}

export function Heading({ level = 2, size, asChild, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot.Root : (`h${level}` as const);
  return <Comp data-slot="heading" className={cn(headingVariants({ size }), className)} {...props} />;
}

/* ---- Text ------------------------------------------------------------------ */

export const textVariants = cva("text-pretty", {
  variants: {
    size: {
      xs: "text-xs leading-snug",
      sm: "text-sm leading-relaxed",
      md: "text-base leading-relaxed",
      lg: "text-lg leading-relaxed",
      xl: "text-xl leading-relaxed",
    },
    tone: {
      default: "text-fg",
      muted: "text-fg-muted",
      danger: "text-danger",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      bold: "font-bold",
    },
  },
  defaultVariants: { size: "md", tone: "default", weight: "regular" },
});

export interface TextProps extends React.ComponentProps<"p">, VariantProps<typeof textVariants> {
  asChild?: boolean;
  as?: "p" | "span" | "div" | "small" | "strong" | "em";
}

export function Text({ size, tone, weight, asChild, as = "p", className, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : as;
  return <Comp data-slot="text" className={cn(textVariants({ size, tone, weight }), className)} {...props} />;
}

/* ---- Link ------------------------------------------------------------------- */

export interface LinkProps extends React.ComponentProps<"a"> {
  asChild?: boolean;
  /** Opens in a new tab, adds a ↗ marker, a screen-reader note and a safe rel. */
  external?: boolean;
  newTabLabel?: string;
}

export function Link({ asChild, external, newTabLabel = "(opens in a new tab)", className, children, ...props }: LinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="link"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "rounded-[4px] font-semibold text-fg underline decoration-primary decoration-[0.14em] underline-offset-[0.22em]",
        "transition-[background-color,text-decoration-color] duration-150",
        "hover:bg-accent/40 hover:decoration-fg",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          {external ? (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ms-0.5 inline size-[0.8em] -translate-y-px align-baseline rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 16 16 8 M9 8h7v7" />
              </svg>
              <span className="sr-only"> {newTabLabel}</span>
            </>
          ) : null}
        </>
      )}
    </Comp>
  );
}

/* ---- LinkBox / LinkOverlay ------------------------------------------------------ */

/**
 * LinkBox + LinkOverlay — make a whole card clickable with ONE real link.
 * The overlay link stretches over the box; other links and buttons inside
 * stay clickable on top of it. Screen readers hear just one link (the title).
 *
 *   <LinkBox className="…card…">
 *     <h3><LinkOverlay href="/packs/summer">Summer stickers</LinkOverlay></h3>
 *     <p>12 stickers · <a href="/u/amy">by Amy</a></p>
 *   </LinkBox>
 */
export function LinkBox({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="link-box"
      className={cn(
        "relative [&_a:not([data-slot=link-overlay])]:relative [&_a:not([data-slot=link-overlay])]:z-10 [&_button]:relative [&_button]:z-10",
        "has-[[data-slot=link-overlay]:focus-visible]:outline-3 has-[[data-slot=link-overlay]:focus-visible]:outline-dashed has-[[data-slot=link-overlay]:focus-visible]:outline-offset-4 has-[[data-slot=link-overlay]:focus-visible]:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

export function LinkOverlay({ asChild, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="link-overlay"
      className={cn("outline-none before:absolute before:inset-0 before:z-0 before:rounded-[inherit] before:content-['']", className)}
      {...props}
    />
  );
}

/* ---- Blockquote ------------------------------------------------------------- */

export interface BlockquoteProps extends React.ComponentProps<"blockquote"> {
  /** Who said it. */
  author?: React.ReactNode;
  /** Where it's from (a title). */
  source?: React.ReactNode;
}

export function Blockquote({ author, source, className, children, cite, ...props }: BlockquoteProps) {
  return (
    <figure data-slot="blockquote" className={cn("relative m-0 ps-14", className)}>
      <span
        aria-hidden="true"
        className="absolute start-0 top-0 grid size-11 -rotate-6 place-items-center rounded-[14px] border-[3px] border-edge bg-accent font-display text-3xl font-extrabold leading-none text-on-accent shadow-sticker"
      >
        “
      </span>
      <blockquote cite={cite} className="m-0 font-display text-xl font-bold leading-snug tracking-[-0.01em] text-fg text-pretty" {...props}>
        {children}
      </blockquote>
      {author || source ? (
        <figcaption className="mt-3 text-sm text-fg-muted">
          — {author}
          {author && source ? ", " : null}
          {source ? <cite className="font-semibold not-italic">{source}</cite> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ---- Code (inline) ------------------------------------------------------------ */

export function Code({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      data-slot="code"
      className={cn(
        "rounded-[7px] border-2 border-line bg-sunken px-1.5 py-0.5 font-mono text-[0.85em] font-semibold text-fg [overflow-wrap:anywhere]",
        className,
      )}
      {...props}
    />
  );
}

/* ---- List ---------------------------------------------------------------------- */

export interface ListProps extends React.ComponentProps<"ul"> {
  /** "star" bullets, "number" stickers, "check" stamps, or "dash". */
  marker?: "star" | "number" | "check" | "dash";
  ordered?: boolean;
}

export function List({ marker, ordered, className, ...props }: ListProps) {
  const kind = marker ?? (ordered ? "number" : "star");
  const Comp = ordered || kind === "number" ? "ol" : "ul";
  return (
    <Comp
      data-slot="list"
      data-marker={kind}
      // list-none removes the native marker; role keeps list semantics in Safari
      role="list"
      className={cn("group/list flex list-none flex-col gap-2.5 ps-0 [counter-reset:yay-list]", className)}
      {...(props as React.ComponentProps<"ol">)}
    />
  );
}

export function ListItem({ className, children, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="list-item"
      className={cn(
        "relative ps-8 leading-relaxed [counter-increment:yay-list]",
        "before:absolute before:start-0 before:top-[0.15em] before:grid before:size-5 before:place-items-center",
        // star
        "group-data-[marker=star]/list:before:content-['★'] group-data-[marker=star]/list:before:text-[1.05em] group-data-[marker=star]/list:before:text-accent group-data-[marker=star]/list:before:[text-shadow:0_0_0_var(--yay-color-edge),0_1px_2px_rgb(var(--yay-shadow-ink)/0.4)]",
        // number stickers
        "group-data-[marker=number]/list:before:content-[counter(yay-list)] group-data-[marker=number]/list:before:size-6 group-data-[marker=number]/list:before:-rotate-6 group-data-[marker=number]/list:before:rounded-full group-data-[marker=number]/list:before:border-2 group-data-[marker=number]/list:before:border-edge group-data-[marker=number]/list:before:bg-primary group-data-[marker=number]/list:before:font-display group-data-[marker=number]/list:before:text-xs group-data-[marker=number]/list:before:font-extrabold group-data-[marker=number]/list:before:text-on-primary group-data-[marker=number]/list:before:shadow-sticker",
        // check stamps
        "group-data-[marker=check]/list:before:content-['✓'] group-data-[marker=check]/list:before:rounded-full group-data-[marker=check]/list:before:border-2 group-data-[marker=check]/list:before:border-edge group-data-[marker=check]/list:before:bg-success group-data-[marker=check]/list:before:text-xs group-data-[marker=check]/list:before:font-extrabold group-data-[marker=check]/list:before:text-on-success group-data-[marker=check]/list:before:shadow-sticker",
        // dash = cut line
        "group-data-[marker=dash]/list:before:content-[''] group-data-[marker=dash]/list:before:top-[0.75em] group-data-[marker=dash]/list:before:h-0 group-data-[marker=dash]/list:before:w-4 group-data-[marker=dash]/list:before:border-t-2 group-data-[marker=dash]/list:before:border-dashed group-data-[marker=dash]/list:before:border-fg-muted",
        className,
      )}
      {...props}
    >
      {children}
    </li>
  );
}

/* ---- Highlight -------------------------------------------------------------------- */

export interface HighlightProps extends React.ComponentProps<"span"> {
  /** The full text to show. */
  text: string;
  /** Word(s) to highlight, case-insensitive. */
  query: string | string[];
  markClassName?: string;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Marks every match of `query` inside `text` with a stroke of highlighter. */
export function Highlight({ text, query, markClassName, className, ...props }: HighlightProps) {
  const terms = (Array.isArray(query) ? query : [query]).map((q) => q.trim()).filter(Boolean);
  if (!terms.length) return <span className={className} {...props}>{text}</span>;
  const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <span data-slot="highlight" className={className} {...props}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className={cn(
              "rounded-[3px] bg-transparent px-0.5 text-inherit [box-decoration-break:clone]",
              "bg-[linear-gradient(transparent_45%,var(--yay-color-accent)_45%,var(--yay-color-accent)_92%,transparent_92%)]",
              markClassName,
            )}
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
