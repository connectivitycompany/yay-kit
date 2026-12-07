/** Folders and files. Swap for your storage API (S3, Supabase Storage, Drive…). */
export interface Item {
  id: string;
  parent: string | null;
  kind: "folder" | "file";
  name: string;
  size?: number;
  modified: string;
  owner: string;
  starred?: boolean;
  trashed?: boolean;
  shared?: string[];
  /** Two colours for a fake image preview. */
  preview?: [string, string];
}

const d = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export const seed: Item[] = [
  { id: "f-brand", parent: null, kind: "folder", name: "Brand", modified: d(2), owner: "You", shared: ["Mia Chen"] },
  { id: "f-clients", parent: null, kind: "folder", name: "Clients", modified: d(1), owner: "You", starred: true },
  { id: "f-photos", parent: null, kind: "folder", name: "Product photos", modified: d(6), owner: "Sam Lee", shared: ["You", "Sam Lee"] },
  { id: "x-plan", parent: null, kind: "file", name: "Launch plan.pdf", size: 2_400_000, modified: d(0.2), owner: "You", starred: true },
  { id: "x-budget", parent: null, kind: "file", name: "Budget 2027.xlsx", size: 184_000, modified: d(3), owner: "Levon Avagyan", shared: ["You"] },
  { id: "x-banner", parent: null, kind: "file", name: "Launch banner.png", size: 1_250_000, modified: d(1), owner: "Mia Chen", preview: ["#4d6b00", "#c6f432"] },
  { id: "b-logo", parent: "f-brand", kind: "file", name: "Logo.svg", size: 12_400, modified: d(40), owner: "You", preview: ["#7b2d3b", "#e8a0ae"] },
  { id: "b-guide", parent: "f-brand", kind: "file", name: "Brand guide.pdf", size: 8_900_000, modified: d(30), owner: "You" },
  { id: "b-fonts", parent: "f-brand", kind: "folder", name: "Fonts", modified: d(30), owner: "You" },
  { id: "b-mascot", parent: "f-brand", kind: "file", name: "Mascot sketches.fig", size: 22_000_000, modified: d(5), owner: "Mia Chen" },
  { id: "c-lavash", parent: "f-clients", kind: "folder", name: "Café Lavash", modified: d(1), owner: "You" },
  { id: "c-contract", parent: "f-clients", kind: "file", name: "Contract template.docx", size: 64_000, modified: d(12), owner: "You" },
  { id: "p-fox", parent: "f-photos", kind: "file", name: "Holo fox.jpg", size: 3_100_000, modified: d(6), owner: "Sam Lee", preview: ["#b17f05", "#ffd84d"] },
  { id: "p-cat", parent: "f-photos", kind: "file", name: "Moon cat.jpg", size: 2_800_000, modified: d(6), owner: "Sam Lee", preview: ["#242b3e", "#97a4c7"] },
  { id: "p-video", parent: "f-photos", kind: "file", name: "Unboxing.mp4", size: 148_000_000, modified: d(7), owner: "Sam Lee" },
  { id: "t-old", parent: null, kind: "file", name: "Old logo.png", size: 90_000, modified: d(60), owner: "You", trashed: true },
];

export const QUOTA = 15 * 1024 ** 3; // 15 GB
