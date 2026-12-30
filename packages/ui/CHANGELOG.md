# @yaykit/ui

## 0.6.0

### Minor Changes

- Helpers: more than 160 React hooks and small functions, imported from `@yaykit/ui` like everything else. Hooks for size and scroll, pointer and keys, state, storage, timing and the browser; functions for dates, prices, forms, color and text. Each has a live example on https://yaykit.co/helpers, and most can be copied on their own with the shadcn command.
- 155 more animated icons, 231 in all: arrows and controls, people, shopping, files, media, computers, weather, travel, home, health and play. Each one moves in its own way and works with `filled`, `playing` and `color`. The [icons page](https://yaykit.co/icons) sorts them into tabs, and its search knows other words too, so "delete" finds `trash`. A few older icons (pin, mic, info, user) no longer tip over as they move.
- Dialogs from code: put `<DialogHost />` in your layout once, then `await ask({ title: "Delete it?" })` or open your own with `openDialog`. Twenty charts: Line (gaps, smooth or stepped, a goal, last year as a dashed line), Waterfall, Candlestick, Forecast, Live, Mini Charts, Dumbbell, Rank, Bullet, Opinion, Sunburst, Chord, Clock, Heat Grid, Cohort, Histogram, Box Plot, Bar List, Bar Segment and Pie. `Chart` now draws numbers below zero. Three hooks: `useAsyncList`, `useControllableState` and `useUpdateEffect`.

  Dialogs inside a shadow root or an iframe now give focus back to the button that opened them.

### Patch Changes

- Long text stays inside. Buttons, badges, tabs, toggles, cards, menus and the rest now wrap a long label, or shorten it with "…", instead of running out of their box or making the page scroll sideways. With normal text they look as before. A `h-*` class of your own on a Button still sets its height.
- Color Picker: the tick on a chosen color is dark on mid-tones, where white was hard to see.

## 0.5.1

### Patch Changes

- YaYKit has a new home: https://yaykit.co. The links, the shadcn command, the MCP server and the command line now use it. The old address keeps working.

## 0.5.0

### Minor Changes

- Ten primitives for billing and teams: Card Form, Payment Methods, Plan Usage, Address Form, Invite People, Share Dialog, Role Permissions, API Keys, Activity Log and Repeat Picker. Four charts: Scatter Chart, Radar Chart, Treemap and World Map.

  Eight for apps and settings: Condition Builder, Column Mapper, Opening Hours, Duration Input, Shortcut Recorder, Unsaved Bar, Session Timeout and Signed-in Devices. Eight to play with: Knob, Split Flap, Pull Cord, Prize Wheel, Punch Card, Polaroid, Dice and Magnet Words.

  Five for shops: Variant Picker, Price Range, Tip Picker, Return Picker and Delivery Cutoff. Five for planning and editing: Meeting Planner, Budget Split, Photo Pins, Find & Replace and Unit Input. Six more toys: Combo Lock, Egg Timer, Beat Maker, Pixel Pad, Bubble Wrap and Magic Ball.

  Eight backgrounds to touch: Dominoes, Pin Art, Pinwheels, Iron Filings, Marbles, Sand Garden, Fireflies and Night Windows. Two kinds of lettering: Neon Sign and Cut Letters. Four desk toys: Snow Globe, Newton's Cradle, Flip Book and Shredder.

  Ten that save people time: Away Status, Contrast Check, Reading Settings, Zoom Control, Page Range, Sort Builder, Slug Input, Coupon Input, History Steps and RSVP. Ten objects: Zip Reveal, Matchbox, Picture Reel, Rotary Dial, Abacus, Typewriter, Tear Pad, Wax Seal, Hourglass and Sliding Puzzle.

  Eight more backgrounds: Kaleidoscope, Spirograph, Jellyfish, Washing Line, Dandelions, Hot-air Balloons, Toy Train and Paper Sea. Two more for lettering: Tippy Text and Roller Text.

  From the darkroom: Loupe, Contact Sheet, Light Table, Photo Mobile and Photo Cube for looking at pictures and picking them, then Broken Pane, Candle and Snake Game to play with, and Jelly Text and Sundial Text for headings.

  Payments get their own group, with six new primitives: Bank Card, Live Card Form (the card fills in while you type and turns over for the code), Card Wallet, Pay Sheet, Express Checkout and Tap to Pay. Card Form has a new `onDraft` that reports what's typed so far.

  AI gets its own group too, with twelve new primitives that work with any model: Voice Orb, Dictation Bar, Agent Plan, Agent Crew, Picture Maker, Source List, Answer Actions, Prompt Blanks, Assistant Dock, Sure Text, Memory List and Tone Pad.

  Safari: Incident Timeline no longer reports an error on load when the browser writes a date differently from the server.

  Everything that changes on hover, press or selection now fades instead of snapping. Your own `transition-*` classes still win.

  Gauge: the needle no longer sits on top of the number.

  Better: Opening Hours and Condition Builder use the kit's own time list and calendar, Card Form stops at the right number of digits, Swap Text stays in one piece while it changes, and Label Text has cleanly cut ends. The source you copy now uses arrow functions and React 19 patterns throughout.

  Search fields have their own clear cross, in your text colour, instead of the browser's blue one.

  Menus, dialogs, selects and pickers no longer leave a focus ring on their button after you use them with a mouse or finger. Keyboard users still see it, and it comes back with the next key press.

  Hover changes now fade over 0.3 seconds everywhere, and Flip Button turns over again instead of swapping its text at once.
- Works with the shadcn command: `npx shadcn@latest add https://yay-kit.vercel.app/r/button.json` copies any of the 500 primitives into a shadcn/ui project. The new `@yaykit/ui/shadcn.css` gives them that project's colours, corners and dark mode.

  Menus, popovers, selects, hover cards and pickers now close by themselves when the button they hang from leaves the page, for example when a resize swaps the header. Before, they jumped to the corner of the screen.

  The registry behind the MCP server and the command line now has the import line, examples and props of 84 newer primitives that were missing them.

## 0.4.0

### Minor Changes

- Five primitives for listening to customers and bringing them back: `WhatsNew`, `FeedbackButton`, `ScoreSurvey`, `ScratchCard` and `GiftCard` with `GiftCardForm`.

  Eight backgrounds: `HarpStrings`, `Skyline`, `Circuit`, `Blueprint`, `Rainfall`, `Meadow`, `PaperPlanes` and `KoiPond`.

  Twelve shaders: `Silk`, `BrushedMetal`, `Letterpress`, `CarbonWeave`, `CrackleGlaze`, `Airbrush`, `Guilloche`, `PoolLight`, `StainedGlass`, `Sequins`, `Linocut` and `Watercolor`.

## 0.3.0

### Minor Changes

- Five primitives for products that charge: `UpgradePrompt`, `TrialBanner`, `ReferralCard`, `CancelFlow` and `SavingsCalculator`.
- New `Waitlist`: an email form that turns into a ticket with your place in line, an invite link and rewards for bringing friends.

### Patch Changes

- Slider: the knob is easy to see in the Pebble shape on dark cards.

## 0.2.3

### Patch Changes

- The README lists the new `black-white` palette.

## 0.2.2

### Patch Changes

- The README covers the two new shapes and the current number of app screens.

## 0.2.1

### Patch Changes

- New READMEs with pictures, and everything the kit now includes.

## 0.2.0

### Minor Changes

- Nothing jumps on hover any more

  - Buttons, cards, toggles, checkboxes, sliders and round icon buttons keep still when you point at them; only their colour or shadow changes
  - Menus, selects and command lists mark the current row with a soft tint instead of a solid block, with a clear ring for keyboard users
  - `Button`: `tilt` no longer does anything and is deprecated. It is still accepted, so older code keeps working
- Links to other sites open in a new tab

  - `RepoStars` and `LinkPreview` open other sites in a new tab, and `RepoStars` says so to screen readers
  - `Markdown`: `externalLinksInNewTab` is now on by default. Pass `false` to keep links in the same tab
- Added 38 motion primitives, all without new dependencies and all still in calm mode:

  - Text: `TypingText`, `MorphText`, `ShimmerText`, `GradientText`, `HighlighterText`, `SwapText`, `SplitText`, `CountUp`, `NumberWheel`
  - Buttons: `RippleButton`, `FillButton`, `FlipButton`, `RepoStars`, `ThemeWipeButton` (and `themeWipe`)
  - Navigation and overlays: `SlideTabs`, `TooltipGroup`, `LinkPreview`
  - Effects: `AnimatedIcon` (76 icons, as lines or with a soft fill), `GlideHighlight`, `AutoHeight`, `ScrollFade`, `HoverZoom`, `PinnedList`, `Shine`, `ClickSpark`, `ParticleBurst`, `CursorLabel`, `DotMatrix`, `SpringToy`, `TiltCard`
  - Backgrounds: `PaintBlobs`, `GradientWash`, `Starfield`, `Topography`, `GlyphField`, `HexGrid`, `Fireworks`, `Tunnel`

  Improved existing ones:

  - `Reveal`: `blur`, `zoom`, `drop`, `slide-left` and `slide-right` effects
  - `PageTransition`: `effect` and `back`
  - `CodeBlock`: `typing`
  - `RollLink`: `by="line"`
  - `Pagination`: the current page's sticker travels to the next one
  - `Switch`: the thumb stretches while pressed
  - `PinInput`: typed characters pop in
  - `Carousel`: `scale` for a centred stage, `counter`, `orientation="vertical"`, and dots that follow the scroll
  - `BottomNavigation`: the sticker glides between tabs; `labels="active"` and `whileScrolling="hide" | "minimize"`
  - `Tooltip`: once one is open, the next one nearby shows at once; `TooltipProvider`'s delay now reaches the tooltips inside it
  - Menus: rows follow each other in
  - `ClipboardButton`: the tick is stamped on
- Removed `PeelReveal` and `ScrollMarquee` (use `Marquee` for drifting rows). `Sticker`'s `peel` now lifts without the folded corner. `StickerPreloader`'s percent sign is centred on the number.

  Fixed `NavigationMenu` panels being cut off when wider than the menu bar; they also stay inside the page near an edge.
- Added shaders, live WebGL backgrounds without new dependencies: `CrumpledFoil`, `Marbling`, `Misprint`, `SatinStitch`, `Glitter`, `Lenticular`, `Terrazzo`, `InkPull`, and `Shader` for your own GLSL. They use your theme's colours, pause off screen and stay still in calm mode.

### Patch Changes

- Fixes from an end-to-end pass in a real browser

  - Reduced motion is now respected by everything that opens and closes: dialogs, drawers, menus, tooltips, toasts, tabs, accordions and choice cards
  - `Carousel`: quick presses on Next no longer lose a slide, and slides with `scale` stop exactly in the middle
  - `InvoiceView`, `PricingTable`, `ComparisonTable`, `EventCalendar` and code inside `Markdown`, `ToolCallCard` and the log viewer can be scrolled with the keyboard when they don't fit
  - `Pagination` says "Previous", and `ProductCard`'s button is named "Add to cart: …", so voice control can press what it reads
  - `AsciiWave` no longer widens the page on phones
  - Command line: `--version`, and a clear message when there's no connection
  - `Slider`: the knob has a visible rim in the calm style
  - `ColorPicker`: no stray line of colour around the edge in the calm style

## 0.1.1

### Patch Changes

- 451b661: READMEs now match the docs site: all 10 palettes, the Calm style, how to match the site's Sage look, and setup for every AI assistant.
