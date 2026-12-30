"use client";

import { Button, useCounter, useDocumentTitle } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  useDocumentTitle(count ? `(${count}) New messages` : null);
  return <Button onClick={up}>Send yourself a message</Button>;
};

export default Example;
