"use client";

import { useState } from "react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger, toast } from "@yaykit/ui";
import type { Theme } from "@/emails/base";
import { CodeView } from "./demo-block";
import { LiveFrame } from "./live-frame";

const camel = (slug: string) => slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** An email in any theme, with the code for the theme that's picked. */
export const EmailStudio = ({ slug, name, subject, code, base, looks }: { slug: string; name: string; subject: string; code: string; base: string; looks: Record<string, { label: string; theme: Theme }> }) => {
  const [look, setLook] = useState("sage");
  const src = `/demo/email/${slug}/${look}`;
  const { theme } = looks[look]!;
  const themed = base.replace(/export const theme = \{[\s\S]*?\n\};/, `export const theme = {\n${Object.entries(theme).map(([k, v]) => `  ${k}: "${v}",`).join("\n")}\n};`);
  const copy = async () => {
    try {
      const html = await fetch(src).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
      await navigator.clipboard.writeText(html);
      toast.success("Copied the finished HTML");
    } catch {
      toast.danger("Couldn't copy it. Please try again.");
    }
  };
  const use = `import ${camel(slug)}, { sample } from "./emails/${slug}";

const { subject, html, text } = ${camel(slug)}(sample); // your own data goes here

// then give all three to whatever sends your email:
await sender.send({ to: "someone@example.com", subject, html, text });`;

  return (
    <>
      <section aria-labelledby="look-title" className="flex flex-col gap-4">
        <h2 id="look-title" className="sr-only">Preview</h2>
        <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
          <legend className="sr-only">Theme</legend>
          {Object.entries(looks).map(([id, l]) => (
            <label key={id} className="inline-flex cursor-pointer items-center gap-2 rounded-pill border-2 border-line bg-surface py-1.5 pe-3.5 ps-2 text-sm font-semibold hover:border-fg-muted/60 has-[:checked]:border-fg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
              <input type="radio" name="look" value={id} checked={look === id} onChange={() => setLook(id)} className="sr-only" />
              <span aria-hidden="true" className="size-5 rounded-full border-2 border-line" style={{ background: `linear-gradient(135deg, ${l.theme.primary} 50%, ${l.theme.accent} 50%)` }} />
              {l.label}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-line px-4 py-2.5">
            <p className="m-0 min-w-0"><span className="text-fg-muted">Subject</span> <span className="font-semibold">{subject}</span></p>
            <Button size="sm" variant="ghost" onClick={copy}>Copy HTML</Button>
          </div>
          <LiveFrame key={src} src={src} title={`${name} email in ${looks[look]!.label}`} className="h-[46rem] max-h-[85dvh] w-full" />
        </div>
      </section>

      <section aria-labelledby="code-title" className="flex flex-col gap-4">
        <h2 id="code-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Code</h2>
        <p className="m-0 max-w-[65ch] text-fg-muted">
          Save both files in an <code className="font-mono text-sm">emails</code> folder on your server. Your name, address and colours are at the top of <code className="font-mono text-sm">base.ts</code>, and it already has the theme you picked above.
        </p>
        <Tabs defaultValue="email" className="gap-3">
          <TabsList aria-label="Files">
            <TabsTrigger value="email">{slug}.ts</TabsTrigger>
            <TabsTrigger value="base">base.ts</TabsTrigger>
            <TabsTrigger value="use">Send it</TabsTrigger>
          </TabsList>
          <TabsContent value="email"><CodeView code={code} /></TabsContent>
          <TabsContent value="base"><CodeView code={themed} /></TabsContent>
          <TabsContent value="use"><CodeView code={use} /></TabsContent>
        </Tabs>
      </section>
    </>
  );
};
