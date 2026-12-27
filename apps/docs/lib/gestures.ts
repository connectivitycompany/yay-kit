/**
 * How each primitive is used, so the album can be browsed by gesture
 * (the way Bencho groups micro-interactions). A primitive can have several.
 */
export type Gesture = "hover" | "press" | "drag" | "slide" | "swipe" | "type" | "select" | "scroll" | "loading";

export const gestureLabels: Record<Gesture, string> = {
  hover: "Hover",
  press: "Press",
  drag: "Drag",
  slide: "Slide",
  swipe: "Swipe",
  type: "Type",
  select: "Select",
  scroll: "Scroll",
  loading: "Loading",
};

const g: Record<Gesture, string[]> = {
  hover: ["tooltip-group", "link-preview", "tilt-card", "bento-card", "tooltip", "hover-card", "holo-card", "magnetic", "dock", "image-accordion", "eye-tracker", "peel-button", "cutting-mat", "particles", "sticker", "hover-members", "roll-link", "cursor-trail", "citation", "glide-highlight", "fill-button", "flip-button", "shine", "hover-zoom", "cursor-label", "animated-icon", "starfield", "topography", "rainfall", "meadow", "paper-planes", "koi-pond", "harp-strings", "skyline", "circuit", "blueprint", "silk", "brushed-metal", "letterpress", "carbon-weave", "crackle-glaze", "airbrush", "guilloche", "pool-light", "stained-glass", "sequins", "linocut", "watercolor", "glyph-field", "hex-grid", "tunnel", "paint-blobs", "crumpled-foil", "marbling", "misprint", "satin-stitch", "glitter", "lenticular", "terrazzo", "ink-pull", "shader"],
  press: ["harp-strings", "skyline", "circuit", "blueprint", "rainfall", "meadow", "paper-planes", "koi-pond", "whats-new", "feedback-button", "particle-burst", "swap-text", "slide-tabs", "quantity-stepper", "cart-summary", "inline-suggestion", "response-panel", "source-passage", "token-meter", "pin-map", "track-list", "transaction-list", "log-viewer", "order-ticket", "upvote-button", "upload-queue", "diff-viewer", "tour", "checkbox-matrix", "call-controls", "message-row", "approval-card", "gantt-chart", "expense-split", "contact-card", "comment-thread", "notification-center", "cookie-consent", "ingredient-list", "habit-grid", "post-card", "audio-player", "onboarding-checklist", "button", "icon-button", "toggle", "toggle-group", "clipboard", "confetti", "like-button", "emoji-reactions", "hold-to-confirm", "generate-button", "flip-card", "checkbox", "switch", "rating", "peel-button", "download-trigger", "speed-dial", "stamp", "morph-icon", "theme-switch", "floating-help-button", "expandable-tabs", "citation", "knockout-bracket", "dynamic-island", "ripple-button", "click-spark", "pinned-list", "theme-wipe", "repo-stars", "fireworks"],
  drag: ["scratch-card", "image-cropper", "whiteboard", "event-calendar", "sortable-list", "kanban", "card-stack", "image-compare", "floating-panel", "resizable", "signature-pad", "file-upload", "time-scrubber", "slide-to-confirm", "bottom-sheet", "floating-help-button", "infinite-canvas", "coverflow", "spring-toy"],
  slide: ["savings-calculator", "audio-player", "slider", "mood-slider", "slide-to-confirm", "time-scrubber", "carousel", "image-compare", "swap-panel", "video-player", "coverflow"],
  swipe: ["story-viewer", "post-card", "swipe-actions", "card-stack", "carousel", "toast", "drawer", "todo-tower", "bottom-sheet", "coverflow"],
  type: ["multi-select", "feedback-button", "gift-card", "waitlist", "cancel-flow", "login-form", "two-factor-setup", "password-strength", "json-viewer", "amount-input", "data-grid", "block-editor", "mention-composer", "line-items-editor", "comment-thread", "input", "textarea", "number-input", "password-input", "pin-input", "tags-input", "combobox", "command", "editable", "rich-text-editor", "prompt-input", "context-meter", "phone-input", "date-input", "time-picker", "label-text", "signature-pad", "power-search", "smooth-caret-input", "auto-fit-input", "date-time-input"],
  select: ["score-survey", "gift-card", "cancel-flow", "pricing-table", "product-card", "filter-bar", "emoji-picker", "model-picker", "workspace-switcher", "plan-picker", "review-summary", "lesson-list", "quiz", "item-options", "poll", "seat-picker", "booking-picker", "select", "native-select", "radio-group", "radio-card", "checkbox-card", "segmented-control", "listbox", "tree-view", "date-picker", "date-range-picker", "calendar", "time-slot-picker", "color-picker", "color-swatch", "transfer-list", "emoji-reactions", "suggestion-chips", "dropdown-menu", "menubar", "context-menu", "tabs", "expandable-tabs", "overflow-list", "outline", "power-search"],
  scroll: ["count-up", "number-wheel", "split-text", "reveal", "parallax", "scroll-progress", "scroll-story", "sticker-bomb", "device-scroll", "media-expand", "scroll-morph", "floating-navbar", "scroll-area", "marquee", "rolling-number", "slap-text", "word-swap", "outline", "progressive-blur", "highlighter-text", "scroll-fade", "typing-text"],
  loading: ["spinner", "skeleton", "progress", "progress-circle", "sticker-loader", "ascii-wave", "generate-button", "streaming-text", "thinking-panel", "label-text", "particles", "sticker-preloader", "dynamic-island", "shimmer-text", "dot-matrix"],
};

export const gesturesFor = (slug: string): Gesture[] => (Object.keys(g) as Gesture[]).filter((k) => g[k].includes(slug));
export const allGestures = Object.keys(g) as Gesture[];
