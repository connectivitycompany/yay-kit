"use client";

import { ScrollBox } from "@/components/scroll-box";
import { CodeWords } from "./code-words";
import { actionsFormsDocs } from "@/lib/docs-actions-forms";
import { displayOverlayDocs } from "@/lib/docs-display-overlays";
import { batch3Docs } from "@/lib/docs-batch3";
import { batch4Docs } from "@/lib/docs-batch4";
import { batch5Docs } from "@/lib/docs-batch5";
import { batch6Docs } from "@/lib/docs-batch6";
import { batch7Docs } from "@/lib/docs-batch7";
import { batch8Docs } from "@/lib/docs-batch8";
import { batch9Docs } from "@/lib/docs-batch9";
import { batch10Docs } from "@/lib/docs-batch10";
import { batch11Docs } from "@/lib/docs-batch11";
import { batch12Docs } from "@/lib/docs-batch12";
import { motionDocs } from "@/lib/docs-motion";
import { shaderDocs } from "@/lib/docs-shaders";
import { sceneryDocs } from "@/lib/docs-scenery";
import { motionMoreDocs } from "@/lib/docs-motion-more";
import { motionThirdDocs } from "@/lib/docs-motion-third";
import { interactionDocs } from "@/lib/docs-interactions";
import { phase2Docs } from "@/lib/docs-phase2";
import { soundsDocs } from "@/lib/docs-sounds";
import { chartsDocs } from "@/lib/docs-charts";
import { newChartsDocs } from "@/lib/docs-charts-new";
import { practicalDocs } from "@/lib/docs-practical";
import { delightDocs } from "@/lib/docs-delight";
import { calendarDocs } from "@/lib/docs-calendar";
import { bookingDocs } from "@/lib/docs-booking";
import { commerceDocs } from "@/lib/docs-commerce";
import { invoiceDocs } from "@/lib/docs-invoice";
import { wave3Docs } from "@/lib/docs-wave3";
import { wave4Docs } from "@/lib/docs-wave4";
import { wave5Docs } from "@/lib/docs-wave5";
import { wave6Docs } from "@/lib/docs-wave6";
import { wave7Docs } from "@/lib/docs-wave7";
import { launchDocs } from "@/lib/docs-launch";
import { engageDocs } from "@/lib/docs-engage";
import { businessDocs } from "@/lib/docs-business";
import { moreDocs } from "@/lib/docs-more";
import { shopDocs } from "@/lib/docs-shop";
import { handyDocs } from "@/lib/docs-handy";
import { darkroomDocs } from "@/lib/docs-darkroom";
import { walletDocs } from "@/lib/docs-wallet";
import { aiStudioDocs } from "@/lib/docs-ai-studio";
import { outdoorDocs } from "@/lib/docs-outdoors";
import { playgroundDocs } from "@/lib/docs-playground";
import { whiteboardDocs } from "@/lib/docs-whiteboard";
import { adminDocs } from "@/lib/docs-batch-admin";
import { workDocs } from "@/lib/docs-batch-work";
import { opsDocs } from "@/lib/docs-batch-ops";
import { placesDocs } from "@/lib/docs-batch-places";
import { aiToolsDocs } from "@/lib/docs-batch-ai";
import { top12Docs } from "@/lib/docs-batch-top12";
import { CodeView, DemoBlock } from "./demo-block";
import { ShadcnCommand } from "./shadcn-command";
import { Playground } from "./playground";
import { playgrounds } from "@/lib/playgrounds";

const docs = {
  ...actionsFormsDocs,
  ...displayOverlayDocs,
  ...batch3Docs,
  ...batch4Docs,
  ...batch5Docs,
  ...batch6Docs,
  ...batch7Docs,
  ...batch8Docs,
  ...batch9Docs,
  ...batch10Docs,
  ...batch11Docs,
  ...batch12Docs,
  ...motionDocs,
  ...motionMoreDocs,
  ...shaderDocs,
  ...sceneryDocs,
  ...motionThirdDocs,
  ...interactionDocs,
  ...phase2Docs,
  ...soundsDocs,
  ...chartsDocs,
  ...newChartsDocs,
  ...practicalDocs,
  ...delightDocs,
  ...calendarDocs,
  ...bookingDocs,
  ...commerceDocs,
  ...invoiceDocs,
  ...wave3Docs,
  ...wave4Docs,
  ...wave5Docs,
  ...wave6Docs,
  ...wave7Docs,
  ...launchDocs,
  ...engageDocs,
  ...businessDocs,
  ...moreDocs,
  ...shopDocs,
  ...handyDocs,
  ...darkroomDocs,
  ...walletDocs,
  ...aiStudioDocs,
  ...outdoorDocs,
  ...playgroundDocs,
  ...whiteboardDocs,
  ...adminDocs,
  ...workDocs,
  ...opsDocs,
  ...placesDocs,
  ...aiToolsDocs,
  ...top12Docs,
};

export const hasDocs = (slug: string) => slug in docs;

export const ComponentDocs = ({ slug }: { slug: string }) => {
  const doc = docs[slug];
  if (!doc) return null;

  const toc = [
    { id: "import", title: "Import" },
    ...doc.sections.map((s) => ({ id: s.id, title: s.title })),
    { id: "accessibility", title: "Accessibility" },
    { id: "props", title: "Props" },
  ];

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_11rem]">
    <div className="flex min-w-0 flex-col gap-16">
      <section id="import" aria-labelledby="import-title" className="scroll-mt-6">
        <h2 id="import-title" className="mb-4 font-display text-2xl font-extrabold tracking-[-0.03em]">Import</h2>
        <CodeView code={doc.importLine} />
        <h3 className="m-0 mt-6 font-display text-lg font-bold">Or own the code</h3>
        <p className="m-0 mb-3 mt-1 text-fg-muted">In a shadcn/ui project, this copies the source in and gives it your theme.</p>
        <ShadcnCommand slug={slug} />
      </section>

      {doc.sections.map((s) => (
        <DemoBlock key={s.id} slug={slug} id={s.id} title={s.title} description={s.description} code={s.code} align={s.align} motion={s.motion}>
          {s.render()}
        </DemoBlock>
      ))}

      {playgrounds[slug] ? <Playground spec={playgrounds[slug]!} /> : null}

      <section id="accessibility" aria-labelledby="a11y-title" className="scroll-mt-6">
        <h2 id="a11y-title" className="mb-5 font-display text-2xl font-extrabold tracking-[-0.03em]">Accessibility</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {doc.a11y.map((line) => (
            <li key={line} className="flex gap-3 rounded-[16px] border-2 border-dashed border-line p-4 leading-relaxed">
              <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-edge bg-success text-on-success shadow-sticker">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <span><CodeWords>{line}</CodeWords></span>
            </li>
          ))}
        </ul>
      </section>

      <section id="props" aria-labelledby="props-title" className="scroll-mt-6">
        <h2 id="props-title" className="mb-1 font-display text-2xl font-extrabold tracking-[-0.03em]">Props</h2>
        {doc.propsFor ? <p className="mb-4 text-fg-muted">For <code className="font-mono text-[0.9em] text-fg">{doc.propsFor}</code></p> : <div className="mb-4" />}
        <ScrollBox aria-labelledby="props-title" className="rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker">
          <table className="w-full min-w-[36rem] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b-2 border-dashed border-line text-start font-display text-xs uppercase tracking-[0.1em] text-fg-muted">
                <th scope="col" className="px-5 py-3 text-start">Prop</th>
                <th scope="col" className="px-5 py-3 text-start">Type</th>
                <th scope="col" className="px-5 py-3 text-start">Default</th>
                <th scope="col" className="px-5 py-3 text-start">What it does</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((p) => (
                <tr key={p.name} className="border-b border-line last:border-0 align-top">
                  <td className="px-5 py-3 font-mono font-semibold text-primary">{p.name}</td>
                  <td className="px-5 py-3 font-mono text-[0.8rem] text-fg-muted">{p.type}</td>
                  <td className="px-5 py-3 font-mono text-[0.8rem]">{p.default ?? "—"}</td>
                  <td className="px-5 py-3 leading-relaxed"><CodeWords>{p.description}</CodeWords></td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollBox>
      </section>
    </div>

    <nav aria-label="On this page" className="hidden xl:block">
      <div className="sticky top-20 flex flex-col gap-1 border-s-2 border-dashed border-line ps-4">
        <p className="mb-2 font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-fg-muted">On this page</p>
        {toc.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="rounded-[6px] py-1 text-sm text-fg-muted outline-none transition-colors hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
          >
            {t.title}
          </a>
        ))}
      </div>
    </nav>
    </div>
  );
};
