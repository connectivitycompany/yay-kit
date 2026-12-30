"use client";

import { useState, type ReactNode } from "react";
import { CodeWords } from "./code-words";
import { MAIN, loadSandbox, type Files } from "@/lib/sandbox";
import { LiveEditor } from "./live-editor";
import { FrameLoader } from "./live-frame";
import { OpenInStackBlitz } from "./open-in-stackblitz";
import { CodeBlock, Tabs, TabsContent, TabsList, TabsTrigger, toast } from "@yaykit/ui";

export const DemoBlock = ({
  id,
  title,
  description,
  code,
  children,
  align = "center",
  motion = false,
  slug,
}: {
  id: string;
  title: string;
  description?: string;
  code: string;
  children: ReactNode;
  align?: "center" | "start";
  motion?: boolean;
  slug: string;
}) => {
  const [files, setFiles] = useState<Files>();
  const [mine, setMine] = useState("");
  const prepare = async () => {
    if (files) return;
    try {
      const found = (await loadSandbox(slug))[id]!;
      setMine(found[MAIN]!);
      setFiles(found);
    } catch {
      toast.danger("Couldn't open the editor. Please try again.");
    }
  };
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <h2 id={`${id}-title`} className="font-display text-2xl font-extrabold tracking-[-0.03em]">
        <a href={`#${id}`} className="group inline-flex items-center gap-2 rounded-[8px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
          {title}
          <span aria-hidden="true" className="text-fg-muted opacity-0 transition-opacity group-hover:opacity-100">#</span>
        </a>
      </h2>
      {description ? <p className="mt-1.5 max-w-[65ch] leading-relaxed text-fg-muted"><CodeWords>{description}</CodeWords></p> : null}

      <Tabs defaultValue="preview" className="mt-5 gap-3" onValueChange={(v) => v === "edit" && prepare()}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label={`${title} example`}>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="edit" onPointerEnter={() => void loadSandbox(slug).catch(() => {})}>Edit</TabsTrigger>
          </TabsList>
          <OpenInStackBlitz title={title} slug={slug} demo={id} files={files && { ...files, [MAIN]: mine }} />
        </div>
        <TabsContent value="preview">
          {motion ? <MotionStage align={align}>{children}</MotionStage> : (
          <div
            className={`flex min-h-48 flex-wrap items-center gap-5 wrap-break-word [:where(&>*)]:max-w-full rounded-card border-(length:--yay-edge-width) border-edge bg-sunken bg-[linear-gradient(to_right,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px)] bg-size-[24px_24px] p-8 shadow-sticker sm:p-10 ${align === "center" ? "justify-center" : "justify-start"}`}
          >
            {children}
          </div>
          )}
        </TabsContent>
        <TabsContent value="code">
          <CodeView code={code} />
        </TabsContent>
        <TabsContent value="edit">
          {files ? <LiveEditor title={title} files={files} code={mine} onCode={setMine} /> : <div className="relative h-80 overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-canvas shadow-sticker"><FrameLoader /></div>}
        </TabsContent>
      </Tabs>
    </section>
  );
};

export const CodeView = ({ code }: { code: string }) => {
  return <CodeBlock code={code.trim()} onCopied={() => toast.success("Copied! Yay.")} />;
};

const stageCls =
  "flex min-h-48 flex-wrap items-center gap-5 wrap-break-word [:where(&>*)]:max-w-full rounded-card border-(length:--yay-edge-width) border-edge bg-sunken bg-[linear-gradient(to_right,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px)] bg-size-[24px_24px] p-8 shadow-sticker sm:p-10";

const MotionStage = ({ children, align }: { children: ReactNode; align: "center" | "start" }) => {
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const [calm, setCalm] = useState(false);
  const btn =
    "inline-flex h-8 items-center gap-1.5 rounded-pill border-2 border-line bg-surface px-3 text-xs font-bold outline-none hover:border-fg-muted/60 aria-pressed:border-edge aria-pressed:bg-accent aria-pressed:text-on-accent focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
  return (
    <div className="flex flex-col gap-3">
      <div role="toolbar" aria-label="Motion preview" className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => setRun((r) => r + 1)}>
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5" /></svg>
          Replay
        </button>
        <button type="button" className={btn} aria-pressed={slow} onClick={() => { setSlow((v) => !v); setRun((r) => r + 1); }}>
          🐢 Slow-mo
        </button>
        <button type="button" className={btn} aria-pressed={calm} onClick={() => { setCalm((v) => !v); setRun((r) => r + 1); }}>
          Calm mode
        </button>
      </div>
      <div
        key={`${run}-${slow}-${calm}`}
        data-motion={calm ? "reduce" : slow ? "slow" : undefined}
        className={`${stageCls} ${align === "center" ? "justify-center" : "justify-start"}`}
      >
        {children}
      </div>
      {calm ? <p className="m-0 text-xs text-fg-muted">Calm mode shows what people with “reduce motion” turned on will see.</p> : null}
    </div>
  );
};
