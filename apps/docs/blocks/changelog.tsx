"use client";

import { Badge, Timeline, TimelineDescription, TimelineItem, TimelineTime, TimelineTitle } from "@yaykit/ui";

const entries = [
  { date: "2026-11-27", version: "2.4", title: "Holo for everyone", body: "Holo finish is now on every plan.", tone: "sunny" as const, tag: "New" },
  { date: "2026-11-12", version: "2.3", title: "Faster proofs", body: "Proofs arrive in under 10 minutes.", tone: "mint" as const, tag: "Improved" },
  { date: "2026-10-30", version: "2.2.1", title: "Rounded corners fix", body: "Tiny shapes no longer lose their tips.", tone: "tomato" as const, tag: "Fixed" },
];
const tagTone = { New: "sunny", Improved: "mint", Fixed: "tomato" } as const;

export default function ChangelogBlock() {
  return (
    <section aria-labelledby="cl-title" className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h2 id="cl-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">What's new</h2>
      <Timeline>
        {entries.map((e) => (
          <TimelineItem key={e.version} tone={e.tone}>
            <TimelineTitle>
              {e.title} <Badge variant={tagTone[e.tag as keyof typeof tagTone]} className="ms-1 align-middle">{e.tag}</Badge>
            </TimelineTitle>
            <TimelineTime dateTime={e.date}>v{e.version} · {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(e.date))}</TimelineTime>
            <TimelineDescription>{e.body}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  );
}
