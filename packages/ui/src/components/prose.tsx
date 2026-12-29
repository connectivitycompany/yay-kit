import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";

/**
 * Prose — styles long-form content you don't control the markup of
 * (Markdown, CMS output): headings, links, lists with star bullets, quotes,
 * code, tables, images and dashed rules — all in the Sticker Pop style,
 * at a comfortable reading width.
 */
export const Prose = ({ className, asChild, ...props }: ComponentProps<"div"> & { asChild?: boolean }) => {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="prose"
      className={cn(
        "max-w-[68ch] text-[1.0625rem] leading-[1.75] text-fg",
        "[&>*+*]:mt-[1.15em]",
        // headings
        "[&_h1]:font-display [&_h1]:text-4xl [&_h1]:leading-[1.05] [&_h1]:font-extrabold [&_h1]:tracking-[-0.04em]",
        "[&_h2]:mt-[1.8em] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:font-extrabold [&_h2]:tracking-[-0.03em]",
        "[&_h3]:mt-[1.5em] [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:tracking-[-0.02em]",
        "[&_h4]:mt-[1.4em] [&_h4]:font-display [&_h4]:text-xs [&_h4]:font-bold [&_h4]:uppercase [&_h4]:tracking-[0.1em] [&_h4]:text-fg-muted",
        // lead paragraph & text
        "[&>p:first-child]:text-xl [&>p:first-child]:text-fg-muted",
        "[&_strong]:font-bold [&_mark]:bg-accent [&_mark]:px-0.5 [&_mark]:text-on-accent",
        // links
        "[&_a]:rounded-[3px] [&_a]:font-semibold [&_a]:underline [&_a]:decoration-primary [&_a]:decoration-[0.14em] [&_a]:underline-offset-[0.22em] [&_a:hover]:bg-accent/40",
        // lists
        "[&_ul]:ps-6 [&_ol]:ps-6 [&_li]:mt-[0.4em] [&_ul>li]:list-none [&_ul>li]:relative",
        "[&_ul>li]:before:absolute [&_ul>li]:before:-start-5 [&_ul>li]:before:text-accent [&_ul>li]:before:content-['★']",
        "[&_ol]:list-decimal [&_ol>li]:marker:font-display [&_ol>li]:marker:font-bold [&_ol>li]:marker:text-primary",
        // quotes
        "[&_blockquote]:rounded-e-[14px] [&_blockquote]:border-s-[5px] [&_blockquote]:border-accent [&_blockquote]:bg-sunken [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:font-display [&_blockquote]:text-lg [&_blockquote]:font-bold",
        // code
        "[&_:not(pre)>code]:rounded-[6px] [&_:not(pre)>code]:border-2 [&_:not(pre)>code]:border-line [&_:not(pre)>code]:bg-sunken [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em]",
        "[&_pre]:overflow-x-auto [&_pre]:rounded-[18px] [&_pre]:border-[3px] [&_pre]:border-edge [&_pre]:bg-[#1d1a2b] [&_pre]:p-5 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-relaxed [&_pre]:text-[#fff6e9] [&_pre]:shadow-sticker",
        // rules, images, tables
        "[&_hr]:my-[2em] [&_hr]:border-0 [&_hr]:border-t-2 [&_hr]:border-dashed [&_hr]:border-line",
        "[&_img]:rounded-[18px] [&_img]:border-[4px] [&_img]:border-edge [&_img]:shadow-sticker",
        "[&_figcaption:not([data-slot])]:mt-2 [&_figcaption:not([data-slot])]:text-center [&_figcaption:not([data-slot])]:text-sm [&_figcaption:not([data-slot])]:text-fg-muted",
        "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.95rem] [&_th]:border-b-2 [&_th]:border-line [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:font-display [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-[0.08em] [&_th]:text-fg-muted [&_td]:border-b-2 [&_td]:border-dashed [&_td]:border-line [&_td]:px-3 [&_td]:py-2",
        className,
      )}
      {...props}
    />
  );
};
