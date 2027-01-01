import type { ReactNode } from "react";
import type { SkillSlug } from "@/lib/skills";

/* The same small screen before and after a skill. A number in the picture is the note with that number below it,
   so note 1 on one side is always answered by note 1 on the other. Nothing in the pictures can be pressed. */

type Side = { picture: ReactNode; notes: readonly string[] };

/** A numbered spot: red before, green after. */
export const Pin = ({ n, className = "" }: { n: number; className?: string }) => (
  <span className={`grid size-5 shrink-0 place-items-center rounded-full bg-danger font-sans text-[11px] leading-none font-bold text-surface group-data-[side=after]/side:bg-success ${className}`}>{n}</span>
);
/** Puts a pin on the corner of what it's about. */
const Spot = ({ n, children, className = "" }: { n: number; children: ReactNode; className?: string }) => (
  <span className={`relative block ${className}`}>{children}<Pin n={n} className="absolute -end-2 -top-2.5" /></span>
);
const Stack = ({ children, className = "" }: { children: ReactNode; className?: string }) => <span className={`flex w-full min-w-0 flex-col gap-4 ${className}`}>{children}</span>;
const Btn = ({ children, quiet = false, className = "" }: { children: ReactNode; quiet?: boolean; className?: string }) => (
  <span className={`inline-flex items-center justify-center rounded-[10px] px-3 py-1.5 text-xs font-bold whitespace-nowrap ${quiet ? "bg-sunken text-fg" : "bg-primary text-on-primary"} ${className}`}>{children}</span>
);
const Field = ({ label, value, error }: { label: string; value?: string; error?: boolean }) => (
  <span className="flex flex-col gap-1">
    <span className="text-[11px] font-semibold">{label}</span>
    <span className={`flex h-7 items-center rounded-[8px] border-2 px-2 text-xs ${error ? "border-danger" : "border-line"}`}>{value}</span>
  </span>
);
/** One line on a small screen: a name, and something at its end. */
const Item = ({ name, end, wrong = false }: { name: ReactNode; end?: ReactNode; wrong?: boolean }) => (
  <span className={`flex items-center justify-between gap-2 rounded-[8px] border-2 px-2.5 py-1.5 text-xs ${wrong ? "border-danger bg-danger/10" : "border-line"}`}><span>{name}</span><span className="font-bold tabular-nums">{end}</span></span>
);
/** Code, line by line. A line that starts with `-` or `+` is the one to look at, as in a diff. */
const Code = ({ children }: { children: string }) => (
  <span dir="ltr" className="flex w-full flex-col overflow-hidden rounded-[10px] bg-sunken py-2 text-start font-mono text-[11px] leading-[1.7] sm:text-xs sm:leading-[1.7]">
    {children.split("\n").map((line, i) => {
      const sign = line[0];
      const tone = sign === "-" ? "bg-danger/12" : sign === "+" ? "bg-success/15" : "";
      return (
        <span key={i} className={`grid grid-cols-[1rem_minmax(0,1fr)] px-2 ${tone}`}>
          <span className={sign === "-" ? "text-danger" : "text-success"}>{sign === "-" ? "−" : sign === "+" ? "+" : ""}</span>
          <span className="whitespace-pre-wrap wrap-break-word">{line.slice(1) || " "}</span>
        </span>
      );
    })}
  </span>
);
const Result = ({ good, children }: { good: boolean; children: ReactNode }) => (
  <span className={`flex items-center gap-2 rounded-[8px] border-2 px-2.5 py-1.5 text-xs font-semibold ${good ? "border-success" : "border-danger"}`}>
    <svg viewBox="0 0 16 16" className={`size-4 shrink-0 ${good ? "text-success" : "text-danger"}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={good ? "m3 8.500 3.500 3.500L13 4.500" : "m4 4 8 8M12 4l-8 8"} /></svg>
    {children}
  </span>
);
const Filter = () => <span className="flex gap-1.5">{["All", "Mugs", "Bowls"].map((name) => <span key={name} className={`rounded-[8px] px-2.5 py-1 text-xs font-bold ${name === "Mugs" ? "bg-fg text-canvas" : "bg-sunken"}`}>{name}</span>)}</span>;
const Part = ({ name, browser }: { name: string; browser: boolean }) => <span className={`flex items-center justify-between gap-2 rounded-[8px] border-2 px-2.5 py-1.5 text-xs ${browser ? "border-accent bg-accent/25" : "border-line"}`}><span>{name}</span><span className={browser ? "font-bold" : "text-fg-muted"}>{browser ? "browser" : "server"}</span></span>;
const Meter = ({ name, value, width, good }: { name: string; value: string; width: string; good: boolean }) => (
  <span className="flex flex-col gap-1.5 text-xs"><span className="flex justify-between gap-2 pe-4"><span>{name}</span><span className="font-bold whitespace-nowrap tabular-nums">{value}</span></span><span className="h-2.5 overflow-hidden rounded-full bg-sunken"><span className={`block h-full rounded-full ${good ? "bg-success" : "bg-danger"}`} style={{ width }} /></span></span>
);
/** What a phone shows, moment by moment: nothing, the top, or the whole page. */
const Film = ({ frames }: { frames: readonly (0 | 1 | 2)[] }) => (
  <span className="grid grid-cols-4 gap-2">
    {frames.map((shown, i) => (
      <span key={i} className="flex flex-col items-center gap-1">
        <span className="flex h-20 w-full flex-col gap-1 rounded-[8px] border-2 border-line p-1.5">
          {shown ? <><span className="h-2 w-3/4 rounded-full bg-fg" /><span className="h-1.5 rounded-full bg-line" /></> : null}
          {shown === 2 ? <><span className="flex-1 rounded-[4px] bg-accent/50" /><span className="h-2.5 rounded-[4px] bg-primary" /></> : null}
        </span>
        <span className="text-[11px] tabular-nums text-fg-muted">{["1 s", "2 s", "4 s", "6 s"][i]}</span>
      </span>
    ))}
  </span>
);
const Invoice = ({ children }: { children: ReactNode }) => <span className="flex flex-col overflow-hidden rounded-[10px] border-2 border-line text-xs"><span className="flex justify-between gap-2 border-b-2 border-line bg-sunken px-2.5 py-1.5"><span className="font-mono">/invoices/205</span><span className="text-fg-muted">Signed in: Sam</span></span><span className="flex min-h-14 flex-col justify-center gap-1 px-2.5 py-2">{children}</span></span>;

export const skillExamples: Record<SkillSlug, { alt: string; before: Side; after: Side }> = {
  "yay-design": {
    alt: "A bakery’s home page.",
    before: {
      picture: (
        <Stack className="items-center text-center">
          <Spot n={1} className="px-3"><span className="block font-sans text-lg leading-tight font-bold">Welcome to our bakery</span><span className="mt-1 block text-xs leading-snug text-fg-muted">Quality products for all your needs</span></Spot>
          <Spot n={2}><span className="flex flex-wrap justify-center gap-2"><Btn>Get started</Btn><Btn quiet>Learn more</Btn></span></Spot>
          <Spot n={3} className="w-full"><span className="grid grid-cols-3 gap-2">{["Fast", "Fresh", "Friendly"].map((word) => <span key={word} className="flex flex-col items-center gap-1.5 rounded-[10px] border-2 border-line p-2.5"><span className="size-5 rounded-full bg-line" /><span className="text-[11px] font-semibold">{word}</span></span>)}</span></Spot>
        </Stack>
      ),
      notes: ["Could be any bakery.", "Two buttons, and neither says what happens.", "Three boxes with empty words."],
    },
    after: {
      picture: (
        <Stack>
          <Spot n={1}><span className="block pe-3 font-display text-[1.7rem] leading-none text-balance font-extrabold tracking-[-0.04em]">Out of the oven at 7. Gone by noon.</span></Spot>
          <Spot n={2} className="w-fit"><Btn>Keep me a loaf</Btn></Spot>
          <Spot n={3}><span className="flex flex-col text-xs">{[["Rye, dark", "€4.20"], ["Walnut loaf", "€5.10"], ["Butter bun", "€1.80"]].map(([name, price]) => <span key={name} className="flex justify-between gap-2 border-t-2 border-line py-1.5 pe-3"><span>{name}</span><span className="font-bold tabular-nums">{price}</span></span>)}</span></Spot>
        </Stack>
      ),
      notes: ["Says what’s special about this one.", "One button that says what you get.", "Today’s bread and prices."],
    },
  },
  "yay-ui-ux": {
    alt: "A bookings screen on the first day.",
    before: {
      picture: <Stack><span className="text-sm font-bold">Bookings</span><Spot n={1}><span className="grid h-24 place-items-center rounded-[10px] border-2 border-line text-xs text-fg-muted">No data</span></Spot><Spot n={2} className="ms-auto w-fit"><span className="flex gap-2"><Btn quiet>Cancel</Btn><Btn quiet>Submit</Btn></span></Spot></Stack>,
      notes: ["Is it empty, or broken?", "Nothing to cancel, nothing to submit."],
    },
    after: {
      picture: <Stack><span className="text-sm font-bold">Bookings</span><Spot n={1}><span className="flex h-24 flex-col items-center justify-center gap-1 rounded-[10px] border-2 border-dashed border-line px-3 text-center"><span className="font-display text-base font-extrabold">No bookings yet</span><span className="text-xs text-fg-muted">They show up here once someone picks a time.</span></span></Spot><Spot n={2} className="mx-auto w-fit"><Btn>Share my booking page</Btn></Spot></Stack>,
      notes: ["Says why it’s empty and what will be here.", "One button that gets you your first booking."],
    },
  },
  "yay-a11y": {
    alt: "A row in a list of invoices.",
    before: {
      picture: <Spot n={3} className="w-full"><span className="flex w-full flex-wrap items-center justify-between gap-3 rounded-[10px] border-2 border-line p-3 text-sm"><Spot n={1}><span className="flex flex-col pe-3 whitespace-nowrap text-fg-muted/50"><span className="font-bold">Invoice 204</span><span className="text-xs">Due 3 June</span></span></Spot><Spot n={2}><span className="flex gap-1">{["M4 11.500 11 4.500l2 2-7 7H4z", "M3.500 5h10M6.500 5V3.500h4V5M5 5l.5 8.500h6L12 5"].map((d) => <span key={d} className="grid size-7 place-items-center text-fg-muted/50"><svg viewBox="0 0 17 17" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={d} /></svg></span>)}</span></Spot></span></Spot>,
      notes: ["Pale text that many people can’t read.", "Tiny icons. A screen reader only says “button”.", "With the keyboard, you can’t see where you are."],
    },
    after: {
      picture: <span className="flex w-full flex-wrap items-center justify-between gap-3 rounded-[10px] border-2 border-line p-3 text-sm"><Spot n={1}><span className="flex flex-col pe-3 whitespace-nowrap"><span className="font-bold">Invoice 204</span><span className="text-xs">Due 3 June</span></span></Spot><span className="flex gap-3"><Spot n={2}><Btn quiet className="px-2 sm:px-3">Edit</Btn></Spot><Spot n={3}><Btn quiet className="px-2 outline-3 sm:px-3 outline-offset-2 outline-focus outline-dashed">Delete</Btn></Spot></span></span>,
      notes: ["Dark text that’s easy to read.", "Real buttons. It says “Delete invoice 204”.", "A clear ring shows where you are."],
    },
  },
  "yay-forms": {
    alt: "A sign-up form with half an email address filled in.",
    before: {
      picture: <Stack className="gap-3"><Spot n={1}><span className="grid grid-cols-2 gap-2"><Field label="First name" /><Field label="Last name" /><Field label="Phone" /><Field label="Company" /></span></Spot><span className="grid grid-cols-2 gap-2"><Field label="Email" value="nora@" error /><Field label="Repeat email" /></span><Spot n={2} className="w-fit pe-4"><span className="text-xs font-semibold text-danger">Invalid input</span></Spot><Spot n={3} className="w-fit"><Btn>Submit</Btn></Spot></Stack>,
      notes: ["Asks for a phone and a company it never uses.", "Something is wrong. But what?", "“Submit” doesn’t say what happens."],
    },
    after: {
      picture: <Stack className="gap-3"><Spot n={1}><Field label="Email" value="nora@" error /></Spot><Spot n={2} className="w-fit pe-4"><span className="block text-xs leading-snug font-semibold text-danger">Add the part after the @, like gmail.com</span></Spot><Field label="Password" value="••••••••••••" /><Spot n={3}><Btn className="w-full">Create account</Btn></Spot></Stack>,
      notes: ["Two fields: only what’s needed.", "Says exactly what to add.", "The button says what you get."],
    },
  },
  "yay-react": {
    alt: "A shop list with a filter. Mugs is picked.",
    before: {
      picture: <Stack><Filter /><Spot n={1}><span className="flex flex-col gap-1.5"><Item name="Clay mug" end="€18" /><Item name="Soup bowl" end="€24" wrong /><Item name="Tall mug" end="€21" /><Item name="Salad bowl" end="€31" wrong /></span></Spot><Spot n={2}><Code>{` useEffect(() => {
   setList(only(type));
-}, [items]);`}</Code></Spot></Stack>,
      notes: ["You picked Mugs, but the bowls are still there.", "The list is a copy. Nobody told it the filter changed."],
    },
    after: {
      picture: <Stack><Filter /><Spot n={1}><span className="flex flex-col gap-1.5"><Item name="Clay mug" end="€18" /><Item name="Tall mug" end="€21" /></span></Spot><Spot n={2}><Code>{`+const list = only(type);`}</Code></Spot></Stack>,
      notes: ["Only mugs, right away.", "No copy. The list is worked out from the filter."],
    },
  },
  "yay-next": {
    alt: "A product page, split into what runs on the server and what runs in the browser.",
    before: {
      picture: <Stack><Spot n={1}><span className="flex flex-col gap-1.5">{["Title and price", "Description", "Reviews", "Buy button"].map((name) => <Part key={name} name={name} browser />)}</span></Spot><Spot n={2}><Meter name="Scripts to download" value="240 KB" width="92%" good={false} /></Spot></Stack>,
      notes: ["The whole page runs in the browser, even the text.", "People wait for scripts they don’t need."],
    },
    after: {
      picture: <Stack><Spot n={1}><span className="flex flex-col gap-1.5">{["Title and price", "Description", "Reviews", "Buy button"].map((name) => <Part key={name} name={name} browser={name === "Buy button"} />)}</span></Spot><Spot n={2}><Meter name="Scripts to download" value="18 KB" width="8%" good /></Spot></Stack>,
      notes: ["Only the button runs in the browser.", "The text is there at once, with far less to load."],
    },
  },
  "yay-types": {
    alt: "A payment in code that is paid and declined at the same time.",
    before: {
      picture: <Stack><Spot n={1}><Code>{` type Payment = {
-  paid: boolean;
-  error?: string;
 };`}</Code></Spot><Code>{` const payment: Payment = {
   paid: true,
   error: "Card declined",
 };`}</Code><Spot n={2}><Result good>No problems found</Result></Spot></Stack>,
      notes: ["Any mix of these is allowed.", "Paid and declined at once, and nobody notices."],
    },
    after: {
      picture: <Stack><Spot n={1}><Code>{` type Payment =
+| { paid: true }
+| { paid: false; error: string };`}</Code></Spot><Code>{` const payment: Payment = {
   paid: true,
   error: "Card declined",
 };`}</Code><Spot n={2}><Result good={false}>A paid payment has no “error”</Result></Spot></Stack>,
      notes: ["Paid or failed. Nothing in between.", "The same line, but now your editor stops it."],
    },
  },
  "yay-clean": {
    alt: "A function that decides who may edit.",
    before: {
      picture: <Stack><Spot n={1}><Code>{` function canEdit(user) {
-  if (user) {
-    if (user.role === "admin") {
-      return true;
-    } else {
-      return false;
-    }
-  }
-  return false;
 }`}</Code></Spot><Spot n={2}><Result good>12 tests pass</Result></Spot></Stack>,
      notes: ["Ten lines to ask “is this an admin?”", "The tests run first, to know how it should behave."],
    },
    after: {
      picture: <Stack><Spot n={1}><Code>{` function canEdit(user) {
+  return user?.role === "admin";
 }`}</Code></Spot><Spot n={2}><Result good>The same 12 tests pass</Result></Spot></Stack>,
      notes: ["Three lines, same answer.", "Nothing changed for your users."],
    },
  },
  "yay-review": {
    alt: "A pay button that someone clicks twice, quickly.",
    before: {
      picture: <Stack><Btn className="w-full">Pay €48</Btn><Spot n={1}><span className="flex flex-col gap-1.5"><Item name="Payment, 10:02:11" end="€48" /><Item name="Payment, 10:02:12" end="€48" wrong /></span></Spot><Spot n={2}><Code>{`-<button onClick={pay}>`}</Code></Spot></Stack>,
      notes: ["Two quick clicks, and you pay twice.", "The button still works while the first payment runs."],
    },
    after: {
      picture: <Stack><Btn className="w-full opacity-50">Paying…</Btn><Spot n={1}><span className="flex flex-col gap-1.5"><Item name="Payment, 10:02:11" end="€48" /></span></Spot><Spot n={2}><Code>{` <button onClick={pay}
+  disabled={paying}>`}</Code></Spot></Stack>,
      notes: ["You pay once.", "The review found it and gave this fix."],
    },
  },
  "yay-test": {
    alt: "A shop with a bug: the cart is empty after signing in. And the test that should catch it.",
    before: {
      picture: <Stack><Item name="Cart after signing in" end="Empty" wrong /><Spot n={1}><Code>{`-expect(cart.className)
-  .toBe("cart-box");`}</Code></Spot><Spot n={2}><Result good>1 test passed</Result></Spot></Stack>,
      notes: ["Checks a name in the code, not the cart.", "Passes, while the cart is broken."],
    },
    after: {
      picture: <Stack><Item name="Cart after signing in" end="Empty" wrong /><Spot n={1}><Code>{`+await expect(cart)
+  .toContainText("Clay mug");`}</Code></Spot><Spot n={2}><Result good={false}>1 test failed: no “Clay mug” in the cart</Result></Spot></Stack>,
      notes: ["Checks what people see: is the mug still there?", "Fails, so you find the bug before your customers."],
    },
  },
  "yay-security": {
    alt: "Sam changes the number in the address to open someone else’s invoice.",
    before: {
      picture: <Stack><Spot n={1}><Invoice><span className="font-bold">Invoice for Nora Peeters</span><span>€1,240, 12 Canal Street</span></Invoice></Spot><Spot n={2}><Code>{` db.invoice.findFirst({
-  where: { id },
 });`}</Code></Spot></Stack>,
      notes: ["Sam sees Nora’s name, address and amount.", "The code only looks at the number."],
    },
    after: {
      picture: <Stack><Spot n={1}><Invoice><span className="font-bold">Not found</span><span className="text-fg-muted">This invoice doesn’t exist.</span></Invoice></Spot><Spot n={2}><Code>{` db.invoice.findFirst({
+  where: { id, ownerId: user.id },
 });`}</Code></Spot></Stack>,
      notes: ["Sam sees nothing.", "The code also checks whose invoice it is."],
    },
  },
  "yay-speed": {
    alt: "What a phone shows one, two, four and six seconds after opening a product page.",
    before: {
      picture: <Stack><Spot n={1}><Film frames={[0, 0, 1, 2]} /></Spot><Spot n={2}><Meter name="Scripts, with a map on every page" value="1.4 MB" width="94%" good={false} /></Spot></Stack>,
      notes: ["Blank at first. Ready after 6 seconds.", "Every page loads a map that only Contact needs."],
    },
    after: {
      picture: <Stack><Spot n={1}><Film frames={[1, 2, 2, 2]} /></Spot><Spot n={2}><Meter name="Scripts, map only on Contact" value="310 KB" width="21%" good /></Spot></Stack>,
      notes: ["Something to read after 1 second. Ready after 2.", "The biggest cause is gone, and it’s measured again."],
    },
  },
};
