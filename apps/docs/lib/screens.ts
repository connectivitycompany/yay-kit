/**
 * The app screens catalog. Each screen is one file at screens/<slug>.tsx: the
 * live preview, the code people copy and the registry all use that file.
 */
import type { CatalogCategory, CatalogEntry } from "./catalog";

const s = (slug: string, name: string, description: string, glyph: CatalogEntry["glyph"]): CatalogEntry => ({ slug, name, description, glyph, sources: ["yaykit"], status: "ready" });

export const screenCatalog: CatalogCategory[] = [
  {
    id: "money",
    title: "Money",
    blurb: "Saving it, splitting it, counting it.",
    items: [
      s("coin-jar", "Coin Jar", "A savings goal as a jar that fills with coins.", "box"),
      s("envelope-budget", "Envelope Budget", "A month's money in envelopes you can move notes between.", "box"),
      s("till-roll", "Till Roll", "A shop's day, with sales printing on the till roll.", "bars"),
      s("conveyor-belt", "Conveyor Belt", "A checkout where the shopping rides past the scanner when you pay.", "bars"),
    ],
  },
  {
    id: "health",
    title: "Health",
    blurb: "Small routines, kept.",
    items: [
      s("pill-box", "Pill Box", "A week of medicine behind lids that open when it's taken.", "check"),
      s("sleep-dial", "Sleep Dial", "Bedtime and waking on a 24-hour clock you can drag.", "frame"),
    ],
  },
  {
    id: "home",
    title: "Home",
    blurb: "Things around the house.",
    items: [
      s("fuse-box", "Fuse Box", "A smart home as breakers that trip when it's too much.", "grid"),
      s("plant-shelf", "Plant Shelf", "Plants that droop when they're thirsty. Tap to water.", "grid"),
      s("kitchen-timer", "Kitchen Timer", "A wind-up timer you turn by hand, then let tick.", "frame"),
    ],
  },
  {
    id: "out",
    title: "Out and about",
    blurb: "Trains, errands, music and messages.",
    items: [
      s("departure-board", "Departure Board", "Trains on a board with letters that flip into place.", "table"),
      s("radio-dial", "Radio Dial", "A music player you tune, with hiss between stations.", "slider"),
      s("answering-machine", "Answering Machine", "Voice messages on tape, with words that light up as they play.", "chat"),
      s("passing-notes", "Passing Notes", "A chat on folded paper. New messages arrive shut: tap to open.", "chat"),
      s("errand-map", "Errand Map", "Tap places on a map and it finds the shortest walk round.", "globe"),
    ],
  },
  {
    id: "work",
    title: "Work",
    blurb: "Getting everyone in the right place.",
    items: [
      s("shift-rota", "Shift Rota", "A week's shifts to tap into place, with the gaps counted.", "table"),
      s("backstage-pass", "Backstage Pass", "A profile on a lanyard. Edit it, or turn it over for contacts.", "frame"),
    ],
  },
];

/** Words people search for, since the names describe the idea and not the job. */
export const screenAliases: Record<string, string[]> = {
  "coin-jar": ["savings", "wallet", "goal", "finance app"],
  "envelope-budget": ["budget", "wallet", "finance app", "spending"],
  "till-roll": ["dashboard", "sales", "analytics", "shop"],
  "pill-box": ["health", "medication", "reminder", "tracker"],
  "sleep-dial": ["health", "sleep", "tracker", "alarm"],
  "fuse-box": ["smart home", "energy", "iot", "devices"],
  "plant-shelf": ["plants", "garden", "reminder", "habit"],
  "kitchen-timer": ["timer", "countdown", "pomodoro", "focus"],
  "departure-board": ["travel", "trains", "flights", "timetable", "split flap"],
  "radio-dial": ["music", "player", "podcast", "audio"],
  "answering-machine": ["voice", "messages", "voicemail", "inbox"],
  "shift-rota": ["schedule", "roster", "team", "calendar"],
  "conveyor-belt": ["checkout", "cart", "basket", "payment", "shop"],
  "passing-notes": ["chat", "messages", "conversation", "messenger"],
  "errand-map": ["map", "route", "directions", "places", "navigation"],
  "backstage-pass": ["profile", "account", "user", "edit profile", "bio"],
};

/** Made for a phone first, so that's how they're previewed. */
export const phoneScreens = ["coin-jar", "pill-box", "kitchen-timer", "conveyor-belt", "passing-notes", "errand-map", "backstage-pass"];

export const allScreens = screenCatalog.flatMap((c) => c.items);

export const findScreen = (slug: string) => {
  for (const category of screenCatalog) {
    const entry = category.items.find((i) => i.slug === slug);
    if (entry) return { entry, category };
  }
  return null;
};

export const screenDemo = (slug: string) => `/demo/screen/${slug}`;
