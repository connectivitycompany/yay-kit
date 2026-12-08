# @yaykit/tokens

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
| `themes.css` | Optional palettes: set `data-palette="riso"`, `pastel`, `night-market`, `mono`, `rosewood`, `spring`, `vivid` or `earth`. |
| `colors.css` | Optional colour ramps: 13 hues × 12 steps, as Tailwind classes (`bg-rosewood-600`) and variables (`--yay-rosewood-600`). |

Dark mode switches on with `data-theme="dark"` on `<html>` or any element.

## Three layers

1. **Primitives:** raw values such as `--yay-tomato-600`. Components never use them directly.
2. **Semantic:** roles such as `--yay-color-primary`, swapped per theme and palette.
3. **Component:** details such as `--yay-edge-width` and `--yay-shadow-sticker`.

Change a semantic variable to re-theme the whole kit.

## License

MIT
