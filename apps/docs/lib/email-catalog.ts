/** The email catalog. Each email is one file in emails/, next to the base.ts they share. */
export const emailGroups = [
  { id: "account", title: "Accounts and plans" },
  { id: "money", title: "Money" },
  { id: "orders", title: "Orders and dates" },
  { id: "news", title: "Staying in touch" },
] as const;

export const emailCatalog: { slug: string; name: string; group: (typeof emailGroups)[number]["id"]; description: string; aliases: string[] }[] = [
  { slug: "welcome", name: "Welcome", group: "account", description: "A big hello and the first three things to do.", aliases: ["sign up email", "onboarding email"] },
  { slug: "confirm-email", name: "Confirm email", group: "account", description: "Shows the address in full, so a typo is easy to spot.", aliases: ["verify email", "verification", "double opt in"] },
  { slug: "sign-in-code", name: "Sign-in code", group: "account", description: "Six big digits, how long they work, and who asked.", aliases: ["otp", "verification code", "two factor", "2fa", "magic code", "login code"] },
  { slug: "password-reset", name: "Password reset", group: "account", description: "One button, a time limit, and what to do if it wasn't you.", aliases: ["forgot password", "security email", "magic link"] },
  { slug: "new-sign-in", name: "New sign-in", group: "account", description: "Where, when and on what, with a way to lock the account.", aliases: ["security alert", "new device", "login alert"] },
  { slug: "invite", name: "Invite", group: "account", description: "A ticket to join a team, with a note from whoever asked.", aliases: ["team invitation", "join team"] },
  { slug: "trial-ending", name: "Trial ending", group: "account", description: "Days left, what they made, and what happens if they do nothing.", aliases: ["trial expiring", "upgrade", "saas"] },
  { slug: "plan-cancelled", name: "Plan cancelled", group: "account", description: "What they keep, what stops, and a way back.", aliases: ["cancellation", "churn", "subscription ended"] },
  { slug: "receipt", name: "Receipt", group: "money", description: "What they paid and for what, with a torn edge.", aliases: ["order confirmation", "invoice email", "payment"] },
  { slug: "invoice", name: "Invoice", group: "money", description: "Lines, tax, total and bank details, ready to forward or print.", aliases: ["bill", "vat", "b2b billing", "accounting"] },
  { slug: "payment-failed", name: "Payment failed", group: "money", description: "Why it failed, when we try again, and one button to fix it.", aliases: ["dunning", "declined card", "past due", "expired card"] },
  { slug: "refund", name: "Refund", group: "money", description: "How much, to which card, and the day it should arrive.", aliases: ["money back", "return", "credit"] },
  { slug: "on-its-way", name: "On its way", group: "orders", description: "The day the parcel arrives, how far it got, and what's in the box.", aliases: ["shipping", "delivery", "order shipped", "tracking", "dispatch"] },
  { slug: "booking", name: "Booking", group: "orders", description: "A tear-off calendar page with the time, the place and a way to change it.", aliases: ["appointment", "reservation", "confirmation", "calendar"] },
  { slug: "left-in-cart", name: "Left in cart", group: "orders", description: "The things they picked, one honest note, and a way back.", aliases: ["abandoned cart", "cart reminder", "ecommerce"] },
  { slug: "event", name: "Event", group: "orders", description: "A printed programme with the running order and a reply button.", aliases: ["webinar", "rsvp", "conference", "meetup"] },
  { slug: "newsletter", name: "Newsletter", group: "news", description: "One big story, a few short ones, and an easy way to stop.", aliases: ["monthly letter", "campaign", "digest", "marketing email"] },
  { slug: "product-update", name: "Product update", group: "news", description: "One headline change, then a short list of what's new or fixed.", aliases: ["release notes", "changelog email", "feature announcement"] },
  { slug: "weekly-report", name: "Weekly report", group: "news", description: "A chart that shows even where pictures are blocked, and three figures.", aliases: ["analytics", "summary", "digest", "metrics", "stats"] },
  { slug: "how-did-it-go", name: "How did it go?", group: "news", description: "One question, answered with one tap on a number.", aliases: ["feedback", "review request", "survey", "rating", "nps"] },
];
