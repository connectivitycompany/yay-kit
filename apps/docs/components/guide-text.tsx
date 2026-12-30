import Link from "next/link";
import type { ReactNode } from "react";
import { CodeView } from "./demo-block";

const linkClass = "rounded-[4px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-2 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus";

export const idOf = (title: string) => title.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

/** Links, `code` and **bold** inside a line. */
const inline = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+(?:`[^`]+`[^*]*)?\*\*)/).map((part, i) => {
    if (part.startsWith("`")) return <code key={i} className="rounded-[6px] bg-sunken px-1.5 py-0.5 font-mono text-[0.9em] text-fg [overflow-wrap:anywhere]">{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i} className="font-bold text-fg">{inline(part.slice(2, -2))}</strong>;
    const [, label, href] = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
    if (!label || !href) return part;
    return href.startsWith("/")
      ? <Link key={i} href={href} prefetch={false} className={linkClass}>{inline(label)}</Link>
      : <a key={i} href={href} target="_blank" rel="noreferrer" className={linkClass}>{label}<span className="sr-only"> (opens in a new tab)</span></a>;
  });

const Block = ({ text }: { text: string }) => {
  const fence = text.match(/^```(\w*) ?([^\n]*)\n([\s\S]*?)\n?```$/);
  if (fence)
    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        {fence[2] ? <p className="m-0 font-mono text-sm text-fg-muted">{fence[2]}</p> : null}
        <CodeView code={fence[3]!} />
      </div>
    );
  if (text.startsWith("- "))
    return (
      <ul className="m-0 flex list-disc flex-col gap-2 ps-5 leading-relaxed text-fg-muted marker:text-primary">
        {text.split(/\n?^- /m).filter(Boolean).map((item) => <li key={item}>{inline(item)}</li>)}
      </ul>
    );
  return <p className="m-0 leading-relaxed text-fg-muted">{inline(text)}</p>;
};

/** Splits on blank lines, but keeps code in one piece. */
const blocksOf = (text: string) => text.match(/```[\s\S]*?^```$|[^\n][\s\S]*?(?=\n\n|$(?![\s\S]))/gm) ?? [];

/** The small part of Markdown the guides use: headings, text, lists and code. */
export const GuideText = ({ text }: { text: string }) =>
  text.split(/^## /m).map((part, i) => {
    if (!i) return blocksOf(part).map((block) => <Block key={block} text={block} />);
    const [title = "", ...rest] = part.split("\n");
    const id = idOf(title);
    return (
      <section key={id} aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
        <h2 id={id} className="m-0 scroll-mt-24 font-display text-2xl font-extrabold">{inline(title)}</h2>
        {blocksOf(rest.join("\n").trim()).map((block) => <Block key={block} text={block} />)}
      </section>
    );
  });
