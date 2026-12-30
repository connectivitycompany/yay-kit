Asking "are you sure?" normally means a state, a dialog and two handlers. With [dialogs from code](/primitives/dialog-host) it's one line.

## Add the host once

```tsx your layout
import { DialogHost } from "@yaykit/ui";

// anywhere inside <body>, after your page
<DialogHost />
```

## Ask

`ask` waits for the answer. It's `true` only when they press the action, so Escape and Cancel are both a no.

```tsx DeleteInvoice.tsx
"use client";

import { ask, Button, toast } from "@yaykit/ui";

export const DeleteInvoice = ({ number, onDelete }: { number: string; onDelete: () => Promise<void> }) => {
  const remove = async () => {
    const sure = await ask({
      title: `Delete invoice ${number}?`,
      description: "Your customer can't open it anymore.",
      action: "Delete",
      cancel: "Keep it",
      tone: "danger",
    });
    if (!sure) return;
    await onDelete();
    toast.success("Invoice deleted");
  };
  return <Button variant="paper" onClick={remove}>Delete</Button>;
};
```

Name the thing, and let the button say what it does. "Delete invoice 204?" with "Delete" is clearer than "Are you sure?" with "OK".

## When undo is better

People click through questions they see often. For small things, do it right away and offer a way back:

```tsx
toast("Row removed", { action: { label: "Undo", onClick: putBack } });
```
