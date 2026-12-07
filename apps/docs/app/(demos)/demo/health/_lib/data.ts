/**
 * Sample patient — made up. Real health data needs consent, access control
 * and encryption: wire this to your clinical system, not a JSON file.
 */
export const patient = {
  name: "Karen Petrosyan",
  initials: "KP",
  born: "1988-04-12",
  age: 38,
  id: "CC-20417",
  blood: "A+",
  allergies: ["Penicillin", "Peanuts"],
  conditions: ["Mild asthma"],
  doctor: "Dr. Mia Chen",
};

export const vitals = [
  { label: "Resting heart rate", value: "64", unit: "bpm", trend: [72, 70, 69, 67, 66, 65, 64], note: "Down over 6 months" },
  { label: "Blood pressure", value: "118/76", unit: "mmHg", trend: [128, 126, 124, 121, 120, 119, 118], note: "Top number, 6 months" },
  { label: "Weight", value: "78.4", unit: "kg", trend: [81, 80.6, 80, 79.5, 79, 78.8, 78.4], note: "−2.6 kg since June" },
  { label: "Sleep", value: "7h 10m", unit: "avg", trend: [6.1, 6.4, 6.8, 6.6, 7, 7.2, 7.1], note: "Last 7 nights" },
];

export const bloodPressure = [
  { month: "Jun", systolic: 128, diastolic: 84 },
  { month: "Jul", systolic: 126, diastolic: 82 },
  { month: "Aug", systolic: 124, diastolic: 80 },
  { month: "Sep", systolic: 121, diastolic: 79 },
  { month: "Oct", systolic: 120, diastolic: 77 },
  { month: "Nov", systolic: 118, diastolic: 76 },
];

export const medicines = [
  { id: "m1", name: "Salbutamol inhaler", dose: "2 puffs when needed", time: "As needed" },
  { id: "m2", name: "Vitamin D", dose: "1000 IU", time: "Morning" },
  { id: "m3", name: "Cetirizine", dose: "10 mg", time: "Evening" },
];

export const visits = [
  { date: "2026-11-20", title: "Check-up", who: "Dr. Mia Chen", note: "Blood pressure improving. Keep walking 30 min a day.", tone: "mint" as const },
  { date: "2026-09-02", title: "Asthma review", who: "Dr. Mia Chen", note: "Inhaler technique checked. No changes.", tone: "sky" as const },
  { date: "2026-06-14", title: "Blood test", who: "City Lab", note: "Vitamin D low — started supplement.", tone: "sunny" as const },
];

export const notes = `**Plan until the next visit**

- Walk 30 minutes a day
- [x] Book a flu shot
- [ ] Repeat the blood test in **February**

> Call the clinic if the inhaler is needed more than twice a week.`;
