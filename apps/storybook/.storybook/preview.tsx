import type { Decorator, Preview } from "@storybook/react-vite";
import { Toaster, TooltipProvider } from "@yaykit/ui";
import "./preview.css";

/** Sets data-theme on <html> from the toolbar, so portalled overlays get it too. */
const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme as string) ?? "light";
  document.documentElement.dataset.theme = theme;
  return (
    <TooltipProvider>
      <Story />
      <Toaster />
    </TooltipProvider>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "YaYKit theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light (cream paper)", icon: "sun" },
          { value: "dark", title: "Dark (night lid)", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: {
    layout: "centered",
    controls: { expanded: true, sort: "requiredFirst" },
    backgrounds: { disable: true },
    a11y: {
      // fail the a11y panel (and the test runner) on any violation
      test: "error",
    },
    options: {
      storySort: {
        order: ["Introduction", "Foundations", "Actions", "Forms", "Display", "Feedback", "Navigation", "Overlays"],
      },
    },
  },
  tags: ["autodocs"],
};

export default preview;
