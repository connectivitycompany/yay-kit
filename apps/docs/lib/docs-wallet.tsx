"use client";

import { useState } from "react";
import { BankCard, Button, CardForm, CardWallet, Drawer, DrawerContent, DrawerTitle, DrawerTrigger, ExpressCheckout, LiveCardForm, PaySheet, SegmentedControl, TapToPay, toast, type TapToPayStatus, type WalletCard } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const from = (names: string) => `import { ${names} } from "@yaykit/ui";`;
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const labels = { name: "labels", type: "{ … }", description: "Every word it shows, to change or translate." };
const provider = "It draws and checks, and never charges anyone. Hand the details to your payment provider, and keep card numbers out of your own server and logs.";

const Payments = ({ rows, balance }: { rows: [string, string][]; balance: string }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-baseline justify-between gap-3"><span className="text-sm text-fg-muted">To spend</span><strong className="font-display text-2xl font-extrabold tabular-nums">{balance}</strong></div>
    <ul className="m-0 flex list-none flex-col divide-y-2 divide-line p-0">{rows.map(([what, how]) => <li key={what} className="flex justify-between gap-3 py-2 text-sm"><span>{what}</span><span className="font-semibold tabular-nums">{how}</span></li>)}</ul>
  </div>
);
const cards: WalletCard[] = [
  { id: "daily", issuer: "Harbour Bank", brand: "visa", last4: "4242", name: "Nora Lindqvist", expiry: "04/29", look: "primary", details: <Payments balance="€842.10" rows={[["Corner bakery", "−€6.40"], ["Tram, 4 trips", "−€11.20"], ["Refund: rain boots", "+€49.00"]]} /> },
  { id: "travel", issuer: "Far & Away", brand: "mastercard", last4: "4444", name: "Nora Lindqvist", expiry: "11/28", look: "accent", details: <Payments balance="€2,300.00" rows={[["Night train to Vienna", "−€89.00"], ["Hotel Post", "−€214.00"]]} /> },
  { id: "work", issuer: "Studio North", brand: "amex", last4: "0005", name: "Nora Lindqvist", expiry: "01/30", details: <Payments balance="€5,000.00" rows={[["Paper and ink", "−€132.50"], ["Team lunch", "−€76.00"]]} /> },
];
const bare: WalletCard[] = cards.map((card) => ({ ...card, details: undefined }));

const Flip = () => {
  const [back, setBack] = useState(false);
  return <div className="flex w-full flex-col items-center gap-4"><BankCard issuer="Harbour Bank" number="4242 4242 4242 4242" name="Nora Lindqvist" expiry="04/29" code="123" flipped={back} /><Button size="sm" variant="paper" aria-pressed={back} onClick={() => setBack(!back)}>Turn it over</Button></div>;
};
const Pay = () => <PaySheet merchant="Corner Bakery" lines={[{ label: "Two loaves of rye", amount: "€9.80" }, { label: "Delivery", amount: "€2.20" }]} total="€12.00" cards={bare} paidNote="The receipt is in your email." onPay={async (id) => { await pause(1100); if (id === "travel") return "This card was declined. Pick another one."; }} />;
const Tap = () => {
  const [status, setStatus] = useState<TapToPayStatus>("ready");
  return (
    <div className="flex flex-col items-center gap-5">
      <TapToPay merchant="Corner Bakery" amount="€4.50" status={status} />
      <SegmentedControl aria-label="Status" value={status} onValueChange={(v) => setStatus(v as TapToPayStatus)} options={[{ value: "ready", label: "Ready" }, { value: "reading", label: "Reading" }, { value: "paid", label: "Paid" }, { value: "failed", label: "Failed" }]} />
    </div>
  );
};
const Lark = () => <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M3 14c5 1 8-1 10-6 1-3 5-4 7-1l2 1-2 1c0 7-5 11-11 11 2-1 3-2 3-3-4 0-7-1-9-3z" /></svg>;
const Pebble = () => <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 4c6 0 9 4 9 8s-4 8-10 8-8-4-8-7 3-9 9-9z" /></svg>;

export const walletDocs: Record<string, ComponentDoc> = {
  "bank-card": {
    importLine: from("BankCard"),
    sections: [
      { id: "both-sides", title: "Both sides", description: "Everything on it grows and shrinks with its width.", code: `<BankCard issuer="Harbour Bank" number={number} name="Nora Lindqvist" expiry="04/29" code={code} flipped={back} />`, render: () => <Flip /> },
      { id: "looks", title: "Five looks", description: "For a saved card you only know the last four digits, and that's all it needs.", code: `<BankCard look="primary" brand="visa" last4="4242" />
<BankCard look="accent" brand="mastercard" last4="4444" />
<BankCard look="mint" brand="discover" last4="1117" />
<BankCard look="paper" brand="amex" last4="0005" />`, render: () => <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">{([["primary", "visa", "4242"], ["accent", "mastercard", "4444"], ["mint", "discover", "1117"], ["paper", "amex", "0005"]] as const).map(([look, brand, last4]) => <BankCard key={look} look={look} brand={brand} last4={last4} name="Nora Lindqvist" expiry="04/29" issuer="Harbour Bank" className="max-w-none" />)}</div> },
    ],
    a11y: ["Read as one picture: the network, the last four digits, the name and the expiry date.", "The whole number and the security code are never read out.", "With reduced motion it changes sides without turning."],
    props: [{ name: "number", type: "string", description: "As far as it's been typed." }, { name: "last4", type: "string", description: "For a saved card." }, { name: "name / expiry / code", type: "string", description: "What's printed on it." }, { name: "brand", type: '"visa" | "mastercard" | "amex" | "discover" | "unknown"', description: "Worked out from the number if you leave it out." }, { name: "look", type: '"ink" | "primary" | "accent" | "mint" | "paper"', default: '"ink"', description: "The colour." }, { name: "art", type: "ReactNode", description: "Your own picture behind the text." }, { name: "issuer", type: "ReactNode", description: "The bank, top left." }, { name: "flipped", type: "boolean", default: "false", description: "Show the back." }, labels],
  },
  "live-card-form": {
    importLine: from("LiveCardForm"),
    sections: [{ id: "type", title: "Type and watch", description: "Try 4242 4242 4242 4242, or 3782 822463 10005 for a code on the front. Nothing is sent.", code: `<LiveCardForm
  card={{ look: "primary", issuer: "Harbour Bank" }}
  onSave={async (card) => {
    const result = await provider.createToken(card);
    if (result.error) return "Your bank said no. Try another card.";
  }}
/>`, render: () => <LiveCardForm card={{ look: "primary", issuer: "Harbour Bank" }} onSave={async (card) => { await pause(700); toast.success(`Card ending ${card.number.slice(-4)} checked. Nothing was sent.`); }} /> }],
    a11y: ["The card is an extra: every field has its own label, hint and error.", "The browser can fill in a saved card.", provider],
    props: [{ name: "onSave", type: "(card: CardDetails) => string | void | Promise", description: "Gets number, month, year, code and name once they all check out." }, { name: "card", type: "{ look, issuer, art, labels }", description: "How the card looks." }, labels],
  },
  "card-wallet": {
    importLine: from("CardWallet"),
    sections: [{ id: "take-one", title: "Take one out", description: "Press a card for its details. Press it again to put it back.", code: `<CardWallet
  cards={[
    { id: "daily", issuer: "Harbour Bank", brand: "visa", last4: "4242", look: "primary", details: <LastPayments /> },
    { id: "travel", issuer: "Far & Away", brand: "mastercard", last4: "4444", look: "accent", details: <LastPayments /> },
  ]}
/>`, render: () => <CardWallet cards={cards} hint="Press a card to see what's on it." /> }],
    a11y: ["Every card is a button that says whether it's out.", "Tab goes through the cards, then the details of the one that's out."],
    props: [{ name: "cards", type: "WalletCard[]", description: "Everything BankCard takes, with an id and details." }, { name: "value / defaultValue", type: "string | null", default: "null", description: "The card that's out." }, { name: "onValueChange", type: "(id: string | null) => void", description: "A card came out or went back." }, { name: "hint", type: "ReactNode", description: "Under the wallet while no card is out." }, { name: "label", type: "string", default: '"Your cards"', description: "For screen readers." }],
  },
  "pay-sheet": {
    importLine: from("PaySheet"),
    sections: [
      { id: "last-step", title: "The last step", description: "Change to the Far & Away card to see it declined.", code: `<PaySheet
  merchant="Corner Bakery"
  lines={[{ label: "Two loaves of rye", amount: "€9.80" }, { label: "Delivery", amount: "€2.20" }]}
  total="€12.00"
  cards={cards}
  onPay={async (cardId) => {
    const { error } = await charge(cardId);
    if (error) return "This card was declined. Pick another one.";
  }}
/>`, render: () => <Pay /> },
      { id: "drawer", title: "From the bottom of a phone", code: `<Drawer>
  <DrawerTrigger asChild><Button>Pay €12.00</Button></DrawerTrigger>
  <DrawerContent side="bottom"><DrawerTitle className="sr-only">Pay</DrawerTitle><PaySheet … /></DrawerContent>
</Drawer>`, render: () => <Drawer><DrawerTrigger asChild><Button>Check out</Button></DrawerTrigger><DrawerContent side="bottom"><DrawerTitle className="sr-only">Pay</DrawerTitle><div className="flex justify-center p-2"><Pay /></div></DrawerContent></Drawer> },
    ],
    a11y: ["The cards are radio buttons.", "Paid and declined are both announced.", "Pressing Pay twice only pays once.", provider],
    props: [{ name: "merchant / total", type: "ReactNode / string", description: "Who gets how much." }, { name: "lines", type: "{ label, amount }[]", description: "What it's for." }, { name: "cards", type: "WalletCard[]", description: "The ones to choose from." }, { name: "defaultCard", type: "string", description: "The first one if you leave it out." }, { name: "onPay", type: "(cardId) => string | void | Promise", description: "Return a message if it was declined." }, { name: "paidNote", type: "ReactNode", description: "Under the tick." }, labels],
  },
  "express-checkout": {
    importLine: from("ExpressCheckout"),
    sections: [{ id: "quick", title: "Quick ways first", description: "Lark and Pebble are made up. Apple and Google ask you to use their own buttons, so pass those in as button.", code: `<ExpressCheckout
  methods={[
    { id: "official", label: "A real wallet", button: <TheirOfficialButton /> },
    { id: "lark", label: "Lark", mark: <LarkLogo /> },
    { id: "pebble", label: "Pebble", mark: <PebbleLogo />, look: "paper" },
  ]}
  onPay={openWallet}
>
  <CardForm onSave={save} />
</ExpressCheckout>`, render: () => <ExpressCheckout methods={[{ id: "lark", label: "Lark", mark: <Lark /> }, { id: "pebble", label: "Pebble", mark: <Pebble />, look: "paper" }]} onPay={async (id) => { await pause(900); if (id === "pebble") return "Pebble didn't open. Try again, or pay by card."; toast.success("Lark would open now."); }}><CardForm onSave={async () => { await pause(600); toast.success("Checked. Nothing was sent."); }} /></ExpressCheckout> }],
    a11y: ["The button that's opening says so, and the others wait.", "If a wallet doesn't open, the reason is read out."],
    props: [{ name: "methods", type: "{ id, label, mark?, look?, button? }[]", description: "button replaces ours with a wallet's official one." }, { name: "onPay", type: "(id) => string | void | Promise", description: "Return a message if it didn't work." }, { name: "or", type: "ReactNode", default: '"or pay by card"', description: "Between the buttons and what's under them." }, { name: "children", type: "ReactNode", description: "Usually a CardForm." }, { name: "opening / failed / label", type: "string", description: "The other words." }],
  },
  "tap-to-pay": {
    importLine: from("TapToPay"),
    sections: [{ id: "counter", title: "At the counter", description: "Your card reader's app says what's going on, this shows it.", code: `<TapToPay merchant="Corner Bakery" amount="€4.50" status={status} />`, render: () => <Tap /> }],
    a11y: ["Every change is announced.", "Success and failure have a sign and words, not only a colour.", "The rings stand still with reduced motion."],
    props: [{ name: "amount", type: "string", description: "Ready to read." }, { name: "status", type: '"ready" | "reading" | "paid" | "failed"', default: '"ready"', description: "Where it is." }, { name: "merchant", type: "ReactNode", description: "Who's asking." }, labels],
  },
};
