---
name: yay-types
description: Make TypeScript catch real mistakes, with strict settings, types that rule out impossible states, and checks on data from outside. Use when someone asks for better types, wants to remove any, types an API answer, turns on strict mode, writes a generic, or is stuck on a type error.
---

# Yay Types

Types are there to stop mistakes. If a type doesn't stop one, keep it simple or leave it out.

## 1. Look first

Read `tsconfig.json` and run the type check before you change anything, so you know which errors were already there. Find out how the project checks data now. Use that library. Don't add a second one.

## 2. Describe what can really happen

Let the type rule out what makes no sense:

```ts
// four fields that can disagree
type Payment = { loading: boolean; error?: string; receipt?: string; paid: boolean };

// only what can happen
type Payment =
  | { status: "sending" }
  | { status: "failed"; reason: string }
  | { status: "paid"; receipt: string };
```

- Make sure every case is handled. In the `default`, `value satisfies never` turns a forgotten case into an error.
- Write a type once and build the others from it, with `Pick`, `Omit`, `typeof` and `ReturnType`.
- A list of words, such as `"small" | "large"`, beats `string`. `as const` beats an `enum` in most projects.
- Use `?` only if it can really be missing. Don't make a field optional to get rid of an error.
- Let TypeScript work out local variables. Write the types on what others use: function inputs, exports and public results.

## 3. Check what comes from outside

A type is a promise, not a check. `await res.json() as User` checks nothing.

- Check at the door: API answers, forms, the URL, `localStorage`, environment variables, files, messages. Inside, trust the types.
- Write one schema and get the type from it, for example `type User = z.infer<typeof User>` in Zod.
- Start from `unknown`, not `any`.
- When the check fails, say what was wrong and where. Don't carry on with half the data.
- Is there an API description, such as OpenAPI or GraphQL? Generate the types. Don't type them by hand.

## 4. Ways out, from best to worst

1. Fix the type where it starts.
2. Narrow it with a real check: `if`, `in`, `typeof`, `instanceof`.
3. `satisfies`, to check a value and keep its exact type.
4. `as`, when you know more than TypeScript does. Say why in a comment.
5. `@ts-expect-error` with a reason. Not `@ts-ignore`, which stays silent once it's no longer needed.

`any`, `!` and `as unknown as` switch the check off. Count them before and after your work. The number shouldn't go up.

## 5. Generics

Use one when the type of the input decides the type of the output. If a type parameter shows up only once, you don't need it. If a colleague can't read it in ten seconds, write two simple types instead.

## Turning on strict mode

Turn on `strict`, then `noUncheckedIndexedAccess`. In a big project, go folder by folder and keep it green. An error you find is often a real bug: fix the code, not only the type.

## Before you finish

Run the type check on the whole project, and the tests. Say which mistakes can't happen any more, and list each `as` or `any` that's left, with the reason.
