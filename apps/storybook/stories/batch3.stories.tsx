import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  EmptyState,
  Kbd,
  KbdGroup,
  Pagination,
  Progress,
  Separator,
  Slider,
  Tag,
} from "@yaykit/ui";

const meta = {
  title: "Batch 3/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col gap-6"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AccordionStory: Story = {
  name: "Accordion",
  render: () => (
    <Accordion type="single" collapsible defaultValue="a">
      <AccordionItem value="a">
        <AccordionTrigger>Do the stickers really stick?</AccordionTrigger>
        <AccordionContent>Yes — to laptops, bottles and notebooks.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Are they waterproof?</AccordionTrigger>
        <AccordionContent>The vinyl ones are.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="c" disabled>
        <AccordionTrigger>Disabled section</AccordionTrigger>
        <AccordionContent>Hidden.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Alerts: Story = {
  render: () => (
    <>
      {(["info", "success", "warning", "danger"] as const).map((tone) => (
        <Alert key={tone} tone={tone}>
          <AlertTitle className="capitalize">{tone}</AlertTitle>
          <AlertDescription>A paper note held on with {tone} tape.</AlertDescription>
        </Alert>
      ))}
    </>
  ),
};

export const ProgressStory: Story = {
  name: "Progress",
  render: () => (
    <>
      <Progress aria-label="Mint" value={70} size="lg" />
      <Progress aria-label="Sunny" value={45} tone="sunny" />
      <Progress aria-label="Tomato" value={20} tone="primary" size="sm" />
      <Progress aria-label="Indeterminate" value={null} />
    </>
  ),
};

export const SliderStory: Story = {
  name: "Slider",
  render: () => (
    <>
      <Slider defaultValue={[40]} aria-label="Volume" />
      <Slider defaultValue={[20, 70]} thumbLabels={["Minimum", "Maximum"]} />
      <Slider defaultValue={[30]} aria-label="Disabled" disabled />
    </>
  ),
};

export const BreadcrumbStory: Story = {
  name: "Breadcrumb",
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Smug cat</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

const PaginationDemo = () => {
  const [page, setPage] = useState(7);
  return <Pagination count={20} page={page} onPageChange={setPage} />;
};

export const PaginationStory: Story = { name: "Pagination", render: () => <PaginationDemo /> };

export const SeparatorKbdTag: Story = {
  name: "Separator, Kbd, Tag",
  render: () => (
    <>
      <Separator />
      <Separator label="or" />
      <Separator scissors />
      <div className="flex items-center gap-3">
        <Kbd>Esc</Kbd>
        <KbdGroup><Kbd>⌘</Kbd>+<Kbd>K</Kbd></KbdGroup>
      </div>
      <div className="flex flex-wrap gap-2">
        <Tag tone="sunny" onRemove={() => {}}>vinyl</Tag>
        <Tag tone="mint">matte</Tag>
        <Tag tone="sky" size="sm">small</Tag>
      </div>
    </>
  ),
};

export const EmptyStateStory: Story = {
  name: "Empty State",
  render: () => (
    <EmptyState title="No sticker packs yet" description="Make your first pack and it’ll show up here." actions={<Button>New pack</Button>} />
  ),
};
