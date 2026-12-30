/**
 * Site-wide search: every primitive, template and top-level page,
 * ranked so the thing you meant comes first. Pure data + functions, so it
 * runs instantly in the browser with no server round trip.
 */
import { guides } from "./guides";
import { howTos } from "./how-tos";
import { catalog } from "./catalog";
import { emailCatalog } from "./email-catalog";
import { helperAliases, helperCatalog, isHook } from "./helpers";
import { screenAliases, screenCatalog } from "./screens";
import { sectionAliases, sectionCatalog } from "./sections";
import { templateCatalog } from "./templates";

export type SearchKind = "Primitive" | "Helper" | "Section" | "Screen" | "Email" | "Template" | "Page";

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  href: string;
  description: string;
  /** Category, e.g. "Forms". */
  group: string;
  /** Other names people search for (from other libraries, plain words). */
  aliases: string[];
  planned?: boolean;
}

/** What people call things in other kits → our slug. Lowercase. */
export const ALIASES: Record<string, string[]> = {
  "count-up": ["counting number", "count animation", "animated number"],
  "number-wheel": ["scrolling number", "slot machine", "picker wheel"],
  "swap-text": ["swapping text", "text change", "animated label"],
  "split-text": ["splitting text", "rolling text", "letter animation", "text reveal"],
  "slide-tabs": ["animated tabs", "sliding panels"],
  "tooltip-group": ["animated tooltip", "avatar group", "shared tooltip"],
  "link-preview": ["preview card", "preview link", "url preview"],
  "tilt-card": ["tilt", "3d card", "parallax card"],
  "typing-text": ["typewriter", "type effect"],
  "shimmer-text": ["thinking text", "loading text", "shiny text"],
  "gradient-text": ["rainbow text", "colorful text"],
  "highlighter-text": ["marker", "mark text", "underline"],
  "morph-text": ["text morph", "rotating text"],
  "ripple-button": ["material button", "wave button"],
  "fill-button": ["liquid button", "fill hover"],
  "flip-button": ["3d button", "rotate button"],
  "repo-stars": ["github stars", "github button", "star count"],
  "theme-wipe": ["dark mode", "theme toggler", "view transition", "light mode"],
  "glide-highlight": ["hover highlight", "moving background", "active indicator", "sliding tabs"],
  "auto-height": ["animate height", "smooth resize", "expand"],
  "shine": ["glare", "sheen", "gloss"],
  "scroll-fade": ["scroll shadow", "fade edges", "mask"],
  "hover-zoom": ["image zoom", "magnifier", "magnify", "product zoom"],
  "particle-burst": ["particles", "celebrate", "pop", "icon button", "sparks"],
  "click-spark": ["click effect", "burst", "particles"],
  "cursor-label": ["custom cursor", "cursor follower", "multiplayer cursor"],
  "dot-matrix": ["dot loader", "motion grid", "led", "loader"],
  "pinned-list": ["pin items", "favorites", "favourites"],
  "spring-toy": ["spring", "elastic drag", "physics"],
  "animated-icon": ["icons", "motion icons", "lucide", "icon set"],
  "crumpled-foil": ["metal", "holographic", "webgl", "shader background"],
  "marbling": ["liquid", "fluid", "swirl", "webgl", "shader background"],
  "misprint": ["riso", "risograph", "halftone", "webgl", "shader background"],
  "satin-stitch": ["embroidery", "patch", "fabric", "webgl", "shader background"],
  "glitter": ["sparkle", "sequins", "webgl", "shader background"],
  "lenticular": ["ridged", "flip picture", "3d card", "webgl", "shader background"],
  "terrazzo": ["stone", "voronoi", "confetti", "webgl", "shader background"],
  "stained-glass": ["church window", "mosaic", "voronoi", "webgl", "shader background"],
  "sequins": ["flip sequins", "scales", "sparkle", "webgl", "shader background"],
  "linocut": ["woodcut", "block print", "engraving", "webgl", "shader background"],
  "silk": ["satin", "fabric", "cloth", "webgl", "shader background"],
  "brushed-metal": ["aluminium", "steel", "chrome", "webgl", "shader background"],
  "letterpress": ["emboss", "deboss", "paper", "webgl", "shader background"],
  "carbon-weave": ["carbon fiber", "fibre", "twill", "webgl", "shader background"],
  "crackle-glaze": ["porcelain", "ceramic", "celadon", "webgl", "shader background"],
  "airbrush": ["grainy gradient", "gradient", "noise", "webgl", "shader background"],
  "guilloche": ["banknote", "certificate", "finance", "webgl", "shader background"],
  "pool-light": ["caustics", "water", "swimming pool", "webgl", "shader background"],
  "watercolor": ["watercolour", "paint", "wash", "webgl", "shader background"],
  "ink-pull": ["paint strokes", "screen print", "webgl", "shader background"],
  "shader": ["glsl", "webgl", "fragment shader", "custom background"],
  "gradient-wash": ["gradient background", "animated gradient", "color shift"],
  "paint-blobs": ["gradient background", "mesh gradient", "aurora", "bubble background"],
  "starfield": ["stars background", "space", "gravity stars"],
  "harp-strings": ["lines", "waves", "threads", "wave background"],
  "skyline": ["bars", "chart background", "equalizer", "finance"],
  "circuit": ["circuit board", "tech", "signals", "network", "ai background"],
  "blueprint": ["floor plan", "architecture", "real estate", "grid background"],
  "rainfall": ["rain", "weather", "umbrella", "water", "rain background"],
  "meadow": ["grass", "flowers", "field", "nature background"],
  "paper-planes": ["airplane", "paper airplane", "flying", "travel background"],
  "koi-pond": ["fish", "water", "ripples", "pond", "swimming"],
  "topography": ["contour lines", "topographic map", "waves background"],
  "glyph-field": ["matrix", "letters background", "ascii background"],
  "hex-grid": ["hexagon background", "honeycomb"],
  "fireworks": ["celebration", "fireworks background"],
  "tunnel": ["hole background", "vortex", "portal"],
  dialog: ["modal", "popup", "lightbox window", "overlay"],
  "alert-dialog": ["confirm", "confirmation", "are you sure", "prompt"],
  drawer: ["sheet", "side panel", "offcanvas", "slide over"],
  toast: ["snackbar", "notification", "notify", "sonner", "flash message"],
  tooltip: ["hint", "title popup"],
  popover: ["popup", "dropdown panel", "flyout"],
  "dropdown-menu": ["menu", "dropdown", "actions menu", "kebab", "more menu"],
  select: ["dropdown", "picker", "options", "listbox select"],
  "native-select": ["dropdown", "html select"],
  combobox: ["autocomplete", "typeahead", "searchable select", "autosuggest"],
  switch: ["toggle switch", "on off"],
  toggle: ["toggle button", "pressed button"],
  checkbox: ["tick", "check box"],
  "radio-group": ["radio buttons", "option buttons"],
  input: ["text field", "textfield", "text input", "form field"],
  textarea: ["multiline", "text area"],
  field: ["form control", "form group", "label hint error"],
  slider: ["range", "range input"],
  "number-input": ["stepper", "spinner input", "counter", "quantity"],
  "pin-input": ["otp", "one time code", "verification code", "2fa"],
  "password-input": ["show password", "reveal password"],
  "file-upload": ["dropzone", "upload", "file input", "drag and drop files"],
  "tags-input": ["chips input", "multi value"],
  "date-picker": ["calendar input", "datepicker", "date field"],
  "date-range-picker": ["range picker", "from to", "daterange"],
  "time-picker": ["clock", "timepicker", "time input", "hour minute"],
  calendar: ["month view", "date grid"],
  tabs: ["tab bar", "segmented tabs"],
  "segmented-control": ["button toggle group", "segmented"],
  accordion: ["collapse", "expansion panel", "disclosure", "faq"],
  collapsible: ["expand", "show more", "disclosure"],
  breadcrumb: ["breadcrumbs", "trail", "crumbs"],
  pagination: ["pager", "paging", "page numbers"],
  steps: ["stepper", "wizard", "progress steps"],
  "navigation-menu": ["navbar", "mega menu", "top nav"],
  sidebar: ["side nav", "app shell", "navigation drawer", "rail"],
  "bottom-navigation": ["tab bar", "mobile nav", "bottom tabs"],
  carousel: ["slider", "slideshow", "swiper", "gallery slider"],
  spinner: ["loader", "loading", "progress spinner"],
  skeleton: ["placeholder", "shimmer", "loading placeholder"],
  progress: ["progress bar", "loading bar"],
  "progress-circle": ["circular progress", "ring", "donut progress"],
  alert: ["callout", "banner message", "notice", "warning"],
  banner: ["announcement", "top bar", "promo bar"],
  "empty-state": ["no results", "zero state", "blank slate"],
  avatar: ["profile picture", "user image", "initials", "presence", "online status", "status dot", "avatar stack", "+n"],
  badge: ["label", "pill", "chip", "count"],
  tag: ["chip", "pill", "label removable"],
  card: ["panel", "tile", "box"],
  table: ["grid", "rows columns"],
  "data-table": ["datagrid", "data grid", "sortable table", "table with search"],
  chart: ["graph", "plot", "bar chart", "line chart", "area chart", "stacked bars"],
  "invoice-view": ["invoice", "bill", "receipt", "billing", "payment status", "print"],
  "line-items-editor": ["invoice lines", "line items", "quote builder", "estimate", "order lines", "tax"],
  "story-viewer": ["stories", "story ring", "instagram stories", "status updates", "reels", "highlights"],
  "post-card": ["post", "feed item", "social post", "tweet", "instagram post", "like", "photo post"],
  "seat-picker": ["seats", "seat map", "cinema", "theatre", "bus seats", "tickets", "reserve seats"],
  "audio-player": ["audio", "voice note", "podcast", "waveform", "music player", "sound"],
  "sleep-chart": ["sleep", "hypnogram", "sleep stages", "health", "wearable"],
  "nutrition-bars": ["nutrition", "macros", "calories", "food goals", "diet", "protein"],
  "uptime-bars": ["uptime", "status page", "availability", "sla", "monitoring", "health check"],
  "incident-timeline": ["incident", "outage", "postmortem", "status updates", "downtime"],
  "onboarding-checklist": ["onboarding", "setup checklist", "getting started", "todo", "first steps", "progress"],
  "bento-card": ["bento", "bento grid", "tile", "feature grid", "kpi tile", "dashboard card"],
  "comment-thread": ["comments", "replies", "discussion", "thread", "nested comments", "forum"],
  "notification-center": ["notifications", "bell", "inbox", "alerts", "activity feed", "unread"],
  poll: ["poll", "vote", "survey", "voting", "results", "quiz"],
  leaderboard: ["leaderboard", "ranking", "top users", "scores", "gamification", "high score"],
  "cookie-consent": ["cookie banner", "cookies", "gdpr", "consent", "privacy", "tracking"],
  "ingredient-list": ["recipe", "ingredients", "servings", "cooking", "shopping list", "scale recipe"],
  "habit-grid": ["habits", "habit tracker", "streak", "routine", "daily goals", "check-in"],
  "boarding-pass": ["ticket", "boarding pass", "flight", "train ticket", "event ticket", "qr ticket", "wallet pass"],
  "review-summary": ["reviews", "ratings", "stars", "rating breakdown", "testimonials", "feedback"],
  "weather-card": ["weather", "forecast", "temperature", "climate", "rain"],
  "expense-split": ["split bill", "expenses", "who owes", "settle up", "shared costs", "splitwise"],
  "lesson-list": ["course", "lessons", "curriculum", "syllabus", "learning", "chapters"],
  quiz: ["quiz", "test", "exam", "trivia", "questions", "knowledge check"],
  "contact-card": ["contact", "vcard", "business card", "profile card", "phone", "address"],
  "message-row": ["slack message", "discord message", "chat message", "team chat", "channel", "thread", "reactions"],
  "mention-composer": ["mentions", "@mention", "message box", "chat input", "composer", "tag people"],
  "approval-card": ["human in the loop", "approval", "agent permission", "confirm action", "ai agent", "tool approval"],
  "gantt-chart": ["gantt", "timeline", "roadmap", "project plan", "schedule", "asana timeline"],
  "block-editor": ["notion", "block editor", "slash commands", "wiki", "document editor", "markdown editor", "page editor"],
  "video-tile": ["video call", "participant", "zoom", "meet", "webrtc", "camera tile"],
  "call-controls": ["call toolbar", "mute", "camera", "screen share", "leave call", "meeting controls"],
  whiteboard: ["whiteboard", "figjam", "miro", "sticky notes", "canvas", "brainstorm", "diagram"],
  "checkbox-matrix": ["permissions", "roles", "access control", "notification settings", "matrix", "rbac"],
  "plan-picker": ["pricing", "plans", "billing", "subscription", "upgrade", "monthly yearly"],
  tour: ["onboarding tour", "product tour", "walkthrough", "coach marks", "spotlight", "first run"],
  "data-grid": ["spreadsheet", "editable table", "airtable", "excel", "cells", "inline edit"],
  "upload-queue": ["uploads", "upload progress", "file upload list", "retry upload", "drive"],
  "diff-viewer": ["diff", "code review", "pull request", "changes", "git", "compare"],
  "upvote-button": ["upvote", "vote", "feature request", "feedback", "canny", "like"],
  "log-viewer": ["logs", "console", "terminal", "tail", "observability", "events", "stream"],
  "order-ticket": ["kitchen", "kds", "restaurant", "order", "ticket", "pos", "cafe"],
  "pin-map": ["map", "pins", "location", "airbnb", "marketplace", "route", "delivery", "geo", "places"],
  "track-list": ["playlist", "songs", "music", "spotify", "podcast", "episodes", "tracks", "album"],
  "transaction-list": ["bank", "transactions", "payments", "activity", "statement", "money", "fintech", "ledger"],
  "amount-input": ["money", "currency", "send money", "payment", "price input", "transfer", "fintech"],
  "inline-suggestion": ["ai rewrite", "suggestion", "grammarly", "track changes", "diff", "writing assistant", "copilot", "accept reject"],
  "response-panel": ["llm", "model", "compare", "playground", "answer", "eval", "tokens", "latency", "ai"],
  "multi-select": ["multiselect", "multiple", "chips", "tags", "combobox", "autocomplete", "pick many"],
  "emoji-picker": ["emoji", "emojis", "smiley", "reaction", "picker"],
  "image-cropper": ["crop", "cropper", "avatar upload", "profile photo", "zoom", "resize image"],
  "password-strength": ["password", "strength", "meter", "secure", "zxcvbn"],
  "upgrade-prompt": ["upgrade", "paywall", "locked", "premium", "pro", "feature gate", "upsell", "limit"],
  "trial-banner": ["trial", "days left", "free trial", "expires", "subscription"],
  "referral-card": ["referral", "refer a friend", "invite", "affiliate", "reward", "share link"],
  "cancel-flow": ["cancel", "churn", "unsubscribe", "retention", "offboarding", "pause", "subscription"],
  "savings-calculator": ["roi", "calculator", "savings", "pricing calculator", "cost", "estimate"],
  "whats-new": ["changelog", "updates", "release notes", "news", "announcements", "product updates"],
  "feedback-button": ["feedback", "bug report", "suggestion", "contact", "support", "widget", "screenshot"],
  "score-survey": ["nps", "net promoter score", "survey", "rating", "csat", "recommend"],
  "scratch-card": ["scratch", "coupon", "discount", "prize", "lottery", "promo code", "game"],
  "gift-card": ["gift", "voucher", "gift certificate", "present", "ecommerce", "store credit"],
  "condition-builder": ["query builder", "rule builder", "filter", "segment"],
  "column-mapper": ["csv import", "import", "spreadsheet", "excel", "field mapping"],
  "opening-hours": ["business hours", "store hours", "availability", "schedule"],
  "duration-input": ["time input", "minutes", "timesheet", "how long"],
  "shortcut-recorder": ["hotkey", "keyboard shortcut", "keybinding"],
  "unsaved-bar": ["save bar", "dirty form", "unsaved changes", "discard"],
  "session-timeout": ["idle", "inactivity", "auto logout", "session expired"],
  "signed-in-devices": ["sessions", "active sessions", "log out", "security"],
  knob: ["dial", "rotary", "volume"],
  "split-flap": ["departure board", "flip board", "flip clock"],
  "pull-cord": ["light switch", "lamp", "dark mode"],
  "prize-wheel": ["spin the wheel", "wheel of fortune", "raffle", "random"],
  "punch-card": ["loyalty card", "stamp card", "rewards"],
  polaroid: ["photo", "instant camera", "picture"],
  dice: ["random", "game", "roll"],
  "magnet-words": ["fridge magnets", "poetry", "drag words"],
  "variant-picker": ["size picker", "swatches", "product options", "shop"],
  "price-range": ["price filter", "histogram", "range slider", "shop"],
  "tip-picker": ["gratuity", "checkout", "restaurant"],
  "return-picker": ["refund", "returns", "rma", "shop"],
  "delivery-cutoff": ["shipping", "order by", "countdown", "shop"],
  "meeting-planner": ["time zones", "timezone", "world clock", "schedule"],
  "budget-split": ["allocation", "percentages", "linked sliders"],
  "photo-pins": ["annotation", "image comments", "proofing", "hotspots"],
  "find-replace": ["search text", "replace all", "editor"],
  "unit-input": ["measurement", "weight", "converter", "kg lb"],
  "combo-lock": ["padlock", "code", "game", "puzzle"],
  "egg-timer": ["kitchen timer", "countdown", "pomodoro"],
  "beat-maker": ["drum machine", "sequencer", "music", "audio"],
  "pixel-pad": ["pixel art", "draw", "canvas", "paint"],
  "bubble-wrap": ["pop", "fidget", "game"],
  "magic-ball": ["fortune", "random", "8 ball", "game"],
  dominoes: ["domino", "chain reaction", "background"],
  "pin-art": ["pin screen", "pinscreen", "dots", "background"],
  pinwheels: ["windmill", "wind", "spin", "background"],
  "iron-filings": ["magnet", "magnetic field", "physics", "background"],
  marbles: ["balls", "physics", "glass", "background"],
  "sand-garden": ["zen", "rake", "japanese garden", "background"],
  fireflies: ["glow", "night", "bugs", "background"],
  "night-windows": ["city", "buildings", "lights", "background"],
  "away-status": ["status", "presence", "slack status", "do not disturb"],
  "contrast-check": ["wcag", "accessibility", "color contrast", "a11y"],
  "reading-settings": ["font size", "reader mode", "accessibility", "text size"],
  "zoom-control": ["zoom", "scale", "canvas", "percent"],
  "page-range": ["print", "export pages", "pdf", "page picker"],
  "sort-builder": ["sort", "multi sort", "order by"],
  "slug-input": ["slug", "username", "handle", "url", "subdomain"],
  "coupon-input": ["promo code", "discount", "voucher", "checkout"],
  "history-steps": ["undo", "redo", "history", "versions"],
  "rsvp": ["event", "invitation", "attending", "guests"],
  "zip-reveal": ["zipper", "reveal", "before after", "unzip"],
  "matchbox": ["drawer", "box", "reveal"],
  "picture-reel": ["viewfinder", "slideshow", "viewer", "carousel"],
  "rotary-dial": ["phone", "number", "retro", "telephone"],
  "bank-card": ["credit card", "debit card", "card face", "apple pay", "google pay"],
  "live-card-form": ["credit card input", "card number", "cvv", "cvc", "expiry date", "checkout", "payment form"],
  "card-wallet": ["apple wallet", "google wallet", "apple pay", "google pay", "card stack"],
  "pay-sheet": ["apple pay", "google pay", "payment sheet", "checkout", "confirm payment"],
  "express-checkout": ["apple pay", "google pay", "paypal", "wallet button", "checkout"],
  "tap-to-pay": ["contactless", "nfc", "point of sale", "terminal"],
  "voice-orb": ["ai orb", "voice assistant", "siri", "listening"],
  "dictation-bar": ["speech to text", "voice input", "microphone", "waveform"],
  "agent-plan": ["ai agent", "plan", "task list", "human in the loop"],
  "agent-crew": ["ai agents", "multi agent", "agent dashboard"],
  "picture-maker": ["ai image", "image generation", "text to image"],
  "source-list": ["citations", "references", "rag", "ai sources"],
  "answer-actions": ["feedback", "thumbs up", "regenerate", "copy answer"],
  "prompt-blanks": ["prompt template", "variables", "prompt builder"],
  "assistant-dock": ["chat widget", "copilot", "chatbot", "support bubble"],
  "sure-text": ["confidence", "hallucination", "uncertainty"],
  "memory-list": ["ai memory", "personalization", "privacy"],
  "tone-pad": ["rewrite", "tone", "xy pad", "slider"],
  "loupe": ["magnifier", "zoom", "magnifying glass", "image zoom", "product photo"],
  "contact-sheet": ["image picker", "photo picker", "select photos", "multi select", "gallery"],
  "light-table": ["gallery", "slides", "drag photos", "mood board"],
  "photo-mobile": ["gallery", "carousel", "ring", "3d"],
  "photo-cube": ["gallery", "3d", "cube", "carousel"],
  "broken-pane": ["glass", "shatter", "crack", "reveal"],
  "candle": ["flame", "birthday", "light", "toggle"],
  "snake-game": ["game", "404", "arcade", "nokia"],
  "jelly-text": ["wobble", "hover text", "squash"],
  "sundial-text": ["long shadow", "shadow text", "cursor", "light"],
  "abacus": ["count", "maths", "beads", "kids"],
  "typewriter": ["letter", "retro", "textarea", "keyboard"],
  "tear-pad": ["sticky notes", "notepad", "tips", "daily"],
  "wax-seal": ["approve", "sign", "stamp", "seal"],
  "hourglass": ["timer", "countdown", "sand timer", "wait"],
  "sliding-puzzle": ["game", "15 puzzle", "tiles", "picture puzzle"],
  "tippy-text": ["domino text", "hover text", "fall"],
  "roller-text": ["paint", "reveal text", "brush"],
  "kaleidoscope": ["mirror", "pattern", "symmetry", "background"],
  "spirograph": ["drawing", "gears", "lines", "background"],
  "jellyfish": ["sea", "ocean", "underwater", "background"],
  "washing-line": ["laundry", "clothes", "wind", "background"],
  "dandelions": ["seeds", "flowers", "wish", "spring", "background"],
  "hot-air-balloons": ["balloon", "sky", "travel", "background"],
  "toy-train": ["railway", "kids", "track", "background"],
  "paper-sea": ["waves", "ocean", "boat", "paper cut", "background"],
  "neon-sign": ["glow text", "sign", "flicker"],
  "cut-letters": ["ransom note", "collage", "magazine", "heading"],
  "snow-globe": ["snow", "christmas", "winter", "shake"],
  "newtons-cradle": ["pendulum", "physics", "desk toy"],
  "flip-book": ["animation", "frames", "stop motion"],
  shredder: ["delete", "destroy", "remove", "confirm"],
  "card-form": ["credit card", "payment form", "checkout", "stripe", "card number"],
  "payment-methods": ["billing", "saved cards", "wallet", "default card"],
  "plan-usage": ["quota", "limits", "billing", "storage", "meter"],
  "address-form": ["shipping", "billing address", "postcode", "zip", "checkout"],
  "invite-people": ["invite team", "members", "email chips", "collaborators"],
  "share-dialog": ["share", "access", "collaborate", "link sharing"],
  "role-permissions": ["roles", "rbac", "access control", "admin"],
  "api-keys": ["tokens", "secret", "developer settings", "revoke"],
  "activity-log": ["audit log", "history", "events", "admin"],
  "repeat-picker": ["recurrence", "rrule", "recurring", "schedule", "cron"],
  "line-chart": ["line graph", "trend", "time series", "multi-line", "spline"],
  "waterfall-chart": ["profit and loss", "bridge chart", "p&l", "cash flow"],
  "candlestick-chart": ["ohlc", "stock chart", "trading", "crypto", "price chart"],
  "forecast-chart": ["prediction", "projection", "confidence interval", "range"],
  "live-chart": ["realtime", "real-time", "streaming", "monitor", "cpu"],
  "mini-charts": ["small multiples", "trellis", "facet", "sparklines"],
  "dumbbell-chart": ["before after", "range chart", "dot plot", "slope"],
  "rank-chart": ["bump chart", "ranking", "league table", "standings"],
  "bullet-chart": ["target", "kpi", "goal", "progress"],
  "opinion-chart": ["likert", "survey", "diverging bar", "sentiment", "nps"],
  "sunburst-chart": ["hierarchy", "nested pie", "multi-level pie"],
  "chord-chart": ["relationships", "network", "flow"],
  "clock-chart": ["polar", "radial bar", "rose chart", "hours", "24 hours"],
  "heat-grid": ["heatmap", "heat map", "matrix", "punch card", "correlation"],
  "cohort-chart": ["retention", "churn", "cohort analysis"],
  "histogram": ["distribution", "frequency", "bins"],
  "box-plot": ["box and whisker", "quartiles", "outliers", "distribution"],
  "scatter-chart": ["scatter plot", "bubble chart", "correlation", "trend"],
  "radar-chart": ["spider chart", "skills", "compare"],
  treemap: ["heat map", "budget", "proportions", "hierarchy"],
  "world-map": ["map", "countries", "geo", "choropleth", "dotted map"],
  waitlist: ["waitlist", "waiting list", "early access", "coming soon", "launch", "pre-launch", "newsletter", "email signup", "referral", "invite"],
  "login-form": ["login", "log in", "sign in", "signin", "sign up", "signup", "register", "auth", "authentication"],
  "two-factor-setup": ["2fa", "mfa", "two factor", "totp", "authenticator", "otp", "backup codes", "security"],
  "pricing-table": ["pricing", "plans", "tiers", "subscription", "compare plans", "billing", "saas"],
  "product-card": ["product", "shop", "ecommerce", "store", "item card", "wishlist", "sale"],
  "quantity-stepper": ["quantity", "qty", "stepper", "counter", "plus minus", "cart"],
  "cart-summary": ["cart", "basket", "bag", "checkout", "order summary", "coupon", "discount code", "shipping"],
  "workspace-switcher": ["workspace", "team switcher", "org switcher", "account menu", "user menu", "tenant"],
  "filter-bar": ["filter", "filters", "faceted", "facets", "search bar", "refine", "chips"],
  "json-viewer": ["json", "tree", "inspector", "api response", "payload", "debug"],
  "model-picker": ["model", "llm", "ai model", "model selector", "gpt", "ai"],
  "token-meter": ["tokens", "context window", "llm", "budget", "usage", "limit", "ai"],
  "source-passage": ["citation", "citations", "sources", "source", "rag", "retrieval", "quote", "highlight", "grounding", "knowledge base", "ai"],
  "item-options": ["product options", "modifiers", "add to cart", "extras", "size picker", "menu item", "customize"],
  "order-tracker": ["order status", "delivery status", "tracking", "progress", "food order", "shipment"],
  "booking-picker": ["booking", "appointment", "calendly", "schedule a call", "reservation", "book a time", "availability", "slots"],
  "event-calendar": ["google calendar", "calendar app", "schedule", "events", "planner", "week view", "month view", "agenda", "appointments", "meetings", "scheduler"],
  "power-search": ["filter search", "search filters", "key:value", "advanced search", "query builder", "facets"],
  "dynamic-island": ["island", "status pill", "live activity", "notch", "morphing pill"],
  "smooth-caret-input": ["caret", "cursor", "smooth cursor", "animated input"],
  "auto-fit-input": ["fit text", "shrink text", "big input", "title input", "resize font"],
  "expandable-tabs": ["icon tabs", "tab bar", "animated tabs", "pill tabs"],
  "roll-link": ["text roll", "hover link", "nav link animation", "rolling text"],
  "morph-icon": ["animated icon", "hamburger", "menu icon", "play pause", "icon animation"],
  "theme-switch": ["dark mode toggle", "sun moon", "theme toggle", "night mode"],
  "progressive-blur": ["blur edge", "fade edge", "scroll fade", "mask"],
  "sticker-preloader": ["preloader", "intro", "splash", "page loader", "loading screen"],
  "cursor-trail": ["mouse trail", "pointer trail", "cursor effect"],
  "hover-members": ["avatar stack", "team", "members", "people"],
  "floating-help-button": ["help button", "fab", "draggable button", "support"],
  "breakpoint-indicator": ["screen size", "breakpoint", "responsive debug", "viewport"],
  coverflow: ["3d carousel", "cover flow", "perspective carousel", "gallery"],
  "video-player": ["video", "media player", "captions", "subtitles", "player"],
  "knockout-bracket": ["tournament", "bracket", "playoff", "contest", "vote"],
  "infinite-canvas": ["moodboard", "whiteboard", "pan zoom", "canvas", "board"],
  "bottom-sheet": ["sheet", "drag up", "mobile drawer", "snap", "action sheet", "half sheet"],
  "overflow-list": ["more", "+n", "truncate list", "collapse items", "fit row"],
  outline: ["table of contents", "toc", "on this page", "scroll spy", "anchors", "jump links"],
  markdown: ["md", "render markdown", "mdx", "readme", "rich text display"],
  citation: ["source", "footnote", "reference", "cite", "sources", "ai answer"],
  timestamp: ["time ago", "relative time", "date format", "ago", "created at"],
  token: ["mention", "@mention", "variable", "placeholder", "hashtag", "chip inline"],
  "date-time-input": ["datetime", "date and time", "schedule", "appointment", "when"],
  "form-layout": ["form sections", "settings form", "form grid", "save bar", "form footer"],
  "donut-chart": ["pie", "doughnut", "share"],
  "pie-chart": ["pie", "share", "parts"],
  "bar-list": ["ranking", "top pages", "leaderboard", "horizontal bar chart"],
  "bar-segment": ["storage", "stacked bar", "disk usage", "proportion"],
  "dialog-host": ["confirm", "imperative dialog", "overlay manager", "modal from code", "await", "useConfirm"],
  "radial-rings": ["activity rings", "goal rings", "progress rings"],
  gauge: ["meter", "speedometer", "score"],
  "funnel-chart": ["conversion", "funnel"],
  "sankey-chart": ["flow", "cash flow", "alluvial"],
  sparkline: ["mini chart", "trend", "tiny chart"],
  stat: ["kpi", "metric", "number tile"],
  "qr-code": ["qr", "barcode"],
  command: ["command palette", "cmdk", "spotlight", "search palette"],
  "tree-view": ["tree", "file tree", "nested list"],
  listbox: ["list select", "select list"],
  "speed-dial": ["fab", "floating action button"],
  "transfer-list": ["dual list", "shuttle", "picklist"],
  masonry: ["image list", "pinterest grid", "gallery", "lightbox"],
  "sortable-list": ["drag", "drag and drop", "reorder", "dnd", "draggable list"],
  "phone-input": ["telephone", "tel", "mobile number", "country code"],
  countdown: ["timer", "count down", "launch timer"],
  "rich-text-editor": ["wysiwyg", "editor", "text editor", "markdown editor"],
  "floating-panel": ["window", "draggable panel", "palette window"],
  "hover-card": ["preview card", "hover preview"],
  "context-menu": ["right click menu"],
  "scroll-area": ["scrollbar", "scroll container"],
  separator: ["divider", "hr", "rule"],
  "aspect-ratio": ["ratio", "16:9"],
  "visually-hidden": ["sr only", "screen reader only"],
  "skip-nav": ["skip link", "skip to content"],
  kbd: ["keyboard key", "shortcut key"],
  "code-block": ["code snippet", "syntax", "pre"],
  "color-picker": ["colour picker", "color input", "hex"],
  rating: ["stars", "star rating", "review stars"],
  confetti: ["celebrate", "party"],
  sticker: ["die cut", "peel"],
  theme: ["dark mode", "light mode", "color scheme"],
};

const buildIndex = (): SearchEntry[] => {
  const entries: SearchEntry[] = [
    ...guides.map((g) => ({ kind: "Page" as const, title: g.label, href: g.href, description: g.body, group: "Site", aliases: [...g.aliases] })),
    ...howTos.map(({ slug, title, description, aliases }) => ({ kind: "Page" as const, title, href: `/guides/${slug}`, description, group: "Guides", aliases })),
    { kind: "Page", title: "Primitives", href: "/primitives", description: "The sticker album: every primitive.", group: "Site", aliases: ["components", "all components", "all primitives", "album", "library"] },
    { kind: "Page", title: "Sections", href: "/sections", description: "Page parts to copy: openings, prices, contact, footers.", group: "Site", aliases: ["hero", "footer", "blocks", "landing page parts"] },
    { kind: "Page", title: "Helpers", href: "/helpers", description: "React hooks and small functions, with live examples.", group: "Site", aliases: ["hooks", "react hooks", "utils", "utilities", "functions", "usehooks"] },
    { kind: "Page", title: "UI screens", href: "/ui", description: "App screens to copy: money, health, home, travel, work.", group: "Site", aliases: ["ui", "app screens", "mobile app"] },
    { kind: "Page", title: "Emails", href: "/emails", description: "Invoices, receipts, bookings, reports and more, in your colours.", group: "Site", aliases: ["email templates", "newsletter", "html email"] },
    { kind: "Page", title: "Seasons", href: "/themes#seasons-title", description: "Temporary colours for winter, spring, summer, autumn and launches.", group: "Site", aliases: ["seasonal theme", "christmas", "holiday", "snow", "winter", "confetti"] },
    { kind: "Page", title: "Templates", href: "/templates", description: "Whole sites to start a project from.", group: "Site", aliases: ["starter", "starter kit", "themes"] },
    { kind: "Page", title: "Styles", href: "/themes#styles-title", description: "Eight complete looks: colours, fonts, corners and shadows.", group: "Site", aliases: ["look", "design style", "minimal", "swiss", "editorial", "retro", "pop art", "y2k", "clay", "cyberpunk", "brutalist", "fonts"] },
    { kind: "Page", title: "Themes", href: "/themes", description: "Pick a palette or build your own, with contrast checks.", group: "Site", aliases: ["palette", "colors", "colours", "theme builder", "dark mode"] },
    { kind: "Page", title: "Home", href: "/", description: "YaYKit — components that make you say yay.", group: "Site", aliases: ["start", "intro"] },
  ];
  for (const cat of catalog)
    for (const e of cat.items)
      entries.push({
        kind: "Primitive",
        title: e.name,
        href: `/primitives/${e.slug}`,
        description: e.description,
        group: cat.title,
        aliases: [e.slug.replace(/-/g, " "), ...(ALIASES[e.slug] ?? []), ...(e.note ? [e.note] : [])],
        planned: e.status === "planned",
      });
  for (const cat of helperCatalog)
    for (const e of cat.items)
      entries.push({ kind: "Helper", title: e.name, href: `/helpers/${e.slug}`, description: e.description, group: cat.title, aliases: [e.slug.replace(/-/g, " "), isHook(e.name) ? "hook" : "function", ...(helperAliases[e.slug] ?? [])] });
  for (const cat of sectionCatalog)
    for (const e of cat.items)
      entries.push({ kind: "Section", title: e.name, href: `/sections/${e.slug}`, description: e.description, group: cat.title, aliases: ["section", ...(sectionAliases[e.slug] ?? [])] });
  for (const cat of screenCatalog)
    for (const e of cat.items)
      entries.push({ kind: "Screen", title: e.name, href: `/ui/${e.slug}`, description: e.description, group: cat.title, aliases: ["screen", "app screen", ...(screenAliases[e.slug] ?? [])] });
  for (const e of emailCatalog) entries.push({ kind: "Email", title: `${e.name} email`, href: `/emails/${e.slug}`, description: e.description, group: "Emails", aliases: ["email", ...e.aliases] });
  for (const cat of templateCatalog)
    for (const e of cat.items)
      entries.push({ kind: "Template", title: e.name, href: `/templates/${e.slug}`, description: e.description, group: cat.title, aliases: [e.slug, "template", "starter"] });
  return entries;
};

export const searchIndex = buildIndex();

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Edit distance ≤ 1 (one typo: wrong, missing or extra letter, or swapped pair). */
const oneTypo = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const swap = a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  return swap || a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
};

/** Short forms people type. */
const SHORT: Record<string, string> = {
  btn: "button", img: "image", nav: "navigation", pic: "picture", cal: "calendar", txt: "text", num: "number",
  pwd: "password", pw: "password", msg: "message", notif: "notification", dlg: "dialog", sel: "select", dd: "dropdown",
  qr: "qr", tel: "phone", ui: "ui", ux: "ux", dnd: "drag", wiz: "wizard", ac: "autocomplete",
};

/** How well one query word matches an entry. 0 = not at all. */
const wordScore = (w: string, title: string, titleWords: string[], aliases: string[], aliasWords: string[], rest: string) => {
  if (title === w) return 100;
  if (title.startsWith(w)) return 85;
  if (titleWords.some((t) => t.startsWith(w))) return 75;
  if (aliases.some((a) => a === w)) return 72;
  if (aliasWords.some((a) => a.startsWith(w))) return 58;
  if (title.includes(w)) return 50;
  const sorted = (x: string) => [...x].sort().join("");
  if (w.length >= 4 && titleWords.some((t) => t.length === w.length && sorted(t) === sorted(w) && oneTypo(w, t))) return 45;
  if (w.length >= 4 && titleWords.some((t) => oneTypo(w, t.slice(0, w.length + 1)) || oneTypo(w, t))) return 40;
  if (w.length >= 3 && rest.includes(w)) return 18;
  if (w.length >= 5 && aliasWords.some((a) => oneTypo(w, a))) return 25;
  return 0;
};

export interface SearchResult extends SearchEntry {
  score: number;
}

export const search = (query: string, limit = 30): SearchResult[] => {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(" ");
  const out: SearchResult[] = [];
  for (const e of searchIndex) {
    const title = norm(e.title);
    const titleWords = title.split(" ");
    const aliases = e.aliases.map(norm);
    const aliasWords = aliases.flatMap((a) => a.split(" "));
    const rest = norm(`${e.description} ${e.group}`);
    let score = title === q ? 220 : title.startsWith(q) ? 160 : aliases.includes(q) ? 150 : aliases.some((a) => a.startsWith(q)) ? 110 : 0;
    let all = true;
    for (const w of words) {
      const long = SHORT[w];
      const s = Math.max(
        wordScore(w, title, titleWords, aliases, aliasWords, rest),
        long ? wordScore(long, title, titleWords, aliases, aliasWords, rest) - 2 : 0,
      );
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (!all && !score) continue;
    if (!all) score -= 60;
    if (score <= 0) continue;
    if (e.kind === "Primitive") score += e.planned ? -30 : 6;
    if (e.kind === "Page") score += 4;
    out.push({ ...e, score });
  }
  return out.sort((a, b) => b.score - a.score || a.title.length - b.title.length || a.title.localeCompare(b.title)).slice(0, limit);
};

/** Shown before anything is typed. */
export const suggestions = ["/primitives", "/templates", "/primitives/button", "/primitives/dialog", "/primitives/data-table", "/primitives/date-picker", "/templates/dashboard"]
  .map((href) => searchIndex.find((e) => e.href === href))
  .filter(Boolean) as SearchEntry[];
