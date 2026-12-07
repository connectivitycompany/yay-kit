import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  ButtonGroup,
  CloseButton,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  NumberInput,
  PasswordInput,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@yaykit/ui";

const meta = {
  title: "Batch 4/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-xl flex-col items-start gap-6"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Toggles: Story = {
  render: () => (
    <>
      <div className="flex gap-2">
        <Toggle aria-label="Bold" defaultPressed size="icon">B</Toggle>
        <Toggle aria-label="Italic" size="icon">I</Toggle>
        <Toggle>Save</Toggle>
      </div>
      <ToggleGroup type="single" defaultValue="c" aria-label="Alignment">
        <ToggleGroupItem value="l">Left</ToggleGroupItem>
        <ToggleGroupItem value="c">Center</ToggleGroupItem>
        <ToggleGroupItem value="r">Right</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" orientation="vertical" aria-label="Finishes" size="sm">
        <ToggleGroupItem value="m">Matte</ToggleGroupItem>
        <ToggleGroupItem value="g">Glossy</ToggleGroupItem>
      </ToggleGroup>
    </>
  ),
};

export const Groups: Story = {
  name: "Button Group & Close Button",
  render: () => (
    <>
      <ButtonGroup aria-label="Zoom">
        <Button variant="paper">−</Button>
        <Button variant="paper">100%</Button>
        <Button variant="paper">+</Button>
      </ButtonGroup>
      <div className="flex items-center gap-3">
        <CloseButton />
        <CloseButton variant="paper" size="sm" />
        <CloseButton variant="ghost" size="lg" />
      </div>
    </>
  ),
};

export const Inputs: Story = {
  name: "Number & Password Input",
  render: () => (
    <>
      <Field label="Quantity" hint="1–10">
        <NumberInput defaultValue={2} min={1} max={10} />
      </Field>
      <Field label="Price">
        <NumberInput defaultValue={4.5} step={0.5} formatOptions={{ style: "currency", currency: "EUR" }} />
      </Field>
      <Field label="Password">
        <PasswordInput defaultValue="stickers4ever" />
      </Field>
    </>
  ),
};

export const Overlays: Story = {
  name: "Hover Card, Alert Dialog, Drawer, Collapsible",
  render: () => (
    <>
      <HoverCard openDelay={200}>
        <HoverCardTrigger href="#ani" className="font-bold underline">@ani</HoverCardTrigger>
        <HoverCardContent>Ani draws smug cats.</HoverCardContent>
      </HoverCard>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Delete pack</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete “Summer”?</AlertDialogTitle>
          <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="paper">Open drawer</Button>
        </DrawerTrigger>
        <DrawerContent side="bottom">
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>From the bottom, with a pull tab.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button variant="ghost">Toggle details</Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">Here are the details.</CollapsibleContent>
      </Collapsible>
    </>
  ),
};
