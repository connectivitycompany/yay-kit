"use client";

import { Button, toVCard } from "@yaykit/ui";

const Example = () => {
  const card = toVCard({ name: "Nora Lindqvist", role: "Florist", phone: "+47 555 01 23", email: "nora@example.com" });
  const href = `data:text/vcard;charset=utf-8,${encodeURIComponent(card)}`;
  return <Button asChild><a href={href} download="nora.vcf">Save the contact</a></Button>;
};

export default Example;
