See your own pieces side by side, in light and dark. This is for a Vite project that already follows the [Vite guide](/guides/vite), so Storybook picks up Tailwind CSS from `vite.config.ts`.

## Add Storybook

```bash
npm create storybook@latest
```

## Load the styles and a theme button

Your app's CSS file has everything, so import that one. The toolbar gets a button that switches `data-theme`.

```tsx .storybook/preview.tsx
import type { Preview } from "@storybook/react-vite";
import { DialogHost, Toaster } from "@yaykit/ui";
import "../src/index.css";

const preview: Preview = {
  globalTypes: {
    theme: { toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true } },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (Story, { globals }) => {
      // on <html>, so menus and dialogs get it too
      document.documentElement.dataset.theme = globals.theme;
      return (
        <>
          <Story />
          <Toaster />
          <DialogHost />
        </>
      );
    },
  ],
};

export default preview;
```

If the installer made `.storybook/preview.ts`, delete it. There can only be one.

## Write a story

```tsx src/SaveButton.stories.tsx
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@yaykit/ui";

const meta: Meta<typeof Button> = { title: "Save button", component: Button, args: { children: "Save" } };

export default meta;

export const Ready: StoryObj<typeof Button> = {};
export const Busy: StoryObj<typeof Button> = { args: { disabled: true, children: "Saving…" } };
```
