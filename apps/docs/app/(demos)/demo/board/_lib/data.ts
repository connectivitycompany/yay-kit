/** Sample tickets — swap for your tracker's API. */
import type { AvatarTone, KanbanColumn } from "@yaykit/ui";

export const members: Record<string, { name: string; tone: AvatarTone }> = {
  ani: { name: "Ani Martirosyan", tone: "tomato" },
  mia: { name: "Mia Chen", tone: "berry" },
  tom: { name: "Tom Weber", tone: "sky" },
  nare: { name: "Nare Sargsyan", tone: "sunny" },
};

export type Priority = "low" | "medium" | "high";
export type Comment = { who: keyof typeof members; text: string; when: string };
export type Ticket = {
  id: string;
  title: string;
  key: string;
  assignee: keyof typeof members;
  priority: Priority;
  tags: string[];
  description: string;
  comments: Comment[];
  activity: { text: string; when: string }[];
};

const tk = (key: string, title: string, assignee: Ticket["assignee"], priority: Priority, tags: string[], description = "", comments: Comment[] = []): Ticket => ({
  id: key,
  key,
  title,
  assignee,
  priority,
  tags,
  description: description || `Write the details for **${title.toLowerCase()}** here.`,
  comments,
  activity: [{ text: `Created by ${members[assignee]!.name}`, when: "3 days ago" }],
});

export const initialColumns: KanbanColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    cards: [tk("STK-31", "Holo foil for the cat pack", "nare", "low", ["design"]), tk("STK-34", "Gift wrap option at checkout", "tom", "medium", ["shop"])],
  },
  {
    id: "todo",
    title: "To do",
    cards: [
      tk("STK-28", "Fix blurry previews on retina", "mia", "high", ["bug", "web"], "Product images look soft on 2× screens.\n\n- Export at 2×\n- Use `srcset`\n- [ ] Check Safari"),
      tk("STK-29", "Winter sticker drop", "ani", "medium", ["design", "launch"]),
    ],
  },
  {
    id: "doing",
    title: "In progress",
    cards: [
      tk("STK-24", "New checkout address form", "tom", "high", ["shop", "web"], "Use the kit's **Form layout** and autocomplete.\n\n> Keep it to one page on phones.", [
        { who: "mia", text: "Can we keep the postcode before the city? Most people know it by heart.", when: "2h ago" },
        { who: "tom", text: "Yes — swapped. Also added autocomplete attributes.", when: "40m ago" },
      ]),
    ],
  },
  { id: "review", title: "Review", cards: [tk("STK-22", "Matte vs gloss photo set", "nare", "low", ["design"])] },
  { id: "done", title: "Done", cards: [tk("STK-19", "Dark mode for the shop", "mia", "medium", ["web"]), tk("STK-17", "Faster label printing", "ani", "high", ["studio"])] },
];

export const priorityTone = { low: "paper", medium: "sunny", high: "tomato" } as const;
