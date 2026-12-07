import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Spinner } from "@yaykit/ui";

const meta = {
  title: "Actions/Button",
  component: Button,
  args: { children: "Say yay", variant: "solid", size: "md", tilt: "left", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["solid", "sunny", "mint", "paper", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "icon"] },
    tilt: { control: "inline-radio", options: ["left", "right", "none"] },
    asChild: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button {...args} variant="solid">Solid</Button>
      <Button {...args} variant="sunny">Sunny</Button>
      <Button {...args} variant="mint">Mint</Button>
      <Button {...args} variant="paper">Paper</Button>
      <Button {...args} variant="ghost">Ghost</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
      <Button {...args} size="icon" aria-label="Favourite">★</Button>
    </div>
  ),
};

export const Loading: Story = {
  args: { disabled: true, "aria-busy": true },
  render: (args) => (
    <Button {...args}>
      <Spinner size="sm" label="Saving" />
      Saving…
    </Button>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

export const AsLink: Story = {
  name: "As a link (asChild)",
  render: (args) => (
    <Button {...args} asChild>
      <a href="#docs">Read the docs</a>
    </Button>
  ),
};
