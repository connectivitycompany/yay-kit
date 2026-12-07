import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AspectRatio,
  Badge,
  Center,
  Checkmark,
  DirectionProvider,
  Flex,
  Float,
  FormatByte,
  FormatNumber,
  Grid,
  Group,
  Button,
  LinkBox,
  LinkOverlay,
  LocaleProvider,
  Radiomark,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Slider,
  Stack,
  Switch,
  Theme,
  Wrap,
} from "@yaykit/ui";

const meta = {
  title: "Batch 9/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Layout: Story = {
  render: () => (
    <>
      <Stack separator gap={3} className="w-64"><span>One</span><span>Two</span><span>Three</span></Stack>
      <Grid minChildWidth="6rem" gap={3} className="w-full">{[1, 2, 3, 4, 5].map((n) => <Center key={n} className="h-16 rounded-[12px] border-2 border-edge bg-accent">{n}</Center>)}</Grid>
      <Wrap>{["a", "b", "c", "d"].map((x) => <Badge key={x}>{x}</Badge>)}</Wrap>
      <Group attached><Button variant="paper" tilt="none">A</Button><Button variant="paper" tilt="none">B</Button></Group>
      <div className="relative inline-block"><Button variant="paper">Inbox</Button><Float><Badge variant="tomato">3</Badge></Float></div>
      <div className="w-64"><AspectRatio ratio={16 / 9} className="rounded-[12px] bg-sky" /></div>
      <Flex gap={3}><Checkmark checked /><Radiomark checked /></Flex>
    </>
  ),
};

export const ResizableStory: Story = {
  name: "Resizable",
  render: () => (
    <div className="h-56 w-full overflow-hidden rounded-card border-2 border-edge">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={35} label="Left" className="p-3">Left</ResizablePanel>
        <ResizableHandle withGrip />
        <ResizablePanel className="p-3">Right</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const ThemesAndLocales: Story = {
  name: "Theme, Locale, Direction",
  render: () => (
    <>
      <Theme appearance="dark" className="rounded-card p-4"><Flex gap={3} align="center"><Switch defaultChecked aria-label="Dark switch" /> Dark scope</Flex></Theme>
      <LocaleProvider locale="de-DE"><FormatNumber value={1234.5} style="currency" currency="EUR" /> · <FormatByte value={1500000} /></LocaleProvider>
      <DirectionProvider dir="rtl" className="w-64"><Slider defaultValue={[30]} aria-label="RTL slider" /></DirectionProvider>
      <LinkBox className="rounded-card border-2 border-edge p-4"><LinkOverlay href="#x">Whole-card link</LinkOverlay></LinkBox>
    </>
  ),
};
