"use client";

import { bookingIcs, Button } from "@yaykit/ui";

const Example = () => {
  const file = bookingIcs({ service: { id: "cut", name: "Haircut", minutes: 45 }, start: new Date(2027, 2, 9, 14), end: new Date(2027, 2, 9, 14, 45), name: "Nora", email: "nora@example.com" });
  const save = () => {
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([file], { type: "text/calendar" })), download: "haircut.ics" });
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return <Button onClick={save}>Add to my calendar</Button>;
};

export default Example;
