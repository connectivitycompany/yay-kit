# @yaykit/ui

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
