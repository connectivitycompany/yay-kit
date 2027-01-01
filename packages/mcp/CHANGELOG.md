# @yaykit/mcp

## 0.5.0

### Minor Changes

- Twelve new skills for AI assistants that work with or without YaYKit: yay-design, yay-ui-ux, yay-a11y, yay-forms, yay-react, yay-next, yay-types, yay-clean, yay-review, yay-test, yay-security and yay-speed. `npx -y @yaykit/mcp skills` installs them all with the yaykit skill, and `skill yay-design` only the ones you name. `--dir` is now the folder that holds all skills, so each one gets its own folder inside it.

## 0.4.0

### Minor Changes

- Your assistant can find the new helpers: `search`, `suggest` and `browse` know them, and `get_helper` gives a hook or function with an example and its code. On the command line, `show useDebounce` and `add useDebounce` work too.

## 0.3.5

### Patch Changes

- YaYKit has a new home: https://yaykit.co. The links, the shadcn command, the MCP server and the command line now use it. The old address keeps working.

## 0.3.4

### Patch Changes

- Eight complete styles in the new `@yaykit/tokens/looks.css`: Minimal, Swiss, Editorial, Retro, Pop Art, Y2K, Clay and Cyberpunk, each in light and dark. Set `data-look="swiss"` on `<html>` and the colours, fonts, corners, shadows and background change together. The MCP server's `get_theme` can return any of them.

  `--yay-duration-base` is now 300ms (it was 220ms), so hovers feel softer.

  Menus, dialogs and toasts look the same in every style, and in the Calm and Pebble shapes: a thin grey line and a soft neutral shadow.
- Four palettes: Cobalt, Midnight, Clinic and High Contrast, each in light and dark.
- Works with the shadcn command: `npx shadcn@latest add https://yay-kit.vercel.app/r/button.json` copies any of the 500 primitives into a shadcn/ui project. The new `@yaykit/ui/shadcn.css` gives them that project's colours, corners and dark mode.

  Menus, popovers, selects, hover cards and pickers now close by themselves when the button they hang from leaves the page, for example when a resize swaps the header. Before, they jumped to the corner of the screen.

  The registry behind the MCP server and the command line now has the import line, examples and props of 84 newer primitives that were missing them.

## 0.3.3

### Patch Changes

- Knows the new `black-white` palette.

## 0.3.2

### Patch Changes

- The skill knows the new `block` and `pebble` shapes.

## 0.3.1

### Patch Changes

- New READMEs with pictures, and everything the kit now includes.

## 0.3.0

### Minor Changes

- Added a command line to the same package: `npx -y @yaykit/mcp add gauge` copies a primitive's source, `template` a whole site, and `search`, `list`, `show`, `setup` and `check` work without an AI assistant. `skill` installs a YaYKit skill for Claude Code. With no command it still starts the MCP server.
- Components are now called primitives: `get_component` is `get_primitive`, `get_component_source` is `get_primitive_source`, and the `component` kind in `search` and `browse` is `primitive`.

  Removed page blocks: the `get_block` tool and the `block` kind are gone. Use `get_template` or `get_primitive` instead.
- Added app screens: 12 working screens (savings, budget, sales, health, smart home, timetable, music, messages, shifts and more), each a single file to copy. Assistants get them with `get_screen`, and the command line copies them with `screen <slug>`.
- Added page sections: 16 parts of a page (openings, features, prices, questions, contact, footers), each a single file to copy. Assistants get them with `get_section`, and the command line copies them with `section <slug>`.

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

## 0.2.1

### Patch Changes

- 451b661: READMEs now match the docs site: all 10 palettes, the Calm style, how to match the site's Sage look, and setup for every AI assistant.
