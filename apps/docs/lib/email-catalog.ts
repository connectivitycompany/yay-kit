/** The email catalog. Each email is one file in emails/, next to the base.ts they share. */
export const emailCatalog = [
  { slug: "receipt", name: "Receipt", description: "What they paid and for what, with a torn edge.", aliases: ["order confirmation", "invoice email", "payment"] },
  { slug: "welcome", name: "Welcome", description: "A big hello and the first three things to do.", aliases: ["sign up email", "onboarding email"] },
  { slug: "password-reset", name: "Password reset", description: "One button, a time limit, and what to do if it wasn't you.", aliases: ["forgot password", "security email", "magic link"] },
  { slug: "invite", name: "Invite", description: "A ticket to join a team, with a note from whoever asked.", aliases: ["team invitation", "join team"] },
];
