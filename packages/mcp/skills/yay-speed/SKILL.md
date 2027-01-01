---
name: yay-speed
description: Find what makes a web page or app slow, fix the biggest cause first, and prove it with numbers before and after. Use when someone says a page is slow, heavy or janky, mentions Lighthouse, Core Web Vitals, LCP, INP, CLS or bundle size, or wants a speed check.
---

# Yay Speed

Measure, fix one thing, measure again. Never guess.

## 1. Measure

- Test a production build. A development server is always slow.
- Use the page people complain about, at a phone width, with a slowed-down processor and network.
- Run it three to five times and take the middle number. One run can be luck.
- If there are numbers from real visitors, trust them over your own test.

Write down the starting point:

| What | Good |
| --- | --- |
| Main content shows (LCP) | 2.5 s or less |
| Answers a press (INP) | 200 ms or less |
| Page doesn't jump (CLS) | 0.1 or less |

Also note the size of the JavaScript, the size of the pictures, and how long the server takes to answer.

## 2. Find the one big cause

Start with the worst number:

**Shows late**
- Slow server: a query without an index, queries one after another, nothing cached.
- The main picture is too large, loads lazily, or is only found after the JavaScript runs.
- Fonts or styles from another site hold everything up.

**Reacts late**
- Too much JavaScript at the start. Look at what's in the bundle before removing anything.
- One press redraws the whole page, or does heavy work before showing anything.
- Long lists drawn in full.
- Ads, chat and tracking scripts.

**Jumps**
- Pictures, ads and embeds without a width and height.
- A late banner that pushes the page down.
- A web font much wider or narrower than its stand-in.

## 3. Fix in this order

1. **Remove it.** The fastest code is the code that isn't sent.
2. **Make it smaller.** The right picture size, AVIF or WebP, only the font weights in use.
3. **Do it later.** Load what's off screen or behind a click when it's needed.
4. **Do it once.** Cache what doesn't change, and say when it expires.
5. **Do it at the same time.** Requests that don't need each other can run together.
6. **Make it cheaper.** Only now, tune the code itself.

Never load the main picture lazily. Animate `transform` and `opacity`, not `width` or `top`. Add `memo` and friends only where a measurement shows they help.

## 4. Prove it

Measure again in the same way after every fix. Keep it if the number moved. Undo it if it didn't, even if it felt clever.

Finish with a small table: what you changed, before, after. Say how you measured and that real visitors may see other numbers. List what's left, biggest win first.

## Rules

- Don't remove a feature, lower quality people can see, or hurt accessibility for a better score.
- Be careful with caches: never share one person's data with another.
- A perfect Lighthouse score isn't the goal. A page that feels quick is.
