"use client";

import { type FormEvent } from "react";
import { Button, focusFirstError, Input, toast } from "@yaykit/ui";

const Example = () => {
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!focusFirstError(event.currentTarget)) toast.success("All good");
  };
  return (
    <form noValidate onSubmit={send} className="flex w-full max-w-xs flex-col gap-3">
      <Input required aria-label="Name" placeholder="Name" />
      <Input required type="email" aria-label="Email" placeholder="Email" />
      <Button type="submit">Send</Button>
    </form>
  );
};

export default Example;
