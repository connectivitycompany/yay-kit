/* Your event. Edit this file first. */
export const event = { name: "StickerConf 2027", when: "March 12–13, 2027", where: "Yerevan, Armenia", start: "2027-03-12T09:00:00" };

export const speakers = [
  { name: "Lena Haro", talk: "Mascots that people keep", tone: "bg-primary text-on-primary" },
  { name: "Jonas W.", talk: "Drawing for die-cut", tone: "bg-accent text-on-accent" },
  { name: "Mariam K.", talk: "From kitchen table to 41 countries", tone: "bg-success text-on-success" },
  { name: "Dev Rao", talk: "Holo printing, explained", tone: "bg-sky text-ink" },
];

export const days = [
  {
    id: "d1",
    label: "Day 1 · Mar 12",
    sessions: [
      { time: "09:00", title: "Doors & coffee", who: "" },
      { time: "10:00", title: "Mascots that people keep", who: "Lena Haro" },
      { time: "11:30", title: "Drawing for die-cut", who: "Jonas W." },
      { time: "14:00", title: "Workshop: your first sticker sheet", who: "Everyone" },
    ],
  },
  {
    id: "d2",
    label: "Day 2 · Mar 13",
    sessions: [
      { time: "10:00", title: "From kitchen table to 41 countries", who: "Mariam K." },
      { time: "11:30", title: "Holo printing, explained", who: "Dev Rao" },
      { time: "15:00", title: "Sticker swap & party", who: "Everyone" },
    ],
  },
];

export const tickets = [
  { name: "Day pass", price: "$49", features: ["One day of talks", "Lunch included"] },
  { name: "Full pass", price: "$79", features: ["Both days", "Workshop seat", "Welcome sticker pack"], popular: true },
  { name: "Student", price: "$25", features: ["Both days", "Bring a student ID"] },
];
