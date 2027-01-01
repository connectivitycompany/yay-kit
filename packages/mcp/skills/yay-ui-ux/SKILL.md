---
name: yay-ui-ux
description: Check a screen or flow the way a first-time visitor would, then fix confusing steps, weak buttons, missing loading, empty and error states, and phone problems. Use when someone asks for a UX review, says a screen is confusing or hard to use, or wants best practices applied.
---

# Yay UI/UX

Use the screen to get something done. Then fix what got in the way.

## 1. Choose the job

Name the main thing a visitor comes to do here, such as "book a table for Friday". Do it from start to finish, in a browser if you can, on a phone width first. Write down every place where you stopped, guessed, waited or went back.

## 2. Go through the checks

**Clear**
- The title says where you are. The main button says what happens: "Book the table", not "Submit".
- There is one main action per screen. The others look quieter.
- Things that belong together sit together. Things that can be pressed look like it.

**Every state, not only the full one**
- **Empty:** says what will be here and how to start.
- **Loading:** shows after a short moment, keeps its size, and doesn't make the page jump.
- **Error:** says what went wrong and what to do now, next to where it happened. What was typed is still there.
- **Done:** says that it worked and what comes next.
- **Too much:** long names, 500 rows, no picture, a translation that is a third longer.

**Forgiving**
- Undo is better than "Are you sure?". Ask first only when it can't be undone, and name what will be lost.
- The back button, a reload and a shared link lead where people expect.
- A disabled button explains itself, or stays active and says what's missing.

**On a phone**
- Press targets are about 44 px, with room between them.
- Nothing scrolls sideways at 320 px. Text in fields is 16 px or more, so iPhones don't zoom in.
- Nothing needs a hover. Nothing important hides behind the keyboard or a sticky bar.

**Quick**
- A press shows something at once. Slow work shows that it's running.
- Don't ask for what you already know, and don't ask for what you don't need yet.

## 3. Put them in order

Sort by how many people it stops, not by how easy it is to fix:

1. **Stops people:** they can't finish.
2. **Slows people down:** they finish, but have to guess or repeat.
3. **Polish:** they'd hardly notice.

For each: what happens, who it hurts, the fix. One or two lines.

## 4. Fix

If you were asked to fix, start at the top of the list and keep the look of the product. Change the smallest thing that removes the problem. Then do the same job again from the start, and say what is better and what you couldn't test.

If you were only asked for a review, stop at the list.

## Rules

- These are checks, not laws. If the product has a good reason to differ, leave it and say why.
- Don't add steps, tours or tooltips to explain a confusing screen. Make the screen clearer.
- Never use tricks: no hidden costs, pre-ticked extras, fake countdowns or guilt in the "no" button. Flag them if you see them.
