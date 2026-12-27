"use client";

import { useState } from "react";
import { Button, ClipboardButton, FeedbackButton, GiftCard, GiftCardForm, ScoreSurvey, ScratchCard, WhatsNew, giftCardDesigns, toast, type WhatsNewItem } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const updates: WhatsNewItem[] = [
  { id: "calendar-sync", title: "Your calendar stays in step", date: "2026-12-18", tag: "New", description: "Bookings now show up in your own calendar within a minute.", href: "#updates" },
  { id: "faster-search", title: "Search is twice as fast", date: "2026-12-11", tag: "Better", description: "Even with ten thousand clients." },
  { id: "late-fees", title: "Late fees add up correctly", date: "2026-12-02", tag: "Fixed", description: "Fees on part-paid invoices were rounded the wrong way." },
  { id: "teams", title: "Invite your team", date: "2026-11-20", tag: "New", description: "Everyone gets their own login and their own day view." },
];

const News = () => {
  const [seen, setSeen] = useState<string | null>("late-fees");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <WhatsNew items={updates} seenId={seen} onSeen={setSeen} allHref="/changelog" />
      <Button size="sm" variant="ghost" onClick={() => setSeen("late-fees")}>Mark two as unread</Button>
    </div>
  );
};

const Survey = () => {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <ScoreSurvey key={round} question="How likely are you to recommend Studio to a friend?" onSubmit={() => pause(600)} />
      <Button size="sm" variant="ghost" onClick={() => setRound((r) => r + 1)}>Start again</Button>
    </div>
  );
};

const Scratch = () => {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <ScratchCard key={round}>
        <div className="flex flex-col items-center gap-3">
          <p className="m-0 font-semibold text-fg-muted">You won</p>
          <p className="m-0 font-display text-5xl font-extrabold leading-none tracking-[-0.04em]">20% off</p>
          <ClipboardButton value="HOLO20" copyLabel="Copy HOLO20" />
        </div>
      </ScratchCard>
      <Button size="sm" variant="ghost" onClick={() => setRound((r) => r + 1)}>New card</Button>
    </div>
  );
};

export const engageDocs: Record<string, ComponentDoc> = {
  "whats-new": {
    importLine: `import { WhatsNew } from "@yaykit/ui";`,
    sections: [
      {
        id: "updates",
        title: "Updates with an unread count",
        description: "Open it and the count clears. What was unread stays marked until you close it.",
        code: `<WhatsNew
  storageKey="studio-news"
  allHref="/changelog"
  items={[
    { id: "calendar-sync", title: "Your calendar stays in step", date: "2026-12-18", tag: "New", description: "…", href: "/changelog#calendar" },
    { id: "faster-search", title: "Search is twice as fast", date: "2026-12-11", tag: "Better" },
  ]}
/>`,
        render: () => <News />,
      },
    ],
    a11y: ["The number is part of the button's name: “What's new, 2 unread”.", "Unread updates say so in words, not only with a dot.", "The list scrolls with the keyboard, and Escape closes it."],
    props: [
      { name: "items", type: "{ id, title, date, description?, tag?, href? }[]", description: "Newest first." },
      { name: "storageKey", type: "string", description: "Remembers what was read on this device." },
      { name: "seenId / onSeen", type: "string | null / (id) => void", description: "Or save it with the person's account." },
      { name: "allHref", type: "string", description: "Link to your full changelog." },
      { name: "labels / locale", type: "Partial<WhatsNewLabels> / string", description: "Every built-in word, for other languages." },
    ],
  },
  "feedback-button": {
    importLine: `import { FeedbackButton } from "@yaykit/ui";`,
    sections: [
      {
        id: "send",
        title: "An idea or a bug",
        description: "This demo sends nothing. Close it half-way and open it again: the message is still there.",
        code: `<FeedbackButton
  floating
  onSend={async ({ kind, message, image }) => {
    const body = new FormData();
    body.set("kind", kind);
    body.set("message", message);
    if (image) body.set("image", image);
    const res = await fetch("/api/feedback", { method: "POST", body });
    if (!res.ok) return "That didn't send. Please try again.";
  }}
/>`,
        render: () => <FeedbackButton onSend={() => pause(800)} />,
      },
    ],
    a11y: ["An empty message is explained and focus goes back to the field.", "If sending fails, the message stays so nobody types it twice.", "People choose the picture themselves. Nothing on their screen is captured.", "After sending, focus moves to “Thank you!”."],
    props: [
      { name: "onSend", type: "({ kind, message, image }) => Promise<string | void>", description: "Return a message if it didn't work." },
      { name: "kinds", type: "{ id, label, placeholder? }[]", description: "Default: Idea, Bug, Other. One kind hides the choice." },
      { name: "floating", type: "boolean", description: "Pins it to the corner of the window." },
      { name: "screenshot / maxImageSize", type: "boolean / number", description: "Allow a picture, and its limit in bytes. Default 5 MB. Check both again on your server." },
      { name: "labels", type: "Partial<FeedbackLabels>", description: "Every built-in word, for other languages." },
    ],
  },
  "score-survey": {
    importLine: `import { ScoreSurvey } from "@yaykit/ui";`,
    sections: [
      {
        id: "score",
        title: "One question, then the right follow-up",
        description: "Try a 3, an 8 and a 10: the second question changes.",
        code: `<ScoreSurvey
  question="How likely are you to recommend Studio to a friend?"
  onScore={(score) => api.saveScore(score)}
  onSubmit={({ score, comment }) => api.saveAnswer(score, comment)}
  onClose={hide}
/>`,
        render: () => <Survey />,
      },
    ],
    a11y: ["The numbers are a radio group: one Tab stop, then arrow keys.", "What 0 and 10 mean is written and read out.", "Every number looks the same, so no answer is pushed."],
    props: [
      { name: "question", type: "string", description: "What you're asking." },
      { name: "onScore", type: "(score) => void", description: "Called as soon as a number is picked, because many people stop there." },
      { name: "onSubmit", type: "({ score, comment }) => Promise<string | void>", description: "The finished answer." },
      { name: "onClose", type: "() => void", description: "Adds a close button." },
      { name: "labels", type: "Partial<ScoreSurveyLabels>", description: "`followUp` gets the score and returns the second question." },
    ],
  },
  "scratch-card": {
    importLine: `import { ScratchCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "scratch",
        title: "Scratch for a code",
        description: "Rub it with the mouse or a finger. Once enough is gone, the rest falls away.",
        code: `<ScratchCard onReveal={() => api.markOpened()}>
  <p>You won</p>
  <p>20% off</p>
  <ClipboardButton value="HOLO20" copyLabel="Copy HOLO20" />
</ScratchCard>`,
        render: () => <Scratch />,
      },
    ],
    a11y: ["“Show it without scratching” does the same for keyboards, screen readers and tired hands.", "The prize can't be reached or read out until it's open.", "It is in the page's code from the start, so decide prizes and check codes on your server."],
    props: [
      { name: "children", type: "ReactNode", description: "The prize." },
      { name: "cover", type: "string", description: "Printed on the foil. Default “Scratch here”." },
      { name: "threshold", type: "number", description: "How much to scratch, from 0 to 1. Default 0.45." },
      { name: "defaultRevealed / onReveal", type: "boolean / () => void", description: "Start open for someone who's been here, and know when it opens." },
      { name: "revealLabel / revealedLabel", type: "string", description: "The button's words, and what's read out." },
    ],
  },
  "gift-card": {
    importLine: `import { GiftCard, GiftCardForm } from "@yaykit/ui";`,
    sections: [
      {
        id: "buy",
        title: "Choose and preview",
        description: "The card changes as you type. This demo only shows a message at the end.",
        code: `<GiftCardForm
  brand="Yay Studio"
  amounts={[25, 50, 100]}
  min={10}
  max={500}
  onAdd={({ amount, design, to, from, message }) => cart.add({ sku: "gift", amount, design, to, from, message })}
/>`,
        render: () => <GiftCardForm brand="Yay Studio" onAdd={async ({ amount }) => { await pause(500); toast.success(`A $${amount} gift card is in your cart`); }} />,
      },
      {
        id: "card",
        title: "Just the card",
        description: "For an order page or an email preview. Add your own designs with a background and some art.",
        code: `<GiftCard brand="Yay Studio" amount="$50" to="Mia" from="Sam" message="Happy birthday!" design={giftCardDesigns[1]} />`,
        render: () => (
          <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-2">
            {giftCardDesigns.map((d, i) => <GiftCard key={d.id} brand="Yay Studio" amount={["$50", "$25", "$100", "$10"][i]!} design={d} to="Mia" from="Sam" message={["Happy birthday!", "Thank you for everything.", "For your new home.", ""][i]} />)}
          </div>
        ),
      },
    ],
    a11y: ["Amounts and designs are radio groups, so arrow keys move between them.", "A wrong amount is explained with both limits, and focus goes to the field.", "Every design uses colours that stay readable in light and dark."],
    props: [
      { name: "brand", type: "string", description: "Your shop's name on the card." },
      { name: "amounts / min / max / currency", type: "number[] / number / number / string", description: "Fixed amounts, and the limits for “Other amount”. `max={0}` hides it." },
      { name: "designs", type: "{ id, label, className, art? }[]", description: "Four come with it: Ribbon, Rings, Waves and Plain." },
      { name: "onAdd", type: "(value) => Promise<string | void>", description: "Add it to the cart. Check the amount again on your server." },
      { name: "maxMessage", type: "number", description: "Letters in the message. Default 120." },
      { name: "labels / locale", type: "Partial<GiftCardLabels> / string", description: "Every built-in word, for other languages." },
    ],
  },
};
