"use client";

import { useRef, useState } from "react";
import { Button, ButtonGroup, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, toast } from "@yaykit/ui";
import { SITE_URL } from "@/lib/site";

/** Links that open an assistant with the message written. Perplexity asks it right away; the others wait for the person. */
const assistants = [
  { name: "Claude", href: "https://claude.ai/new", param: "q" },
  { name: "ChatGPT", href: "https://chatgpt.com/", param: "prompt" },
  { name: "Cursor", href: "https://cursor.com/link/prompt", param: "text" },
  { name: "Perplexity", href: "https://www.perplexity.ai/search", param: "q" },
];

const NewTab = () => (
  <>
    <span className="sr-only"> (opens in a new tab)</span>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ms-auto size-3.5 text-fg-muted rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
  </>
);

/** Gives an AI assistant what it needs to know: copies the text page at `page`, or opens the assistant with a link to it. */
export const CopyForAI = ({ name, page }: { name: string; page: string }) => {
  const text = useRef<Promise<string> | null>(null);
  const [copied, setCopied] = useState(false);
  const load = () => {
    text.current ??= fetch(page).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    text.current.catch(() => (text.current = null));
    return text.current;
  };
  const copy = async () => {
    try {
      // Safari only allows copying right after a click, so it gets the promise and not the finished text
      if (typeof ClipboardItem !== "undefined") await navigator.clipboard.write([new ClipboardItem({ "text/plain": load().then((t) => new Blob([t], { type: "text/plain" })) })]);
      else await navigator.clipboard.writeText(await load());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast.success("Copied. Paste it into your AI assistant.");
    } catch {
      toast.danger("Couldn't copy it. Please try again.");
    }
  };
  const message = `Read ${SITE_URL}${page} and help me add ${name} from YaYKit to my React project.`;
  return (
    <ButtonGroup aria-label="Use with AI" className="self-start">
      <Button size="sm" variant="paper" onClick={copy} onPointerEnter={load} onFocus={load}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {copied ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><path d="M10 4l1.6 4.9L16.5 10.5l-4.9 1.6L10 17l-1.6-4.9L3.5 10.5l4.9-1.6zM18 15v6M15 18h6" /></>}
        </svg>
        Copy for AI
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="paper" className="px-2.5" aria-label={`Open ${name} in an AI assistant`}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9.5l6 6 6-6" /></svg>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {assistants.map((a) => (
            <DropdownMenuItem key={a.name} asChild>
              <a href={`${a.href}?${a.param}=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
                Open in {a.name}
                <NewTab />
              </a>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <a href={page} target="_blank" rel="noreferrer">
              View as plain text
              <NewTab />
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
};
