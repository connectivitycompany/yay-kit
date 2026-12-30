import type { AnimatedIconName } from "@yaykit/ui";

/** Each icon with the other words people search for. A new icon goes into one of these groups. */
type Words = Partial<Record<AnimatedIconName, string>>;

const groups = [
  {
    title: "Arrows",
    icons: {
      arrow: "right next forward", "arrow-left": "back previous", "arrow-up": "top", "arrow-down": "bottom", chevron: "down caret dropdown", undo: "back revert", redo: "again forward",
      expand: "fullscreen maximize bigger", shrink: "minimize smaller collapse", swap: "exchange switch transfer", shuffle: "random mix", repeat: "loop", refresh: "reload sync update",
      move: "drag", sort: "order", cursor: "pointer mouse click", external: "open new tab", login: "sign in enter", logout: "sign out exit leave",
      menu: "hamburger navigation", more: "dots options ellipsis", grid: "apps tiles", list: "bullets", filter: "sliders adjust", search: "find magnifier", settings: "gear cog preferences options",
      toggle: "switch on off", power: "off shutdown", plus: "add new create", minus: "remove subtract", check: "done success ok tick", checks: "read delivered done all", close: "x cancel dismiss remove", ban: "block forbidden not allowed",
    },
  },
  {
    title: "People",
    icons: {
      user: "person account profile", users: "people team group", "user-plus": "invite add person", "user-check": "approved verified person", accessibility: "a11y person", crown: "king premium pro", smile: "happy face emoji", frown: "sad face unhappy",
      hand: "wave stop hello", thumb: "like up good", "thumb-down": "dislike bad", heart: "love like favorite", message: "chat comment talk", messages: "chat conversation talk", quote: "citation testimonial",
      mail: "email letter envelope", inbox: "messages tray", at: "email mention", send: "paper plane submit", reply: "answer back", share: "network nodes", phone: "call telephone",
      bell: "notification alert", "bell-off": "mute silent notification", megaphone: "announce marketing", broadcast: "live stream podcast",
    },
  },
  {
    title: "Shop",
    icons: {
      cart: "basket buy checkout", basket: "cart buy", bag: "shopping buy purchase", store: "shop market", tag: "price label sale", percent: "discount sale", gift: "present reward", receipt: "bill invoice", ticket: "coupon event",
      card: "credit payment pay", wallet: "money pay", coin: "money dollar price", coins: "money tokens", bank: "finance money", calculator: "math count", box: "package parcel archive", truck: "delivery shipping",
      qr: "code barcode", scan: "barcode camera", trophy: "winner cup award", medal: "award badge prize", gem: "diamond jewel premium", target: "goal aim focus",
    },
  },
  {
    title: "Work",
    icons: {
      home: "house", building: "office company", briefcase: "job business", file: "document page", folder: "directory", clipboard: "paste tasks", copy: "duplicate", paperclip: "attachment attach", save: "disk floppy", trash: "delete remove bin", printer: "print",
      download: "save get", upload: "send import", edit: "pencil write", scissors: "cut", link: "url chain", bookmark: "save favorite", pushpin: "pin stick", flag: "report country",
      calendar: "date event schedule", "calendar-plus": "add event schedule", kanban: "board tasks", table: "spreadsheet rows", layout: "template page", layers: "stack", chart: "bar graph analytics", pie: "chart graph", trend: "graph growth up line",
      book: "read docs", graduation: "school education learn cap", puzzle: "plugin extension", hash: "number channel tag",
    },
  },
  {
    title: "Media",
    icons: {
      image: "picture photo", camera: "photo picture", video: "camera movie call", film: "movie cinema", tv: "television screen", brush: "paint", palette: "color paint art", crop: "cut resize", wand: "magic ai", sparkle: "ai magic stars new", text: "type font", ruler: "measure size",
      eye: "view show see visible", "eye-off": "hide hidden invisible", play: "start video", pause: "wait", stop: "end", "skip-forward": "next track", "skip-back": "previous track", volume: "sound speaker audio", "volume-off": "mute silent sound",
      mic: "microphone voice record", "mic-off": "mute microphone", music: "song note audio", headphones: "audio listen support", record: "vinyl disc music",
    },
  },
  {
    title: "Tech",
    icons: {
      laptop: "computer", monitor: "screen desktop computer", smartphone: "mobile phone", watch: "smartwatch time", keyboard: "type", mouse: "click", database: "storage data", server: "hosting backend", cpu: "chip processor", cloud: "weather storage",
      code: "developer brackets", terminal: "console command shell", bug: "error insect", branch: "git merge", robot: "bot ai assistant", wifi: "internet network wireless", plug: "power connect integration", battery: "charge power", globe: "world web language internet",
      lock: "secure password private", unlock: "open", key: "password access", shield: "security protect safe", alert: "warning danger error", info: "about details", help: "question support",
    },
  },
  {
    title: "Nature",
    icons: {
      sun: "light day", moon: "dark night", rain: "weather", storm: "thunder lightning", snow: "winter cold snowflake", wind: "air weather", umbrella: "rain insurance", rainbow: "color pride", drop: "water", flame: "fire hot", bolt: "lightning fast power energy", leaf: "eco plant",
      sprout: "plant grow", flower: "plant garden", tree: "forest pine", mountain: "outdoor hike", paw: "pet animal dog", cat: "pet animal", fish: "animal sea", planet: "space saturn",
    },
  },
  {
    title: "Travel",
    icons: {
      pin: "location map place", map: "directions", compass: "explore direction", signpost: "direction", plane: "flight airport travel", car: "drive vehicle", bus: "transport", bike: "bicycle cycle", ship: "boat sea", rocket: "launch startup", luggage: "suitcase travel bag", bed: "hotel sleep", tent: "camping",
    },
  },
  {
    title: "Home",
    icons: {
      sofa: "couch furniture", lamp: "light", door: "room exit", bulb: "idea light", wrench: "tool repair fix", magnet: "attract", shirt: "clothes fashion", glasses: "read", coffee: "tea cup cafe", utensils: "restaurant food fork knife", pizza: "food slice", cake: "birthday dessert", apple: "fruit food", glass: "wine drink bar", "ice-cream": "dessert",
      pulse: "heart health activity", pill: "medicine health", "first-aid": "medical health", dumbbell: "gym fitness workout",
    },
  },
  {
    title: "Play",
    icons: {
      clock: "time hour", timer: "stopwatch time", alarm: "clock wake", hourglass: "wait loading time", history: "recent past time", infinity: "forever endless", star: "favorite rating", gamepad: "game controller", dice: "game random", ball: "basketball sport", balloon: "party birthday", ghost: "halloween spooky",
    },
  },
] satisfies { title: string; icons: Words }[];

type Grouped<T> = T extends unknown ? keyof T : never;
/** Fails the type check, naming the icon, when one isn't in any group. */
const missing: Record<Exclude<AnimatedIconName, Grouped<(typeof groups)[number]["icons"]>>, never> = {};
void missing;

export const iconGroups = groups.map(({ title, icons }) => ({ title, icons: Object.entries(icons).map(([name, words]) => ({ name: name as AnimatedIconName, words: words as string })) }));
export const iconCount = iconGroups.reduce((sum, { icons }) => sum + icons.length, 0);
