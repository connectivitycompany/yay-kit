/**
 * What arrived in each release, newest first.
 *
 * Only the first batch wears the "New" label on the site. When you add pieces, put a new batch on top
 * with the version they'll ship in, and the label moves to them by itself.
 * If that release isn't out yet and already has a batch here, add to that batch instead.
 */
const batches: { version: string; pieces: string[] }[] = [
  {
    version: "0.6.0",
    pieces: ["/primitives/dialog-host", "/primitives/line-chart", "/primitives/waterfall-chart", "/primitives/candlestick-chart", "/primitives/forecast-chart", "/primitives/live-chart", "/primitives/mini-charts", "/primitives/dumbbell-chart", "/primitives/rank-chart", "/primitives/bullet-chart", "/primitives/opinion-chart", "/primitives/sunburst-chart", "/primitives/chord-chart", "/primitives/clock-chart", "/primitives/heat-grid", "/primitives/cohort-chart", "/primitives/histogram", "/primitives/box-plot", "/primitives/bar-list", "/primitives/bar-segment", "/primitives/pie-chart"],
  },
  {
    version: "0.5.0",
    pieces: [
      "/primitives/bank-card", "/primitives/live-card-form", "/primitives/card-wallet", "/primitives/pay-sheet", "/primitives/express-checkout", "/primitives/tap-to-pay", "/primitives/voice-orb", "/primitives/dictation-bar", "/primitives/agent-plan", "/primitives/agent-crew", "/primitives/picture-maker", "/primitives/source-list", "/primitives/answer-actions", "/primitives/prompt-blanks", "/primitives/assistant-dock", "/primitives/sure-text", "/primitives/memory-list", "/primitives/tone-pad",
      "/primitives/loupe", "/primitives/contact-sheet", "/primitives/light-table", "/primitives/photo-mobile", "/primitives/photo-cube", "/primitives/broken-pane", "/primitives/candle", "/primitives/snake-game", "/primitives/jelly-text", "/primitives/sundial-text",
      "/primitives/away-status", "/primitives/contrast-check", "/primitives/reading-settings", "/primitives/zoom-control", "/primitives/page-range", "/primitives/sort-builder", "/primitives/slug-input", "/primitives/coupon-input",
      "/primitives/history-steps", "/primitives/rsvp", "/primitives/zip-reveal", "/primitives/matchbox", "/primitives/picture-reel", "/primitives/rotary-dial", "/primitives/abacus", "/primitives/typewriter",
      "/primitives/tear-pad", "/primitives/wax-seal", "/primitives/hourglass", "/primitives/sliding-puzzle", "/primitives/tippy-text", "/primitives/roller-text", "/primitives/kaleidoscope", "/primitives/spirograph",
      "/primitives/jellyfish", "/primitives/washing-line", "/primitives/dandelions", "/primitives/hot-air-balloons", "/primitives/toy-train", "/primitives/paper-sea", "/sections/type-tray", "/sections/paper-harbour",
      "/sections/make-a-wish", "/sections/eight-keys", "/sections/claw-machine", "/sections/ask-the-owl", "/sections/crossword", "/sections/shop-window", "/sections/missing-piece", "/sections/signpost",
      "/sections/lunch-box", "/sections/festival-lineup", "/sections/shirt-pocket", "/sections/laundry-day", "/sections/record-crate", "/sections/goal-thermometer", "/sections/weather-report", "/sections/photo-booth",
      "/sections/captains-log", "/sections/treasure-map",
      "/primitives/card-form", "/primitives/payment-methods", "/primitives/plan-usage", "/primitives/address-form", "/primitives/invite-people",
      "/primitives/share-dialog", "/primitives/role-permissions", "/primitives/api-keys", "/primitives/activity-log", "/primitives/repeat-picker",
      "/primitives/scatter-chart", "/primitives/radar-chart", "/primitives/treemap", "/primitives/world-map",
      "/primitives/condition-builder", "/primitives/column-mapper", "/primitives/opening-hours", "/primitives/duration-input", "/primitives/shortcut-recorder", "/primitives/unsaved-bar", "/primitives/session-timeout", "/primitives/signed-in-devices",
      "/primitives/knob", "/primitives/split-flap", "/primitives/pull-cord", "/primitives/prize-wheel", "/primitives/punch-card", "/primitives/polaroid", "/primitives/dice", "/primitives/magnet-words",
      "/primitives/dominoes", "/primitives/pin-art", "/primitives/pinwheels", "/primitives/iron-filings", "/primitives/marbles", "/primitives/sand-garden", "/primitives/fireflies", "/primitives/night-windows", "/primitives/neon-sign", "/primitives/cut-letters", "/primitives/snow-globe", "/primitives/newtons-cradle", "/primitives/flip-book", "/primitives/shredder",
      "/primitives/variant-picker", "/primitives/price-range", "/primitives/tip-picker", "/primitives/return-picker", "/primitives/delivery-cutoff", "/primitives/meeting-planner", "/primitives/budget-split", "/primitives/photo-pins", "/primitives/find-replace", "/primitives/unit-input", "/primitives/combo-lock", "/primitives/egg-timer", "/primitives/beat-maker", "/primitives/pixel-pad", "/primitives/bubble-wrap", "/primitives/magic-ball",
      "/sections/radio-dial", "/sections/elevator-ride", "/sections/element-table", "/sections/trophy-shelf", "/sections/slide-projector", "/sections/parking-meter", "/sections/egg-carton", "/sections/cinema-sign",
      "/sections/window-blinds", "/sections/safety-card", "/sections/museum-wall", "/sections/answering-machine", "/sections/scoreboard", "/sections/bookshelf", "/sections/tasting-menu", "/sections/lost-property",
      "/sections/departure-board", "/sections/torch-light", "/sections/day-dial", "/sections/front-page", "/sections/switchboard", "/sections/recipe-card",
      "/sections/exploded-view", "/sections/metro-map", "/sections/kitchen-scales", "/sections/guest-book", "/sections/passport-stamps", "/sections/case-file",
      "/sections/tree-rings", "/sections/name-badges", "/sections/help-wanted", "/sections/paint-chips", "/sections/vending-machine", "/sections/world-clock",
      "/sections/desk-calendar", "/sections/front-desk", "/sections/message-bottle", "/sections/curtain-call", "/sections/index-footer", "/sections/street-footer",
    ],
  },
  {
    version: "0.4.0",
    pieces: [
      "/primitives/whats-new", "/primitives/feedback-button", "/primitives/score-survey", "/primitives/scratch-card", "/primitives/gift-card",
      "/primitives/rainfall", "/primitives/meadow", "/primitives/paper-planes", "/primitives/koi-pond",
      "/primitives/stained-glass", "/primitives/sequins", "/primitives/linocut", "/primitives/watercolor",
      "/primitives/harp-strings", "/primitives/skyline", "/primitives/circuit", "/primitives/blueprint",
      "/primitives/silk", "/primitives/brushed-metal", "/primitives/letterpress", "/primitives/carbon-weave", "/primitives/crackle-glaze", "/primitives/airbrush", "/primitives/guilloche", "/primitives/pool-light",
      "/emails/confirm-email", "/emails/new-sign-in", "/emails/invoice", "/emails/payment-failed", "/emails/refund", "/emails/trial-ending", "/emails/plan-cancelled", "/emails/left-in-cart", "/emails/event", "/emails/product-update", "/emails/weekly-report", "/emails/how-did-it-go",
      "/emails/on-its-way", "/emails/booking", "/emails/sign-in-code", "/emails/newsletter",
    ],
  },
  {
    version: "0.3.0",
    pieces: [
      "/primitives/waitlist",
      "/primitives/upgrade-prompt",
      "/primitives/trial-banner",
      "/primitives/referral-card",
      "/primitives/cancel-flow",
      "/primitives/savings-calculator",
    ],
  },
];

/** Whole pages that are new. Take them out with the release after. */
const newPages = ["/helpers", "/guides", "/figma"];

const newest = new Set([...(batches[0]?.pieces ?? []), ...newPages]);

/** Takes the piece's page, e.g. "/primitives/waitlist", "/sections/…", "/ui/…" or "/templates/…". */
export const isNew = (href: string) => newest.has(href);
export const newPieces = [...newest];
