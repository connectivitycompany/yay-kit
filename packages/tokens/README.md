# @yaykit/tokens

[![YaYKit: primitives that make people say yay](https://raw.githubusercontent.com/connectivitycompany/yay-kit/main/.github/assets/banner-light.png)](https://yay-kit.vercel.app)

**[Live demos](https://yay-kit.vercel.app)** · **[Get started](https://yay-kit.vercel.app/getting-started)** · **[Changelog](https://yay-kit.vercel.app/changelog)** · **[GitHub](https://github.com/connectivitycompany/yay-kit)**

The design tokens behind [YaYKit](https://yay-kit.vercel.app): colours, type, radii, shadows and
motion as CSS variables, plus the Tailwind CSS 4 theme built from them.

## Install

```bash
npm install @yaykit/tokens
```

## Use

```css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
```

This gives you the variables (`--yay-color-primary`, `--yay-shadow-sticker`…) and Tailwind
utilities made from them (`bg-primary`, `border-edge`, `shadow-sticker`, `rounded-sticker`,
`ease-pop`, `font-display`…).

| File | What it adds |
| --- | --- |
| `tokens.css` | Everything you need: light and dark colours, type, shape, motion. |
| `themes.css` | Optional palettes and shapes: set `data-palette="sage"` (or `rosewood`, `mono`, `black-white`, `cobalt`, `midnight`, `clinic`, `high-contrast`), and `data-style="calm"` for flat, straight shapes (or `block` for square corners with a hard shadow, `pebble` for very round, soft ones). Also seasons: `data-season="winter"` (or `spring`, `summer`, `autumn`, `launch`) brings its own colours and something that drifts behind the page. |
| `looks.css` | Optional complete styles: set `data-look="swiss"` (or `minimal`, `editorial`, `retro`, `pop-art`, `y2k`, `clay`, `cyberpunk`) for colours, fonts, corners, shadows and background together. Use it instead of a palette and a shape. The fonts to install are on the [Themes](https://yay-kit.vercel.app/themes) page. |
| `colors.css` | Optional colour ramps: 13 hues × 12 steps, as Tailwind classes (`bg-rosewood-600`) and variables (`--yay-rosewood-600`). |

Dark mode switches on with `data-theme="dark"` on `<html>` or any element. The docs site uses
`data-palette="sage" data-style="calm"`; browse and build palettes on the
[Themes](https://yay-kit.vercel.app/themes) and [Colors](https://yay-kit.vercel.app/colors) pages.

## Three layers

1. **Raw values:** colours and sizes such as `--yay-tomato-600`. Primitives never use them directly.
2. **Semantic:** roles such as `--yay-color-primary`, swapped per theme and palette.
3. **Details:** fine-tuning such as `--yay-edge-width` and `--yay-shadow-sticker`.

Change a semantic variable to re-theme the whole kit.

## License

MIT
