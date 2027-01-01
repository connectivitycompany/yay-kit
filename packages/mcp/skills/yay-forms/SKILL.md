---
name: yay-forms
description: Build or repair forms, sign-ups and checkouts so people finish them, with fewer fields, autofill, clear errors and safe sending. Use when someone is making or fixing a form, login, sign-up, contact, booking, payment or settings screen.
---

# Yay Forms

The best field is the one you don't ask for.

## 1. Cut first

For every field, ask what breaks without it. Nothing? Remove it. Needed later? Ask later. Can be worked out, such as the city from a postcode or the card type from its number? Work it out.

Then put the easy questions first and the personal ones last. Use one column. Split it into steps only if it's long, and then show how many steps there are and keep what was filled in.

## 2. Build each field right

- A visible label above it. Use the placeholder only for an example, or leave it out.
- Mark the optional ones "(optional)", if most are required.
- The right `type`, `inputmode` and `autocomplete`, so the phone shows the right keyboard and the browser can fill it in:

| For | Use |
| --- | --- |
| Email | `type="email" autocomplete="email"` |
| Phone | `type="tel" autocomplete="tel"` |
| Full name | `autocomplete="name"`, one field, any characters |
| New password | `type="password" autocomplete="new-password"` |
| Sign in | `autocomplete="username"` and `"current-password"` |
| Code from a message | `inputmode="numeric" autocomplete="one-time-code"` |
| Card number | `inputmode="numeric" autocomplete="cc-number"` |

- Accept what people type: spaces in card numbers, a `+` in a phone number, capitals in an email. Tidy it up yourself.
- Let people paste everywhere, also passwords and codes. Let them see the password.
- Few choices: show them all. Many: a searchable list. Dates far back, like a birthday: three fields, not a calendar.

## 3. Errors that help

- Check a field when someone leaves it, not while they're typing. Once it shows an error, check again on every change, so the error goes away as soon as it's fixed.
- Put the message under the field. Say how to fix it: "Add the part after the @", not "Invalid input".
- On send, move the focus to the first field that needs fixing. For a long form, also list the problems at the top.
- Link the message with `aria-describedby`, and set `aria-invalid`.
- Never clear the form because something failed.

## 4. Sending

- The button says what happens: "Pay €48", "Create account".
- While it's sending, show it and ignore a second press. For payments and orders, also use an idempotency key on the server.
- Check everything again on the server. The checks in the browser are only there to help.
- If it fails, keep what was typed, say what happened, and let them try again.
- When it works, say so and say what comes next.
- Enter sends a short form. Warn before leaving only if something would be lost.

## 5. Checkout

- Show the full price early, with delivery and tax. No surprises on the last step.
- Let people buy without an account. Offer one afterwards.
- Never store or log card numbers or security codes. Use the payment provider's own fields.
- Nothing extra is ticked for them.

## Try it

Fill it in with only the keyboard, on a phone width, with autofill, and with everything wrong. Then send it with the network off. Say what you tried.

If the project uses `@yaykit/ui`, look for a ready field first: `npx -y @yaykit/mcp search card form`.
