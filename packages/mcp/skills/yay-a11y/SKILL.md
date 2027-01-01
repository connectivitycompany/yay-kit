---
name: yay-a11y
description: Make a page work with a keyboard, a screen reader, zoom and low vision, following WCAG 2.2 AA. Use when someone asks about accessibility, a11y, WCAG, screen readers, keyboard use, focus, labels or contrast, or before a public launch.
---

# Yay A11y

A tool finds some of the problems. Using the page finds the rest. Do both.

## 1. Run a tool

Run axe or the checker the project already has, in light and dark mode, also with menus and dialogs open. Fix real causes. Don't silence a rule, and don't add `aria-hidden` to make a warning go away.

## 2. Put the mouse away

With only Tab, Shift+Tab, Enter, Space, Escape and the arrows:

- You can reach and use everything, in the order you read it.
- You can always see where you are. The focus mark has clear contrast and isn't hidden under a sticky bar.
- A dialog takes the focus, keeps it, closes with Escape, and gives the focus back to what opened it.
- You never get stuck, and hidden things can't be focused.
- Anything you can drag also works without dragging.

## 3. Listen to it

Read the accessibility tree, or use a screen reader:

- One `h1`, and headings that don't skip levels. Landmarks such as `main` and `nav`.
- Every button and link has a name that makes sense alone. "Delete invoice 204", not "Delete" twenty times.
- Every field has a real label. A placeholder is not a label. Hints and errors are linked with `aria-describedby`.
- Pictures say what matters. Decorative ones have `alt=""`.
- What changes without a page load is announced: results, errors, "Saved". Use `role="status"`, and `role="alert"` only when it's urgent.

## 4. Look at it

- Text has 4.5:1 contrast, or 3:1 when it's large. Icons, field edges and focus marks have 3:1. Measure, don't guess.
- Colour is never the only sign. Add a word, an icon or a shape.
- At 200% zoom everything still works. At 320 px wide nothing scrolls sideways, except things like tables and maps.
- Press targets are at least 24 by 24 px. Aim for 44.
- With reduced motion turned on, big movement stops. Anything that moves by itself for more than 5 seconds can be paused.

## Fixing

1. **Use the right element first.** `<button>`, `<a href>`, `<label>`, `<dialog>` and `<details>` bring most of this for free. Reach for ARIA only when no element fits.
2. If you do build a custom control, follow the keyboard pattern in the ARIA Authoring Practices for all of it, not half.
3. Keep the look. Nearly all of this can be fixed without changing the design. If a colour has to change, move it as little as needed.
4. Run the tool again, and do the keyboard pass again.

## Report

Worst first: who can't do what, where, and the fix. Say what you tested and what you didn't, for example "not tried with a real screen reader".

Never call a page "fully accessible" or "compliant" because a tool shows no errors.
