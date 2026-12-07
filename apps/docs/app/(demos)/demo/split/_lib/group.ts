/** A group trip and its expenses. Swap for your API. */
import type { SplitExpense, SplitPerson } from "@yaykit/ui";

export const KEY = "fair-share-group";
export const currency = "EUR";
export const groupName = "Tbilisi weekend";

export const people: SplitPerson[] = [
  { id: "ani", name: "Ani", initials: "A", tone: "tomato" },
  { id: "sam", name: "Sam", initials: "S", tone: "sky" },
  { id: "mia", name: "Mia", initials: "M", tone: "berry" },
  { id: "levon", name: "Levon", initials: "L", tone: "mint" },
];

export interface Expense extends SplitExpense { emoji: string; when: string }

export const seed: Expense[] = [
  { id: "e1", emoji: "🏠", what: "Guesthouse, 3 nights", amount: 264, paidBy: "ani", when: "Fri" },
  { id: "e2", emoji: "🚕", what: "Taxi from the airport", amount: 18, paidBy: "sam", when: "Fri" },
  { id: "e3", emoji: "🍷", what: "Dinner at the wine bar", amount: 96, paidBy: "mia", when: "Fri" },
  { id: "e4", emoji: "🚆", what: "Train to Batumi", amount: 48, paidBy: "levon", split: ["levon", "ani", "sam"], when: "Sat" },
  { id: "e5", emoji: "🧖", what: "Sulphur baths", amount: 60, paidBy: "sam", split: ["sam", "mia"], when: "Sun" },
];
