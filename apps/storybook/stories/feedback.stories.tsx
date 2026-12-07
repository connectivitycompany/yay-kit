import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Skeleton, Spinner, toast } from "@yaykit/ui";

const meta = {
  title: "Feedback/Overview",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spinners: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Spinner size="sm" tone="muted" />
      <Spinner tone="primary" />
      <Spinner size="lg" />
    </div>
  ),
};

export const Skeletons: Story = {
  render: () => (
    <div className="flex max-w-sm items-center gap-4">
      <Skeleton className="size-14 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4 rounded-pill" />
        <Skeleton className="h-4 w-1/2 rounded-pill" />
      </div>
    </div>
  ),
};

export const Toasts: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button variant="paper" onClick={() => toast("Draft saved")}>Plain</Button>
      <Button
        variant="mint"
        onClick={() => toast.success("Yay! Pack published", { description: "12 stickers are live." })}
      >
        Success
      </Button>
      <Button variant="sunny" onClick={() => toast.sunny("New sticker unlocked")}>Sunny</Button>
      <Button
        onClick={() =>
          toast.danger("Upload failed", {
            description: "The file is bigger than 10 MB.",
            action: { label: "Try again", onClick: () => toast("Retrying…") },
          })
        }
      >
        Danger + action
      </Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>Dismiss all</Button>
    </div>
  ),
};
