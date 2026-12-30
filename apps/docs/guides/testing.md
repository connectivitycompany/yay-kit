How to test an app that uses YaYKit, with Vitest and Testing Library. Our own tests are set up the same way.

## Install

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

```ts vitest.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: { environment: "jsdom", setupFiles: ["./test/setup.ts"] },
});
```

## Fill in what jsdom lacks

jsdom is a browser without a screen. Menus, sliders and dialogs measure things it can't, so give it empty versions.

```ts test/setup.ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const element = window.HTMLElement.prototype;
element.scrollIntoView ??= () => {};
element.hasPointerCapture ??= () => false;
element.setPointerCapture ??= () => {};
element.releasePointerCapture ??= () => {};

window.matchMedia ??= (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});
```

## Test like a person

Find things by their role and name, the way a screen reader does. Classes and `data-slot` can change between versions; names are yours.

```tsx test/rename.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@yaykit/ui";

it("opens and closes the dialog", async () => {
  const user = userEvent.setup();
  render(
    <Dialog>
      <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename the file</DialogTitle>
        <DialogDescription>Pick something short.</DialogDescription>
      </DialogContent>
    </Dialog>,
  );

  await user.click(screen.getByRole("button", { name: "Rename" }));
  expect(screen.getByRole("dialog", { name: "Rename the file" })).toBeVisible();

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});
```

## Selects and menus

They open in a different part of the page, so look for options on the whole `screen`, not inside the piece.

```tsx test/select.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@yaykit/ui";

it("picks a size", async () => {
  const user = userEvent.setup();
  render(
    <Select>
      <SelectTrigger aria-label="Size"><SelectValue placeholder="Pick one" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="s">Small</SelectItem>
        <SelectItem value="l">Large</SelectItem>
      </SelectContent>
    </Select>,
  );
  await user.click(screen.getByRole("combobox", { name: "Size" }));
  await user.click(screen.getByRole("option", { name: "Large" }));
  expect(screen.getByRole("combobox", { name: "Size" })).toHaveTextContent("Large");
});
```

## What to leave to a real browser

jsdom draws nothing, so it can't check colours, layout, dragging, charts or canvas backgrounds. Use Playwright for those.
