---
name: yay-clean
description: Tidy code without changing what it does, by removing dead and repeated code, untangling long functions and giving things clear names, in small safe steps. Use when someone asks to clean up, simplify or refactor code, remove unused code, or says a file has become hard to read.
---

# Yay Clean

Same behaviour, less code. If someone could notice a difference, it isn't cleaning.

## 1. Make it safe

- Stay inside what was asked for: this file, this folder, this change. Note other messes, but leave them.
- Check that the working tree has no unsaved changes of someone else's. If it has, don't touch those files without asking.
- Run the tests, types and linter first. If something already fails, say so before you start.
- No tests for the part you're changing? Write a few that hold today's behaviour, or keep to changes that can't alter it.

## 2. Look for these

1. **Dead:** unused files, exports, options, variables and packages. Code that can never run. Code that is commented out.
2. **Repeated:** the same rule written in several places, where a change to one should change them all.
3. **Needless:** a wrapper that only passes things on, an option nobody sets, a check for something that can't happen, a package that does what the language now does.
4. **Tangled:** a long function with several jobs, deep nesting, a list of true/false arguments.
5. **Misleading:** names that say something else than the code does, comments that are out of date.

## 3. Prove it's dead before removing it

Search the whole project, not only imports. Also look at:

- names built from text, such as `import(name)` or `icons[key]`
- config files, routes, templates, scripts, tests and workflows
- anything a package exports for others. You can't see who uses it, so ask.
- saved data and old links that may still point to it

Not sure? Leave it and say why.

## 4. Change it in small steps

- One kind of change at a time, with the tests after each.
- Return early instead of nesting. Name things by what they're for.
- Join repeated code only if it's the same rule. Code that only looks alike may need to grow apart. Two copies are often fine.
- Keep comments that say *why*. Remove the ones that repeat the code.
- Follow the style of the project, even if you'd do it differently.
- Don't mix in new features, fixed bugs or new formatting. If you find a bug, report it separately.

Stop when the next change is a matter of taste. Shorter isn't better if it's harder to read.

## 5. Report

- What you removed, joined and renamed, and how many lines are gone.
- How you know it still works: which tests and checks ran, with their result.
- What you left alone on purpose, and any bug you came across.
