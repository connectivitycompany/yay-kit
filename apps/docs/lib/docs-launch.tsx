"use client";

import { useEffect, useState } from "react";
import {
  Avatar, AvatarFallback, AvatarGroup, Button, CancelFlow, Dialog, DialogContent, DialogTitle, DialogTrigger, ReferralCard, SavingsCalculator, Stat, StatLabel, StatValue, TrialBanner, UpgradePrompt, VisuallyHidden, Waitlist,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const rewards = [
  { friends: 1, label: "Skip 100 places" },
  { friends: 3, label: "First month free" },
  { friends: 10, label: "A founder's badge" },
];
const people = (
  <AvatarGroup className="-space-x-1.5">
    <Avatar size="sm"><AvatarFallback>ML</AvatarFallback></Avatar>
    <Avatar size="sm"><AvatarFallback>SK</AvatarFallback></Avatar>
    <Avatar size="sm"><AvatarFallback>JO</AvatarFallback></Avatar>
  </AvatarGroup>
);

const Unlock = () => {
  const [locked, setLocked] = useState(true);
  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <UpgradePrompt
        locked={locked}
        title="See where your bookings come from"
        description="Reports show which days fill up, who comes back and what to charge."
        features={["Bookings by day and by service", "Regulars and first-timers", "Download everything as a spreadsheet"]}
        action={<Button onClick={() => setLocked(false)}>Upgrade to Studio</Button>}
        note="$19 a month. Cancel any time."
      >
        <div className="grid h-full auto-rows-fr grid-cols-2 gap-x-4 gap-y-8 rounded-card border-2 border-line bg-surface p-5 sm:grid-cols-4">
          {[["Bookings", "148"], ["Regulars", "62%"], ["Per visit", "$45"], ["Busiest day", "Friday"], ["No-shows", "3"], ["New people", "27"], ["Quietest day", "Tuesday"], ["Income", "$6,660"], ["Free hours", "14"], ["Waiting", "5"], ["Rating", "4.9"], ["Moved", "8"]].map(([k, v]) => (
            <Stat key={k}><StatLabel>{k}</StatLabel><StatValue className="text-2xl">{v}</StatValue></Stat>
          ))}
        </div>
      </UpgradePrompt>
      {locked ? null : <Button size="sm" variant="paper" onClick={() => setLocked(true)}>Lock it again</Button>}
    </div>
  );
};

const HOUR = 3_600_000;
const Trials = () => {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  if (now === null) return <div className="h-60" />;
  const plans = <Button size="sm">Choose a plan</Button>;
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <TrialBanner labels={{ region: "Trial, early" }} startedAt={now - 5 * 24 * HOUR} endsAt={now + 9 * 24 * HOUR} dismissible action={<Button size="sm" variant="paper">See plans</Button>} />
      <TrialBanner labels={{ region: "Trial, nearly over" }} startedAt={now - 12 * 24 * HOUR} endsAt={now + 2 * 24 * HOUR} action={plans} />
      <TrialBanner labels={{ region: "Trial, ended" }} endsAt={now - HOUR} endedMessage="Your work is safe. Pick a plan to keep editing." action={plans} />
    </div>
  );
};

const reasons = [
  { id: "price", label: "It costs too much", offer: { title: "Would half price help?", description: "Pay half for the next three months. After that it goes back to $19 a month, and we'll email you a week before.", accept: "Take half price" } },
  { id: "unused", label: "I'm not using it enough", offer: { title: "Take a break instead?", description: "Pause for up to three months. You pay nothing, and your work stays where it is.", accept: "Pause my plan" } },
  { id: "missing", label: "Something is missing" },
  { id: "other", label: "Another reason" },
];
const Leaving = () => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="paper">Cancel plan</Button></DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>Cancel plan</DialogTitle></VisuallyHidden>
        <CancelFlow
          reasons={reasons}
          consequences="You can keep using Studio until 31 January. After that your account moves to Free, and nothing is deleted."
          savedMessage="We've updated your plan. There's nothing else to do."
          onAccept={() => pause(800)}
          onCancel={() => pause(800)}
          onKeep={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export const launchDocs: Record<string, ComponentDoc> = {
  waitlist: {
    importLine: `import { Waitlist } from "@yaykit/ui";`,
    sections: [
      {
        id: "join",
        title: "Join and get a ticket",
        description: "Try it with any made-up email: this demo sends nothing. The form turns into a ticket with a place in line.",
        code: `<Waitlist
  title="Book your studio in two taps"
  description="We're letting people in a few at a time. Leave your email and we'll save you a place."
  count={1284}
  people={<AvatarGroup>…</AvatarGroup>}
  rewards={[
    { friends: 1, label: "Skip 100 places" },
    { friends: 3, label: "First month free" },
    { friends: 10, label: "A founder's badge" },
  ]}
  onJoin={async (email) => {
    const res = await fetch("/api/waitlist", { method: "POST", body: JSON.stringify({ email }) });
    if (!res.ok) return "That didn't work. Please try again.";
    return res.json(); // { position: 1285, inviteUrl: "https://…" }
  }}
/>`,
        render: () => (
          <Waitlist
            title="Book your studio in two taps"
            description="We're letting people in a few at a time. Leave your email and we'll save you a place."
            count={1284}
            people={people}
            rewards={rewards}
            onJoin={async () => {
              await pause(900);
              return { position: 1285, inviteUrl: "https://example.com/?ref=k7m2" };
            }}
          />
        ),
      },
      {
        id: "returning",
        title: "Someone who already joined",
        description: "Pass `place` to show the ticket straight away, with the rewards they've unlocked.",
        code: `<Waitlist
  title="Book your studio in two taps"
  place={{ position: 312, inviteUrl: "https://example.com/?ref=k7m2", invited: 3 }}
  rewards={rewards}
  onJoin={join}
/>`,
        render: () => <Waitlist title="Book your studio in two taps" place={{ position: 312, inviteUrl: "https://example.com/?ref=k7m2", invited: 3 }} rewards={rewards} onJoin={() => {}} />,
      },
      {
        id: "simple",
        title: "Just the email",
        description: "Leave out the count, rewards and place, and it's a plain sign-up. A message you return is shown as the error.",
        code: `<Waitlist title="Tell me when it opens" onJoin={async (email) => (await isTaken(email)) ? "You're already on the list." : undefined} />`,
        render: () => (
          <Waitlist
            title="Tell me when it opens"
            onJoin={async (email) => {
              await pause(600);
              return email.startsWith("taken") ? "You're already on the list." : undefined;
            }}
          />
        ),
      },
    ],
    a11y: [
      "The email field has a real label, the right keyboard on phones, and autofill.",
      "A wrong email moves focus back to the field, and the message is read out.",
      "After joining, focus moves to “You're on the list”, so nobody is left on a button that's gone.",
      "An unlocked reward has a tick and the word “unlocked”, not only a colour.",
    ],
    props: [
      { name: "title / description", type: "ReactNode", description: "What people are waiting for." },
      { name: "onJoin", type: "(email) => Promise<place | string | void>", description: "Save the email. Return their place, or a message if it didn't work." },
      { name: "place", type: "{ position?, inviteUrl?, invited? }", description: "Shows the ticket straight away. Wins over what onJoin returned, so you can keep it up to date." },
      { name: "count / people", type: "number / ReactNode", description: "How many are waiting, and faces beside it. Use real numbers." },
      { name: "rewards", type: "{ friends, label }[]", description: "What inviting friends earns." },
      { name: "labels / locale", type: "Partial<WaitlistLabels> / string", description: "Every built-in word, for other languages." },
    ],
  },
  "upgrade-prompt": {
    importLine: `import { UpgradePrompt } from "@yaykit/ui";`,
    sections: [
      {
        id: "locked",
        title: "Over a locked feature",
        description: "Press the button to see what's behind it. Set `locked` to false and only the feature is left.",
        code: `<UpgradePrompt
  locked={plan === "free"}
  title="See where your bookings come from"
  description="Reports show which days fill up, who comes back and what to charge."
  features={["Bookings by day and by service", "Regulars and first-timers", "Download everything as a spreadsheet"]}
  action={<Button asChild><a href="/upgrade">Upgrade to Studio</a></Button>}
  note="$19 a month. Cancel any time."
>
  <Reports data={sampleData} />
</UpgradePrompt>`,
        render: () => <Unlock />,
      },
      {
        id: "alone",
        title: "On its own",
        description: "Without anything behind it, for a dialog or a settings page. `secondary` adds a quiet way out.",
        code: `<UpgradePrompt
  title="You've used all 3 projects"
  description="Free includes three. Studio has no limit."
  action={<Button>Upgrade to Studio</Button>}
  secondary={<Button variant="ghost">Not now</Button>}
/>`,
        render: () => <UpgradePrompt title="You've used all 3 projects" description="Free includes three. Studio has no limit." action={<Button>Upgrade to Studio</Button>} secondary={<Button variant="ghost">Not now</Button>} />,
      },
    ],
    a11y: ["The faded feature can't be focused, clicked or read out, so nobody lands on buttons that don't work.", "The prompt is a region named by its title.", "The faded feature is still in the page's code: give it sample data, never something people should pay to see."],
    props: [
      { name: "title / description / note", type: "ReactNode", description: "What it does, in one breath. `note` is the small print." },
      { name: "features", type: "string[]", description: "What the better plan adds." },
      { name: "action / secondary", type: "ReactNode", description: "Your buttons or links." },
      { name: "locked", type: "boolean", description: "False shows only `children`. Default true." },
      { name: "children", type: "ReactNode", description: "The locked feature, faded behind." },
    ],
  },
  "trial-banner": {
    importLine: `import { TrialBanner } from "@yaykit/ui";`,
    sections: [
      {
        id: "stages",
        title: "Early, nearly over, ended",
        description: "One banner, three moments. It changes by itself as time passes; only the early one can be hidden.",
        code: `<TrialBanner
  startedAt={trial.startedAt}
  endsAt={trial.endsAt}
  dismissible
  endedMessage="Your work is safe. Pick a plan to keep editing."
  action={<Button size="sm">Choose a plan</Button>}
/>`,
        render: () => <Trials />,
      },
    ],
    a11y: ["A named region. The days left are always written in words; the ticks are only a picture of the same thing.", "It isn't read out on every page, because people didn't ask for it.", "The end is a real date in the visitor's language and time zone."],
    props: [
      { name: "endsAt / startedAt", type: "Date | string | number", description: "`startedAt` draws one tick per day, up to 31." },
      { name: "soon", type: "number", description: "From how many days left it stands out. Default 3." },
      { name: "action / endedMessage", type: "ReactNode", description: "Your link to the plans, and what to say once it's over." },
      { name: "dismissible", type: "boolean", description: "Can be hidden while there's plenty of time." },
      { name: "labels / locale", type: "Partial<TrialBannerLabels> / string", description: "Every built-in word, for other languages." },
    ],
  },
  "referral-card": {
    importLine: `import { ReferralCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "friends",
        title: "What you both get",
        code: `<ReferralCard
  title="Give $10, get $10"
  description="When a friend books their first class, you both get credit."
  url="https://example.com/r/k7m2"
  youGet="$10 credit"
  theyGet="$10 off"
  friends={[
    { id: "1", name: "Mia Chen", status: "earned", amount: 10 },
    { id: "2", name: "Sam Lee", status: "joined" },
    { id: "3", name: "leo@example.com", status: "invited" },
  ]}
/>`,
        render: () => (
          <ReferralCard
            title="Give $10, get $10"
            description="When a friend books their first class, you both get credit."
            url="https://example.com/r/k7m2"
            youGet="$10 credit"
            theyGet="$10 off"
            friends={[{ id: "1", name: "Mia Chen", status: "earned", amount: 10 }, { id: "2", name: "Sam Lee", status: "joined" }, { id: "3", name: "leo@example.com", status: "invited" }]}
          />
        ),
      },
      {
        id: "empty",
        title: "Nobody yet",
        code: `<ReferralCard title="Bring a friend" url={url} youGet="1 month free" theyGet="1 month free" />`,
        render: () => <ReferralCard title="Bring a friend" url="https://example.com/r/k7m2" youGet="1 month free" theyGet="1 month free" />,
      },
    ],
    a11y: ["Each friend's progress is written in words, with a tick as well as colour.", "Copying the link is read out.", "On phones that have a share menu, a Share button opens it."],
    props: [
      { name: "youGet / theyGet", type: "string", description: "Short, like “$10” or “1 month free”." },
      { name: "url / shareText", type: "string", description: "The personal link, and the words sent with it." },
      { name: "friends", type: "{ id, name, status, amount? }[]", description: "Status is “invited”, “joined” or “earned”. Amounts are added up for you." },
      { name: "currency / locale / labels", type: "string / string / Partial<ReferralCardLabels>", description: "Money and words for other countries." },
    ],
  },
  "cancel-flow": {
    importLine: `import { CancelFlow } from "@yaykit/ui";`,
    sections: [
      {
        id: "dialog",
        title: "In a dialog",
        description: "Pick “It costs too much” to see an offer, or “Something is missing” to go straight to cancelling.",
        code: `<CancelFlow
  reasons={[
    { id: "price", label: "It costs too much", offer: { title: "Would half price help?", description: "…", accept: "Take half price" } },
    { id: "unused", label: "I'm not using it enough", offer: { title: "Take a break instead?", description: "…", accept: "Pause my plan" } },
    { id: "missing", label: "Something is missing" },
  ]}
  consequences="You can keep using Studio until 31 January. After that your account moves to Free, and nothing is deleted."
  onAccept={(reason) => api.applyOffer(reason)}
  onCancel={({ reason, note }) => api.cancel({ reason, note })}
  onKeep={close}
/>`,
        render: () => <Leaving />,
      },
    ],
    a11y: ["Leaving takes three clicks at most, and the button for it is as big as the one for staying.", "The reason can be skipped, and an offer is made only once.", "Each step moves focus to its heading, so it's read out.", "In some countries, making it hard to cancel is against the law. Check the rules where you sell."],
    props: [
      { name: "reasons", type: "{ id, label, offer? }[]", description: "An offer has a title, a description and the words on its button." },
      { name: "consequences", type: "ReactNode", description: "When it ends and what they keep, in plain words." },
      { name: "onCancel", type: "({ reason, note }) => Promise<string | void>", description: "Do the cancelling. Return a message if it didn't work." },
      { name: "onAccept", type: "(reason) => Promise<string | void>", description: "Apply the offer. Without it, no offers are shown." },
      { name: "onKeep / savedMessage", type: "() => void / ReactNode", description: "They changed their mind, or took the offer." },
      { name: "labels", type: "Partial<CancelFlowLabels>", description: "Every built-in word, for other languages." },
    ],
  },
  "savings-calculator": {
    importLine: `import { SavingsCalculator } from "@yaykit/ui";`,
    sections: [
      {
        id: "savings",
        title: "Move the sliders",
        description: "You supply the sum. If there's nothing to save, it says so.",
        code: `<SavingsCalculator
  title="What do missed bookings cost you?"
  inputs={[
    { id: "visits", label: "Bookings a week", min: 5, max: 200, step: 5, defaultValue: 60 },
    { id: "price", label: "Price of a visit", min: 10, max: 200, step: 5, defaultValue: 45, format: (n) => "$" + n },
    { id: "missed", label: "People who don't show up", min: 0, max: 30, defaultValue: 8, format: (n) => n + "%" },
  ]}
  calculate={({ visits, price, missed }) => {
    const lost = visits * 52 * price * (missed / 100);
    return { before: lost, after: lost * 0.5 + 19 * 12 };
  }}
  labels={{ before: "Lost today", after: "With reminders" }}
  note="We count half as many no-shows with reminders, plus $19 a month for Studio."
  action={<Button>Start free</Button>}
/>`,
        render: () => (
          <SavingsCalculator
            title="What do missed bookings cost you?"
            inputs={[
              { id: "visits", label: "Bookings a week", min: 5, max: 200, step: 5, defaultValue: 60 },
              { id: "price", label: "Price of a visit", min: 10, max: 200, step: 5, defaultValue: 45, format: (n) => `$${n}` },
              { id: "missed", label: "People who don't show up", min: 0, max: 30, defaultValue: 8, format: (n) => `${n}%` },
            ]}
            calculate={({ visits = 0, price = 0, missed = 0 }) => {
              const lost = visits * 52 * price * (missed / 100);
              return { before: lost, after: lost * 0.5 + 19 * 12 };
            }}
            labels={{ before: "Lost today", after: "With reminders" }}
            note="We count half as many no-shows with reminders, plus $19 a month for Studio."
            action={<Button>Start free</Button>}
          />
        ),
      },
    ],
    a11y: ["Every slider has a name and says its value the way it's written, like “8%”.", "The saving is read out once the slider rests, not at every step.", "The bars repeat numbers that are written beside them."],
    props: [
      { name: "inputs", type: "{ id, label, min, max, step?, defaultValue, format? }[]", description: "The sliders." },
      { name: "calculate", type: "(values) => { before, after }", description: "The two costs. The saving is the difference." },
      { name: "note", type: "ReactNode", description: "How you worked it out. Be honest: people trust a number they can check." },
      { name: "currency / locale / labels", type: "string / string / Partial<SavingsCalculatorLabels>", description: "Money and words. The default words say “each year”." },
    ],
  },
};
