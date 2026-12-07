/** People, stories and posts. Swap for your API; pictures here are drawn, so the demo needs no images. */
import type { Post, Story } from "@yaykit/ui";

const pic = (emoji: string, from: string, to: string) => (
  <div className="grid size-full place-items-center text-[7rem]" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
    <span aria-hidden="true">{emoji}</span>
  </div>
);

export const me = { name: "Ani Martirosyan", initials: "AM", tone: "tomato" as const, handle: "ani.makes" };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const, handle: "samlee" };
const mia = { name: "Mia Chen", initials: "MC", tone: "berry" as const, handle: "mia.prints" };
const karen = { name: "Karen P.", initials: "KP", tone: "sunny" as const, handle: "karenp" };
const nare = { name: "Nare S.", initials: "NS", tone: "mint" as const, handle: "nare.draws" };

export const stories: Story[] = [
  { id: "s-sam", author: sam, items: [{ id: "1", content: pic("☕", "#ffd6a5", "#fdffb6"), label: "Sam's coffee with a lemon sticker on the cup" }, { id: "2", content: pic("🛹", "#a0c4ff", "#bdb2ff"), label: "A skateboard covered in stickers" }] },
  { id: "s-mia", author: mia, items: [{ id: "1", content: pic("🖨️", "#caffbf", "#9bf6ff"), label: "The print shop at 7am" }] },
  { id: "s-nare", author: nare, items: [{ id: "1", content: pic("✏️", "#ffc6ff", "#ffadad"), label: "A new sketch: a sleepy cat" }, { id: "2", content: pic("🐱", "#fdffb6", "#ffd6a5"), label: "The sleepy cat sticker, finished" }] },
  { id: "s-karen", author: karen, seen: true, items: [{ id: "1", content: pic("🌄", "#ffadad", "#bdb2ff"), label: "Sunrise over Mount Aragats" }] },
];

const ago = (h: number) => new Date(Date.now() - h * 3_600_000);

export const posts: Post[] = [
  { id: "p1", author: mia, at: ago(2), place: "Yerevan", likes: 1284, comments: 46, text: "The winter holo pack is finally printed! 12 designs, each one a tiny bit of joy. Which one is your favourite? I can't decide between the fox and the mushroom, so I'm keeping both on my laptop.", media: [{ content: pic("🦊", "#ffd6a5", "#ffadad"), label: "A holographic fox sticker" }, { content: pic("🍄", "#caffbf", "#ffc6ff"), label: "A holographic mushroom sticker" }, { content: pic("❄️", "#a0c4ff", "#e4f1ff"), label: "A snowflake sticker" }] },
  { id: "p2", author: sam, at: ago(5), likes: 312, comments: 12, text: "New café menu stickers just arrived ☕🍋", media: [{ content: pic("🍋", "#fdffb6", "#caffbf"), label: "A lemon menu sticker on a café table" }] },
  { id: "p3", author: nare, at: ago(26), likes: 89, comments: 7, liked: true, text: "Sketch → sticker in three days. Thank you all for voting on the colours!" },
];

export const profileGrid = [
  pic("🐱", "#fdffb6", "#ffd6a5"), pic("🌿", "#caffbf", "#9bf6ff"), pic("⭐", "#ffc6ff", "#bdb2ff"),
  pic("🍋", "#fdffb6", "#caffbf"), pic("🦊", "#ffd6a5", "#ffadad"), pic("☁️", "#e4f1ff", "#a0c4ff"),
];
