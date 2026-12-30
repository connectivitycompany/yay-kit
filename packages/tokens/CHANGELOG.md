# @yaykit/tokens

## 0.4.1

### Patch Changes

- YaYKit has a new home: https://yaykit.co. The links, the shadcn command, the MCP server and the command line now use it. The old address keeps working.

## 0.4.0

### Minor Changes

- Eight complete styles in the new `@yaykit/tokens/looks.css`: Minimal, Swiss, Editorial, Retro, Pop Art, Y2K, Clay and Cyberpunk, each in light and dark. Set `data-look="swiss"` on `<html>` and the colours, fonts, corners, shadows and background change together. The MCP server's `get_theme` can return any of them.

  `--yay-duration-base` is now 300ms (it was 220ms), so hovers feel softer.

  Menus, dialogs and toasts look the same in every style, and in the Calm and Pebble shapes: a thin grey line and a soft neutral shadow.
- Four palettes: Cobalt, Midnight, Clinic and High Contrast, each in light and dark.

## 0.3.0

### Minor Changes

- A serious palette: `data-palette="black-white"` is only black, white and greys, in light and dark. One deep red is kept for errors and deleting.

## 0.2.0

### Minor Changes

- Seasons: put `data-season="winter"` (or `spring`, `summer`, `autumn`, `launch`) on `<html>` for its own light and dark colours, with something soft drifting behind the page.
- Two more shapes: `data-style="block"` for square corners, an ink outline and a hard shadow, and `data-style="pebble"` for very round, soft pieces. Both work with every palette and season.

## 0.1.3

### Patch Changes

- New READMEs with pictures, and everything the kit now includes.

## 0.1.2

### Patch Changes

- The README and comments use the same words as the docs site. No values changed.

## 0.1.1

### Patch Changes

- 451b661: READMEs now match the docs site: all 10 palettes, the Calm style, how to match the site's Sage look, and setup for every AI assistant.
