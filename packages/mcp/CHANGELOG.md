# @yaykit/mcp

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
