"use client";

import { useState } from "react";
import { TokenMeter, InlineSuggestion, ResponsePanel, SourcePassage } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const before = "We would like to let you know that we are really excited to commence a new breakfast menu.";
const after = "Heads up: we're excited to start a new breakfast menu! 🙂";

const SuggestionDemo = () => {
  const [state, setState] = useState<"open" | "accepted" | "rejected">("open");
  if (state !== "open")
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="m-0">{state === "accepted" ? after : before}</p>
        <button type="button" className="text-sm font-semibold underline" onClick={() => setState("open")}>Show the suggestion again</button>
      </div>
    );
  return <InlineSuggestion className="w-full max-w-xl" label="Friendlier" original={before} suggestion={after} onAccept={() => setState("accepted")} onReject={() => setState("rejected")} onRetry={() => {}} />;
};

const PanelsDemo = () => {
  const [best, setBest] = useState<string | null>(null);
  const [v, setV] = useState<Record<string, "up" | "down" | null>>({});
  return (
    <div className="grid w-full gap-3 md:grid-cols-2">
      <ResponsePanel model="Swift S" settings="temp 0.7" text="“Oat latte: calm in a cup.”" locale="en-US" stats={{ firstTokenMs: 250, totalMs: 410, tokensIn: 42, tokensOut: 9, cost: 0.0000117 }} verdict={v.s ?? null} onVerdict={(x) => setV({ ...v, s: x })} best={best === "s"} onBest={() => setBest("s")} />
      <ResponsePanel model="Deep L" settings="temp 0.7" text="“Made slow. Ready fast.” It contrasts care with convenience, which suits busy office workers." locale="en-US" stats={{ firstTokenMs: 1400, totalMs: 2600, tokensIn: 42, tokensOut: 21, cost: 0.00063 }} verdict={v.d ?? null} onVerdict={(x) => setV({ ...v, d: x })} best={best === "d"} onBest={() => setBest("d")} />
    </div>
  );
};

export const aiToolsDocs: Record<string, ComponentDoc> = {
  "inline-suggestion": {
    importLine: `import { InlineSuggestion, diffWords } from "@yaykit/ui";`,
    sections: [{ id: "rewrite", title: "Suggested rewrite", description: "Switch between Changes and Result. Nothing changes until Accept.", code: `<InlineSuggestion label="Friendlier" original={text} suggestion={rewrite} onAccept={apply} onReject={close} onRetry={again} />`, render: () => <SuggestionDemo />, align: "start" }],
    a11y: [
      "Removed and added words use <del> and <ins> and are also said in words (“removed: …”, “added: …”), since many screen readers skip del/ins.",
      "A heading names the suggestion; aria-busy while a new one is written.",
      "The AI never edits without a press: Accept, Reject or Try again.",
      "diffWords() gives the same word diff as data.",
    ],
    props: [
      { name: "original / suggestion", type: "string", description: "Before and after." },
      { name: "label", type: "string", description: "What was asked for, e.g. “Shorter”." },
      { name: "onAccept / onReject / onRetry", type: "() => void", description: "The choices." },
      { name: "busy", type: "boolean", description: "While a suggestion is being written." },
    ],
  },
  "response-panel": {
    importLine: `import { ResponsePanel } from "@yaykit/ui";`,
    sections: [{ id: "compare", title: "Compare models", code: `<ResponsePanel model="Swift S" text={text} streaming={busy} stats={{ firstTokenMs, totalMs, tokensIn, tokensOut, cost }} onVerdict={setVote} best={best} onBest={pick} />`, render: () => <PanelsDemo />, align: "start" }],
    a11y: [
      "An article named by the model; stats are a description list (First word, Total, Tokens, Cost).",
      "Streaming text is aria-busy and read once it's finished.",
      "Errors are a role=alert, never a silent empty box.",
      "Thumbs and “Pick as best” are toggle buttons that name the model.",
    ],
    props: [
      { name: "model / settings", type: "string", description: "Header." },
      { name: "text / streaming / error", type: "string / boolean / string", description: "The answer." },
      { name: "stats", type: "{ firstTokenMs, totalMs, tokensIn, tokensOut, cost }", description: "All optional." },
      { name: "verdict / onVerdict / best / onBest", type: "…", description: "Rating and picking." },
    ],
  },
  "token-meter": {
    importLine: `import { TokenMeter } from "@yaykit/ui";`,
    sections: [
      { id: "ok", title: "Room to spare", code: `<TokenMeter limit={8000} parts={[{ label: "System", tokens: 400 }, { label: "Prompt", tokens: 1800 }, { label: "Answer room", tokens: 1000 }]} />`, render: () => <TokenMeter className="w-full max-w-md" locale="en-US" limit={8000} parts={[{ label: "System", tokens: 400 }, { label: "Prompt", tokens: 1800 }, { label: "Answer room", tokens: 1000 }]} /> },
      { id: "over", title: "Over the limit", code: `<TokenMeter limit={8000} parts={[…]} />`, render: () => <TokenMeter className="w-full max-w-md" locale="en-US" limit={8000} parts={[{ label: "System", tokens: 400 }, { label: "Prompt", tokens: 7200 }, { label: "Answer room", tokens: 1000 }]} /> },
    ],
    a11y: ["role=meter with the total in words (“3,200 of 8,000 tokens, 40%”).", "“Nearly full” and “over the limit” are written, not only coloured.", "Each part has a legend entry with its count."],
    props: [
      { name: "parts", type: "{ label, tokens }[]", description: "Up to 4 parts, in chart colours." },
      { name: "limit", type: "number", description: "The model's context size." },
      { name: "label / locale", type: "string", description: "Name and number format." },
    ],
  },
  "source-passage": {
    importLine: `import { SourcePassage } from "@yaykit/ui";`,
    sections: [{ id: "quote", title: "Where an answer came from", code: `<SourcePassage index={1} title="Refund policy" location="Page 2" text={sectionText} quote="Refunds take 5 working days" onOpen={open} />`, render: () => <SourcePassage className="w-full max-w-md" index={1} icon="↩" title="Refund policy" location="Page 2 · How long it takes · updated 2 Nov" text={"Once we approve a refund, the money goes back to the card you paid with. Refunds take 5 working days to show up; some banks take a little longer. We'll email you when it's sent."} quote="Refunds take 5 working days to show up" onOpen={() => {}} />, align: "start" }],
    a11y: ["The quoted words are a <mark>, also said as “quoted: …”.", "Named by the document title; where in it is written under the title.", "The quote is scrolled into view inside long passages."],
    props: [
      { name: "title / location / icon / index", type: "…", description: "Which document and where." },
      { name: "text / quote", type: "string", description: "The passage and the words to mark." },
      { name: "onOpen / openLabel", type: "() => void / string", description: "Open the full document." },
    ],
  },
};
