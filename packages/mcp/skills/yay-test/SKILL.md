---
name: yay-test
description: Write tests that catch real bugs and survive a refactor, choosing between unit, integration and end-to-end, and fix flaky ones. Use when someone asks for tests, wants to know what to test, fixes a bug, has a flaky or slow test suite, or asks about coverage.
---

# Yay Test

A good test fails when the product breaks, and only then.

## 1. Look first

Find the test tools, the commands and a few existing tests. Use the same tools and style. Run the tests before you start, and say if something already fails.

## 2. Choose what to test

Ask: what would hurt most if it broke, and what breaks most easily? Start with money, sign-in, data that can be lost, and rules with many cases. Skip code that only passes things on, and things the library or the types already check.

| Test | For | How many |
| --- | --- | --- |
| **Unit** | Rules and sums: prices, dates, permissions, parsing | Many, they're quick |
| **Integration** | Parts working together: a form with its checks, a route with its database | Most of your effort |
| **End-to-end** | The few journeys the business needs: sign up, buy, get back in | A handful |

Use the smallest kind that would still catch the bug.

## 3. Write it

- The name says what someone gets: "keeps the cart after signing in", not "cart test 2".
- Three parts: set up, do one thing, check the result.
- Use it like a person would. Find a button by its name, type, press, and read what's on the screen. Don't check state, private functions or class names.
- Cover the edges: nothing, one, many, the limit and one past it, wrong input, no network, two presses in a row.
- Fake only what you don't own or can't control: the payment service, the clock, chance. If everything is fake, you're testing the fakes.
- Each test makes its own data and can run alone, in any order.
- Write expected values by hand. Don't work them out with the code you're testing.
- Keep snapshots small, or don't use them. Nobody reads a big one.

## 4. Make sure it can fail

Break the code on purpose and watch the test go red. Then put the code back. A test you've never seen fail proves nothing.

**Fixing a bug?** Write the test first. See it fail for the right reason, fix the bug, see it pass. Keep the test.

## 5. Flaky tests

Don't add a retry or a longer wait. Find out what it depends on:

- **Time:** wait for what you expect to see, never for a number of seconds. Set the clock yourself.
- **Order:** data left over from another test.
- **Outside:** a real network, a time zone, a random value.

Run it 20 times after the fix. If you can't fix it now, switch it off with a note that says why. A test nobody trusts is worse than none.

## 6. Coverage

Coverage shows what was never run. It doesn't show what was checked. Use it to find a forgotten branch in code that matters. Don't write empty tests to reach a number.

## Before you finish

Run the whole suite. Say what's covered now, which bug each new test would catch, and what you left out on purpose. Never delete a test, loosen it or skip it just to get a green result. If a test is wrong, say so and explain.
