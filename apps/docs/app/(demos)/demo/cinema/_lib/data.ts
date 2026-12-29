/** Films, showtimes and the hall. Swap for your box-office API. */
import { seatRows } from "@yaykit/ui";

export const cinema = { name: "Lemon Cinema", hall: "Hall 2" };

export interface Film { id: string; title: string; poster: [string, string]; emoji: string; minutes: number; rating: string; genre: string; blurb: string; times: string[]; price: number }

export const films: Film[] = [
  { id: "moon", title: "Moon Bakery", poster: ["#ffd6a5", "#ffadad"], emoji: "🥐", minutes: 104, rating: "PG", genre: "Comedy", blurb: "A night-shift baker finds a door to the moon behind the oven.", times: ["14:10", "17:30", "20:45"], price: 9 },
  { id: "tide", title: "Low Tide", poster: ["#a0c4ff", "#bdb2ff"], emoji: "🌊", minutes: 121, rating: "12", genre: "Drama", blurb: "Two sisters run their late father's fishing boat for one last summer.", times: ["16:00", "19:15", "22:00"], price: 10 },
  { id: "fox", title: "Paper Fox", poster: ["#caffbf", "#fdffb6"], emoji: "🦊", minutes: 88, rating: "U", genre: "Animation", blurb: "An origami fox goes looking for the kid who folded it.", times: ["11:00", "13:20", "15:40"], price: 7 },
];

/** The same hall for every show; which seats are taken depends on the show. */
export const hall = (filmId: string, time: string) => {
  const base = ["aaaa_aaaaaa_aaaa", "aaaa_aaaaaa_aaaa", "aaaa_aaaaaa_aaaa", "aaaa_aaaaaa_aaaa", "waaa_aaaaaa_aaaw", "vvvv_vvvvvv_vvvv"];
  let seed = [...(filmId + time)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rows = base.map((r) =>
    [...r].map((ch) => {
      seed = (seed * 1103515245 + 12345) >>> 0;
      return ch === "a" && seed % 100 < 35 ? "x" : ch;
    }).join(""),
  );
  return seatRows(rows);
};

export const VIP_EXTRA = 4;
