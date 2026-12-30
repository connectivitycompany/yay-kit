"use client";

import { Badge, Button, useLocalStorage, useReadLocalStorage } from "@yaykit/ui";

const Example = () => {
  const [, setCart] = useLocalStorage("demo-cart", 0);
  // this could be in another component, far away
  const cart = useReadLocalStorage<number>("demo-cart");
  return (
    <div className="flex items-center gap-4">
      <Button onClick={() => setCart((was) => was + 1)}>Add to cart</Button>
      <Badge>{cart ?? 0} in the cart</Badge>
    </div>
  );
};

export default Example;
