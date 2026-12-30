Three ways to make a primitive yours, from least to most work.

## Wrap it

Give your app its own button with the settings you always use. Everything else passes through.

```tsx SaveButton.tsx
import { Button, type ButtonProps } from "@yaykit/ui";

export const SaveButton = ({ children = "Save", ...props }: ButtonProps) => (
  <Button variant="mint" size="lg" {...props}>
    {children}
  </Button>
);
```

## Give its looks to something else

`asChild` puts the styles and behaviour on your own element. It takes exactly one child.

```tsx
<Button asChild>
  <a href="/pricing">See prices</a>
</Button>
```

It works for triggers too, so any button can open a dialog:

```tsx
<DialogTrigger asChild>
  <SaveButton>Open</SaveButton>
</DialogTrigger>
```

Your own element has to pass its props and `ref` on to a real HTML element, like `SaveButton` does. Otherwise the click goes nowhere.

## Add a variant of your own

`cn` joins classes, and the last one wins when two disagree.

```tsx PriceTag.tsx
import type { ComponentProps } from "react";
import { cn } from "@yaykit/ui";

const tones = {
  normal: "bg-surface text-fg",
  sale: "bg-danger text-on-danger",
};

interface PriceTagProps extends ComponentProps<"span"> {
  tone?: keyof typeof tones;
}

export const PriceTag = ({ tone = "normal", className, ...props }: PriceTagProps) => (
  <span className={cn("inline-flex rounded-sticker px-3 py-1 font-display font-bold tabular-nums", tones[tone], className)} {...props} />
);
```

## Let a parent control it, or not

Good inputs work with `value` and with `defaultValue`. [useControllableState](/helpers/use-controllable-state) gives yours the same.

## Own the code

When that's not enough, copy the source into your project and change anything. It's MIT licensed.

```bash
npx -y @yaykit/mcp add button
```

In a shadcn/ui project, use its own command instead. It's on every primitive's page. Copied code no longer updates with the package.
