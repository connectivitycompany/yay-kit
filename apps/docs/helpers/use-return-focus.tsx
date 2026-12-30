"use client";

import { useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, useReturnFocus } from "@yaykit/ui";

const Example = () => {
  const [open, setOpen] = useState(false);
  // for a dialog you open yourself, without a DialogTrigger
  const focus = useReturnFocus(undefined, undefined);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent {...focus}>
          <DialogTitle>Rename the board</DialogTitle>
          <DialogDescription>Close me and the focus goes back to the button.</DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Example;
