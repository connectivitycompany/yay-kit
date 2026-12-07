/** The course, its lessons and quizzes. Swap for your LMS or CMS. */
import type { LeaderboardEntry, LessonModule, QuizQuestion } from "@yaykit/ui";

export const course = { title: "Sticker design for beginners", teacher: "Nare S.", students: 2140 };

export const VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm";

export const outline: LessonModule[] = [
  {
    id: "m1", title: "Getting started", lessons: [
      { id: "welcome", title: "Welcome to the course", minutes: 3, state: "open", kind: "video" },
      { id: "tools", title: "Tools you'll need", minutes: 6, state: "open", kind: "reading" },
      { id: "q1", title: "Quick check", minutes: 2, state: "open", kind: "quiz" },
    ],
  },
  {
    id: "m2", title: "Drawing your first sticker", lessons: [
      { id: "shapes", title: "Big simple shapes", minutes: 9, state: "open", kind: "video" },
      { id: "outline", title: "The white die-cut edge", minutes: 7, state: "open", kind: "video" },
      { id: "colour", title: "Picking 3 colours", minutes: 8, state: "open", kind: "reading" },
    ],
  },
  {
    id: "m3", title: "Printing", lessons: [
      { id: "files", title: "Exporting print files", minutes: 10, state: "open", kind: "video" },
      { id: "q3", title: "Final quiz", minutes: 4, state: "open", kind: "quiz" },
    ],
  },
];

export const notes: Record<string, string> = {
  welcome: "In this course you'll draw, cut and print your own sticker. Each lesson is short — do one a day.",
  tools: "A pencil, any drawing app (free ones are fine) and, later, a print shop or a home cutter.",
  shapes: "Start with one big shape. Stickers are small, so tiny details disappear.",
  outline: "Add a thick white edge around the drawing. It makes the sticker pop on any laptop.",
  colour: "Choose one main colour, one accent and one dark for lines. Three is plenty.",
  files: "Export at 300 dpi with 2 mm of bleed. Keep the cut line on its own layer.",
};

export const quizzes: Record<string, QuizQuestion[]> = {
  q1: [
    { id: "a", question: "What do you need to start?", options: ["An expensive tablet", "A pencil and any drawing app", "A printing press"], answer: 1, explain: "Free tools are fine to begin with." },
    { id: "b", question: "How long is each lesson?", options: ["Short — do one a day", "Two hours", "A whole weekend"], answer: 0 },
  ],
  q3: [
    { id: "a", question: "What resolution should print files be?", options: ["72 dpi", "150 dpi", "300 dpi"], answer: 2, explain: "300 dpi keeps edges crisp." },
    { id: "b", question: "Why add a white edge?", options: ["It's cheaper", "It makes the sticker pop", "Printers need it"], answer: 1 },
    { id: "c", question: "How many colours are plenty?", options: ["Three", "Twelve", "As many as possible"], answer: 0, explain: "Main, accent and a dark for lines." },
  ],
};

export const classmates: LeaderboardEntry[] = [
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry", score: 860, change: 1 },
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky", score: 790, change: -1 },
  { id: "karen", name: "Karen P.", initials: "KP", tone: "sunny", score: 640 },
  { id: "levon", name: "Levon A.", initials: "LA", tone: "mint", score: 420, change: 2 },
];
