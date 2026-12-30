How to move to a newer version, and what to look at first.

## Update

Update the packages together. They're made for each other.

```bash
npm install @yaykit/ui@latest @yaykit/tokens@latest
```

The [changelog](/changelog) lists what's new in each release.

## What a version number means

YaYKit is still below 1.0. A new last number, such as 0.5.0 to 0.5.1, only fixes things. A new middle number brings new pieces, and may change an old one. When it does, the changelog says so. npm keeps you on the same middle number until you ask for more, so nothing changes behind your back.

## Coming from an older version

- **`tilt` on Button** no longer does anything. Your code still works; you can take the prop out.
- **yay-kit.vercel.app** is now yaykit.co. The old address keeps working for shadcn commands and MCP settings you already have.

## Code you copied

Code from the shadcn command, the command line or the site is yours, so an update doesn't touch it. To get a newer version, copy it again into a branch and compare.

## Something broke?

[Write to us](/support) with your old and new version, and the error text.
