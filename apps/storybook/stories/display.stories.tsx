import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@yaykit/ui";

const meta = {
  title: "Display/Overview",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Badges: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="tomato">Hot</Badge>
      <Badge variant="sunny">Beta</Badge>
      <Badge variant="mint">Shipped</Badge>
      <Badge variant="paper">Draft</Badge>
      <Badge variant="sunny" tilt="left">Tilt left</Badge>
      <Badge variant="mint" tilt="right">Tilt right</Badge>
    </div>
  ),
};

export const Cards: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-8 sm:grid-cols-3">
      {(["left", "none", "right"] as const).map((tilt) => (
        <Card key={tilt} tilt={tilt}>
          <CardHeader>
            <CardTitle>Tilt: {tilt}</CardTitle>
            <CardDescription>A paper sticker with a white die-cut edge.</CardDescription>
          </CardHeader>
          <CardContent>Card content goes here.</CardContent>
          <CardFooter>
            <Button size="sm">Action</Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};

export const InteractiveCard: Story = {
  name: "Card — interactive",
  render: () => (
    <Card interactive tilt="left" className="max-w-xs">
      <CardHeader>
        <CardTitle>
          <a href="#pack" className="outline-none after:absolute after:inset-0">
            Summer pack
          </a>
        </CardTitle>
        <CardDescription>The whole card is clickable and lifts on hover.</CardDescription>
      </CardHeader>
    </Card>
  ),
};

export const Avatars: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Avatar size="sm"><AvatarFallback tone="mint">SM</AvatarFallback></Avatar>
        <Avatar size="md"><AvatarFallback tone="sky">MD</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarFallback tone="tomato">LG</AvatarFallback></Avatar>
        <Avatar size="lg">
          <AvatarImage src="/does-not-exist.png" alt="Broken image falls back" />
          <AvatarFallback tone="berry">FB</AvatarFallback>
        </Avatar>
      </div>
      <AvatarGroup>
        {(["tomato", "sunny", "mint", "sky", "berry"] as const).map((tone, i) => (
          <Avatar key={tone}>
            <AvatarFallback tone={tone}>{String.fromCharCode(65 + i)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </div>
  ),
};
