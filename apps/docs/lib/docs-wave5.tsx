"use client";

import { useState } from "react";
import { Card, ContactCard, ExpenseSplit, LessonList, Quiz, ReviewSummary, WeatherCard, type LessonModule, type SplitExpense } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const ReviewsDemo = () => {
  const [stars, setStars] = useState<number | null>(null);
  return (
    <Card className="w-full max-w-xl gap-3 p-5">
      <ReviewSummary locale="en-US" counts={{ 5: 184, 4: 41, 3: 9, 2: 2, 1: 3 }} value={stars} onValueChange={setStars} />
      <p className="m-0 text-sm text-fg-muted" role="status">{stars ? `Showing ${stars}-star reviews` : "Showing all reviews"}</p>
    </Card>
  );
};

const people = [
  { id: "amy", name: "Amy", initials: "A", tone: "tomato" as const },
  { id: "sam", name: "Sam", initials: "S", tone: "sky" as const },
  { id: "mia", name: "Mia", initials: "M", tone: "berry" as const },
];

const SplitDemo = () => {
  const [ex, setEx] = useState<SplitExpense[]>([
    { id: "1", what: "Guesthouse", amount: 180, paidBy: "amy" },
    { id: "2", what: "Dinner", amount: 66, paidBy: "mia" },
    { id: "3", what: "Taxi", amount: 24, paidBy: "sam", split: ["sam", "mia"] },
  ]);
  return (
    <Card className="w-full max-w-md p-5">
      <ExpenseSplit locale="en-US" currency="EUR" people={people} expenses={ex} onSettle={(s) => setEx((x) => [...x, { id: `p${x.length}`, what: "Payback", amount: s.amount, paidBy: s.from, split: [s.to], kind: "payment" }])} />
    </Card>
  );
};

const modulesBase: LessonModule[] = [
  { id: "m1", title: "Getting started", lessons: [{ id: "a", title: "Welcome", minutes: 3, state: "done", kind: "video" }, { id: "b", title: "Tools you'll need", minutes: 6, state: "done", kind: "reading" }] },
  { id: "m2", title: "Your first sticker", lessons: [{ id: "c", title: "Big simple shapes", minutes: 9, state: "current", kind: "video" }, { id: "d", title: "The white edge", minutes: 7, state: "locked", kind: "video" }, { id: "e", title: "Quick check", minutes: 2, state: "locked", kind: "quiz" }] },
];

const LessonsDemo = () => {
  const [v, setV] = useState("c");
  return <Card className="w-full max-w-sm p-5"><LessonList title="Sticker design" modules={modulesBase} value={v} onValueChange={setV} /></Card>;
};

const day = (d: number) => new Date(2026, 11, 11 + d);

export const wave5Docs: Record<string, ComponentDoc> = {
  "review-summary": {
    importLine: `import { ReviewSummary, averageRating } from "@yaykit/ui";`,
    sections: [{ id: "reviews", title: "Ratings with a filter", description: "Tap a bar to show only those reviews.", code: `<ReviewSummary counts={{ 5: 184, 4: 41, 3: 9, 2: 2, 1: 3 }} value={stars} onValueChange={setStars} />`, render: () => <ReviewsDemo /> }],
    a11y: ["The average reads “4.7 out of 5 stars”.", "Each bar says its count and share (“4 stars: 41 reviews, 17%”); as filters they are toggle buttons.", "Levels with no reviews can't be picked."],
    props: [
      { name: "counts", type: "{ 5?: number; 4?: …; 1?: number }", description: "How many reviews per star level." },
      { name: "value / onValueChange", type: "number | null", description: "Optional star filter." },
      { name: "averageRating()", type: "function", description: "The average to one decimal." },
    ],
  },
  "weather-card": {
    importLine: `import { WeatherCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "weather",
        title: "Now and the next days",
        code: `<WeatherCard place="Tbilisi" now={{ temp: 9, kind: "partly", feelsLike: 6, wind: 14 }} days={[{ date, kind: "rain", high: 8, low: 3, rain: 70 }, …]} />`,
        render: () => (
          <WeatherCard
            className="w-full max-w-sm"
            locale="en-US"
            place="Tbilisi"
            now={{ temp: 9, kind: "partly", feelsLike: 6, wind: 14, humidity: 61 }}
            days={[
              { date: day(0), kind: "partly", high: 10, low: 2 },
              { date: day(1), kind: "rain", high: 8, low: 3, rain: 70 },
              { date: day(2), kind: "sun", high: 12, low: 1 },
              { date: day(3), kind: "snow", high: 3, low: -2, rain: 40 },
            ]}
          />
        ),
      },
    ],
    a11y: ["Conditions are always words (“Partly cloudy”), not only an icon.", "Each day reads “Saturday: Rain, high 8°, low 3°, 70% chance of rain”.", "Bring your own data: it doesn't fetch anything."],
    props: [
      { name: "place", type: "string", description: "Heading." },
      { name: "now", type: "{ temp; kind; feelsLike?; wind?; humidity? }", description: "kind: sun, partly, cloud, rain, storm, snow, fog, wind." },
      { name: "days", type: "{ date; kind; high; low; rain? }[]", description: "The next days." },
      { name: "unit", type: "\"C\" | \"F\"", default: "\"C\"", description: "Also switches km/h and mph." },
    ],
  },
  "expense-split": {
    importLine: `import { ExpenseSplit, splitBalances, settleUp } from "@yaykit/ui";`,
    sections: [{ id: "split", title: "Who owes whom", description: "Mark a payment as paid and the balances update.", code: `<ExpenseSplit people={people} expenses={expenses} currency="EUR" onSettle={(s) => addPayback(s)} />`, render: () => <SplitDemo /> }],
    a11y: ["Balances say “gets back” or “owes” in words, with + and −, not only green and red.", "Each “Mark as paid” button names who pays whom.", "settleUp() finds a short list of payments; use it on your server too."],
    props: [
      { name: "people", type: "{ id; name; initials; tone? }[]", description: "The group." },
      { name: "expenses", type: "{ id; what; amount; paidBy; split? }[]", description: "split = who shares it (default everyone); kind \"payment\" for paybacks, which don't count as spending." },
      { name: "onSettle", type: "(s: { from; to; amount }) => void", description: "Shows the Mark as paid buttons." },
      { name: "splitBalances() / settleUp()", type: "functions", description: "The maths, on its own." },
    ],
  },
  "lesson-list": {
    importLine: `import { LessonList } from "@yaykit/ui";`,
    sections: [{ id: "lessons", title: "A course outline", code: `<LessonList title="Sticker design" modules={modules} value={lessonId} onValueChange={open} />`, render: () => <LessonsDemo /> }],
    a11y: ["A navigation landmark with a progressbar (“2 of 5 lessons done”).", "Each lesson says its state: done, up next, not started or locked; locked ones can't be opened.", "The open lesson is aria-current."],
    props: [
      { name: "modules", type: "{ id; title; lessons: { id; title; minutes; state; kind? }[] }[]", description: "state: done, current, open, locked." },
      { name: "value / onValueChange", type: "string", description: "The open lesson." },
      { name: "title", type: "string", default: "\"Course\"", description: "Names the navigation." },
    ],
  },
  quiz: {
    importLine: `import { Quiz } from "@yaykit/ui";`,
    sections: [
      {
        id: "quiz",
        title: "A short quiz",
        code: `<Quiz questions={[{ id: "1", question: "What resolution for print?", options: ["72 dpi", "300 dpi"], answer: 1, explain: "300 dpi keeps edges crisp." }]} onFinish={(score, total) => save(score)} />`,
        render: () => (
          <Quiz
            className="w-full max-w-lg"
            title="Printing"
            questions={[
              { id: "1", question: "What resolution should print files be?", options: ["72 dpi", "150 dpi", "300 dpi"], answer: 2, explain: "300 dpi keeps edges crisp." },
              { id: "2", question: "Why add a white edge?", options: ["It's cheaper", "It makes the sticker pop", "Printers need it"], answer: 1 },
            ]}
          />
        ),
      },
    ],
    a11y: ["Answers are a radio group; Check shows ✓ Right answer and ✕ Your answer in words.", "The result and explanation are announced.", "Next moves focus to the new question."],
    props: [
      { name: "questions", type: "{ id; question; options: string[]; answer: number; explain? }[]", description: "answer is the index of the right option." },
      { name: "onFinish", type: "(score, total) => void", description: "At the end." },
      { name: "title", type: "string", default: "\"Quiz\"", description: "Shown above." },
    ],
  },
  "contact-card": {
    importLine: `import { ContactCard, toVCard } from "@yaykit/ui";`,
    sections: [{ id: "card", title: "A contact", description: "Tap to call or email; Save contact downloads a .vcf; the QR saves it on a phone.", code: `<ContactCard name="Nora Stone" initials="NS" role="Designer" phone="+374 99 123 456" email="nora@example.com" showQr />`, render: () => <ContactCard name="Nora Stone" initials="NS" tone="mint" role="Sticker designer" company="Lemon Studio" phone="+374 99 123 456" email="nora@example.com" website="https://example.com" address="21 Teryan St, Yerevan" showQr /> }],
    a11y: ["An article named “Nora Stone's contact card”.", "Every way to reach them is a real link (tel:, mailto:, website, map) that says what it does.", "The QR code has its own name."],
    props: [
      { name: "name / initials / tone", type: "string", description: "Who." },
      { name: "role / company", type: "string", description: "Line under the name." },
      { name: "phone / email / website / address", type: "string", description: "Each becomes a link." },
      { name: "showQr", type: "boolean", default: "false", description: "QR code with the vCard." },
      { name: "toVCard()", type: "function", description: "The vCard text on its own." },
    ],
  },
};
