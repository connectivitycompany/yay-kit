"use client";

import { useState } from "react";
import { ApprovalCard, ClientOnly, GanttChart, MentionComposer, MessageRow, Skeleton, type ApprovalStatus, type Person } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const people: Person[] = [
  { id: "gor", name: "Gor Meshinyan", initials: "GM", tone: "tomato", handle: "gor" },
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky", handle: "sam" },
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry", handle: "mia" },
  { id: "bot", name: "Deploy Bot", initials: "DB", tone: "mint", handle: "deploy", bot: true },
];
const at = (h: number, m: number) => new Date(2026, 10, 29, h, m);

const RowsDemo = () => {
  const [r, setR] = useState([{ emoji: "🎉", label: "party", count: 5 }, { emoji: "🍋", label: "lemon", count: 3, reacted: true }]);
  return (
    <div role="log" aria-label="#general" className="w-full rounded-card border-2 border-line bg-surface py-2">
      <MessageRow author={people[1]!} at={at(9, 12)} locale="en-US" reactions={r} onReact={(e) => setR((x) => x.map((y) => (y.emoji === e ? { ...y, count: y.count + (y.reacted ? -1 : 1), reacted: !y.reacted } : y)))} replies={{ count: 3, people: people.slice(0, 3) }} onOpenThread={() => {}}>
        We hit 1,000 orders this week! Thank you everyone 🍋
      </MessageRow>
      <MessageRow author={people[1]!} at={at(9, 13)} continued locale="en-US">Full numbers are in the dashboard.</MessageRow>
      <MessageRow author={people[3]!} at={at(9, 40)} locale="en-US">✅ Deployed to production (2m 14s).</MessageRow>
    </div>
  );
};

const ComposerDemo = () => {
  const [v, setV] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 pt-48">
      {sent.length ? <ul className="m-0 list-none p-0 text-sm">{sent.map((s, i) => <li key={i}>You: {s}</li>)}</ul> : null}
      <MentionComposer value={v} onValueChange={setV} onSubmit={(t) => { setSent((x) => [...x, t]); setV(""); }} people={people} label="Message #general" placeholder="Type @ to mention someone" />
    </div>
  );
};

const ApprovalDemo = () => {
  const [s, setS] = useState<ApprovalStatus>("pending");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ApprovalCard
        agent="Scout"
        action="Send calendar invites to 6 people"
        description="Adds “Team offsite” on Mar 12–13 to everyone's calendar."
        details={<pre className="m-0 whitespace-pre-wrap">{"To: gor@, sam@, mia@, leo@, nora@, kenji@\nWhen: Mar 12, 10:00 – Mar 13, 15:00"}</pre>}
        status={s}
        onApprove={() => setS("approved")}
        onDeny={() => setS("denied")}
      />
      {s !== "pending" ? <button type="button" className="self-start text-sm underline" onClick={() => setS("pending")}>Ask again</button> : null}
    </div>
  );
};

const d = (n: number) => new Date(2026, 11, n);

export const wave6Docs: Record<string, ComponentDoc> = {
  "message-row": {
    importLine: `import { MessageRow } from "@yaykit/ui";`,
    sections: [{ id: "rows", title: "A channel", description: "Hover or tab into a message for quick actions. The second message from Sam is grouped.", code: `<MessageRow author={sam} at={date} reactions={reactions} onReact={react} replies={{ count: 3, people }} onOpenThread={openThread}>
  We hit 1,000 orders this week!
</MessageRow>
<MessageRow author={sam} at={date} continued>Full numbers are in the dashboard.</MessageRow>`, render: () => <ClientOnly fallback={<Skeleton className="h-48 w-full rounded-card" />}><RowsDemo /></ClientOnly>, align: "start" }],
    a11y: ["Each message is an article named by its author and time — grouped ones too.", "Quick actions appear on keyboard focus as well as hover, and name whose message they act on.", "Reactions are toggle buttons with counts; “3 replies” is a button."],
    props: [
      { name: "author / at", type: "Person / Date", description: "Who and when." },
      { name: "continued", type: "boolean", description: "Same author a moment ago: hides the repeated avatar and name." },
      { name: "reactions / onReact", type: "Reaction[] / (emoji) => void", description: "Emoji reactions." },
      { name: "replies / onOpenThread", type: "{ count; people?; last? } / () => void", description: "Thread link." },
      { name: "highlight / edited", type: "boolean", description: "Mentions you / was edited." },
    ],
  },
  "mention-composer": {
    importLine: `import { MentionComposer } from "@yaykit/ui";`,
    sections: [{ id: "composer", title: "Type @ to mention", description: "↑/↓ pick, Enter or Tab insert, Esc closes. Enter sends, Shift+Enter is a new line.", code: `<MentionComposer value={text} onValueChange={setText} onSubmit={send} people={team} label="Message #general" />`, render: () => <ComposerDemo />, align: "start" }],
    a11y: ["Focus stays in the box; the highlighted person is aria-activedescendant.", "The number of suggestions is announced.", "Matches the start of a name or handle, not letters in the middle."],
    props: [
      { name: "value / onValueChange / onSubmit", type: "string", description: "Controlled text and send." },
      { name: "people", type: "{ id; name; initials; handle?; tone? }[]", description: "Who can be mentioned." },
      { name: "tools", type: "ReactNode", description: "Buttons under the box (attach, emoji)." },
      { name: "label / placeholder", type: "string", description: "Name and hint." },
    ],
  },
  "approval-card": {
    importLine: `import { ApprovalCard } from "@yaykit/ui";`,
    sections: [{ id: "approval", title: "An agent asks first", code: `<ApprovalCard agent="Scout" action="Send calendar invites to 6 people" details={…} risk="medium" status={status} onApprove={(always) => run(always)} onDeny={cancel} />`, render: () => <ApprovalDemo /> }],
    a11y: ["A region named by the action, with the risk in words (“High risk — can't be undone”).", "The decision is announced in a status message.", "“Always allow this” is a real checkbox passed to onApprove."],
    props: [
      { name: "action / agent / description / details", type: "ReactNode", description: "What, who, why and exactly how." },
      { name: "risk", type: "\"low\" | \"medium\" | \"high\"", default: "\"medium\"", description: "How careful to be." },
      { name: "status", type: "\"pending\" | \"approved\" | \"denied\" | \"expired\"", description: "Controlled state." },
      { name: "onApprove / onDeny", type: "(always: boolean) => void / () => void", description: "Answers." },
    ],
  },
  "gantt-chart": {
    importLine: `import { GanttChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "gantt",
        title: "A project timeline",
        code: `<GanttChart today={new Date()} onTaskClick={open} tasks={[{ id, title, start, end, progress: 60, group: "Design", assignee }]} />`,
        render: () => (
          <GanttChart
            className="w-full"
            locale="en-US"
            title="Website relaunch"
            from={d(1)}
            days={21}
            today={d(8)}
            onTaskClick={() => {}}
            tasks={[
              { id: "1", title: "Write homepage copy", start: d(3), end: d(9), progress: 60, group: "Content", assignee: people[0] },
              { id: "2", title: "New pricing page", start: d(8), end: d(14), progress: 10, group: "Design", assignee: people[1] },
              { id: "3", title: "Fix checkout on Safari", start: d(2), end: d(6), progress: 100, group: "Engineering", assignee: people[2] },
              { id: "4", title: "Launch email", start: d(13), end: d(18), group: "Content", assignee: people[2] },
            ]}
          />
        ),
        align: "start",
      },
    ],
    a11y: ["Each task reads in words: “Write homepage copy: Dec 3 to Dec 9, 60% done, Gor Meshinyan”.", "With onTaskClick each bar is a button; task names stay pinned while the days scroll.", "Opens with today in view; a legend names the colour groups."],
    props: [
      { name: "tasks", type: "{ id; title; start; end; progress?; group?; assignee? }[]", description: "The bars." },
      { name: "from / days", type: "Date / number", description: "The window shown (defaults fit the tasks)." },
      { name: "today", type: "Date", description: "Draws a today line and scrolls to it." },
      { name: "onTaskClick", type: "(task) => void", description: "Makes bars buttons." },
    ],
  },
};
