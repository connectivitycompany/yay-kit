import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@yaykit/ui";

const meta = {
  title: "Navigation/Tabs",
  component: Tabs,
  args: { defaultValue: "design", orientation: "horizontal" },
  argTypes: { orientation: { control: "inline-radio", options: ["horizontal", "vertical"] } },
  render: (args) => (
    <Tabs {...args} className="w-[28rem] max-w-full">
      <TabsList aria-label="Pack sections">
        <TabsTrigger value="design">Design</TabsTrigger>
        <TabsTrigger value="print">Print</TabsTrigger>
        <TabsTrigger value="ship">Ship</TabsTrigger>
        <TabsTrigger value="archive" disabled>Archive</TabsTrigger>
      </TabsList>
      <TabsContent value="design">Draw the stickers and pick a finish.</TabsContent>
      <TabsContent value="print">Each sheet holds up to 24 stickers.</TabsContent>
      <TabsContent value="ship">Ships flat in a recycled envelope.</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {};
export const Vertical: Story = { args: { orientation: "vertical" } };
