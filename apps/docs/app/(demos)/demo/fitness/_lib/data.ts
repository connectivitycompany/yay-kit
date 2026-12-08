/** Sample health data, built around "today". Swap for HealthKit, Google Fit or your API. */
import type { SleepSegment } from "@yaykit/ui";

export const goals = { move: 500, exercise: 30, stand: 12 };
export const today = { move: 380, exercise: 24, stand: 9, steps: 7420 };

export const weekSteps = (() => {
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const vals = [8200, 6100, 10400, 7300, 9900, 12100, 7420];
  return names.map((day, i) => ({ day, steps: vals[i]! }));
})();

/** Last night, starting 23:10 yesterday. */
export const lastNight = (): SleepSegment[] => {
  const t = new Date();
  const start = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1, 23, 10).getTime();
  const plan: [SleepSegment["stage"], number][] = [
    ["light", 25], ["deep", 55], ["light", 35], ["rem", 20], ["awake", 6], ["light", 40], ["deep", 35], ["rem", 30], ["light", 45], ["rem", 25], ["awake", 4], ["light", 30], ["rem", 20],
  ];
  let at = start;
  return plan.map(([stage, min]) => {
    const seg = { stage, start: new Date(at), end: new Date(at + min * 60_000) };
    at += min * 60_000;
    return seg;
  });
};

export const food = [
  { label: "Protein", value: 92, goal: 120 },
  { label: "Carbs", value: 180, goal: 230 },
  { label: "Fat", value: 71, goal: 65 },
  { label: "Fibre", value: 21, goal: 30 },
];

export interface Workout { id: string; kind: string; emoji: string; minutes: number; kcal: number; when: string }
export const workouts: Workout[] = [
  { id: "w1", kind: "Morning run", emoji: "🏃", minutes: 24, kcal: 260, when: "Today, 7:10" },
  { id: "w2", kind: "Yoga", emoji: "🧘", minutes: 40, kcal: 140, when: "Yesterday" },
  { id: "w3", kind: "Cycling", emoji: "🚴", minutes: 55, kcal: 480, when: "Saturday" },
];
