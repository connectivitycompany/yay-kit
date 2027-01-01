---
name: yay-design
description: Give a page or app a clear look of its own, with colours, type, spacing and one memorable idea, before building it. Use when someone wants a new page designed, says a screen looks generic, plain or "like AI made it", or asks for a redesign.
---

# Yay Design

Decide how it should look before writing code. Most generic pages come from skipping that step.

## 1. Start with what's there

Look for an existing design first: colour variables, a theme file, fonts, a logo, other pages. If there is one, work inside it and make it better. Don't bring a new look to one page of a finished product.

Then answer three questions from the project. Ask the person only if you can't tell:

- Who is this for, and what did they come to do?
- What are the real words, pictures and numbers? Use those. Don't make up customers, reviews or figures.
- What should someone remember an hour later?

## 2. Write the direction down

Write these five lines and show them before you build:

- **Idea:** one sentence that only fits this project. "A menu board at a busy bakery", not "clean and modern".
- **Colour:** one background, one text colour, one strong colour, and where the strong one is allowed. Add a second accent only if it has a job.
- **Type:** one font with character for headings, one that's easy to read for the rest. Two are enough.
- **Shape:** one corner size, one border or shadow style, one spacing step, such as 8 px.
- **The one thing:** the single part that gets extra care. Everything around it stays quiet.

## 3. Check it against the usual suspects

If your plan has the first or second of these, or any three, go back to the idea:

- a purple or blue gradient, or glowing blobs
- a cream background with a serif headline and a rust or terracotta accent
- a centred headline with two buttons, then three equal cards with icons
- a small label in capitals above every heading
- everything in a rounded box with a thin border
- emoji used as icons
- a headline that would fit any other company

None of them is forbidden. Each one needs a reason that comes from this project.

## 4. Build it

- Put colours, fonts, corners and spacing in variables first. Write no loose colour values in the page.
- Set sizes from a short scale. Make the step from heading to text big enough to see from a distance.
- Put more space between groups than inside them. Uneven gaps look like mistakes.
- Keep lines of text around 45 to 75 characters. Line up edges.
- Design dark mode as its own set of colours, if the project has one. Don't just flip the light one.
- Motion is for one moment, not for every block that scrolls by. Respect `prefers-reduced-motion`.
- Keep text contrast at 4.5:1 or more, and 3:1 for big text and the edges of controls.

If the project uses `@yaykit/ui`, use its pieces and colours before drawing your own: `npx -y @yaykit/mcp search <words>`.

## 5. Look at it

Open it in a browser at 390 and 1280 px wide, and in dark mode if there is one. Then ask:

- Squint. Is the most important thing still the first thing you see?
- Cover the logo. Could this be anybody's page?
- Take one decoration away. Is it better? Then leave it out.

Fix what you find and look again.

**Can't open a browser?** Say so, and read your CSS once more for what usually goes wrong:

- Something large, turned or placed past the edge makes the page scroll sideways. Give its section `overflow: clip`, and size it with `min()` or `clamp()`.
- Nothing is wider than a 320 px screen: fixed widths, long words, grids that never become one column.
- Text that sits over a picture or a shape is still readable at every width.

Finish with the five lines from step 2, what you changed, and anything that still needs a real picture or text.
