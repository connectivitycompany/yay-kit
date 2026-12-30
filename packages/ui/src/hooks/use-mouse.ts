"use client";

import { useEffect, useState, type RefObject } from "react";

/** Where the pointer is. With a ref it's measured from that element's corner, without one from the window's. */
export const useMouse = (ref?: RefObject<HTMLElement | null>) => {
  const [at, setAt] = useState({ x: 0, y: 0, inside: false });
  useEffect(() => {
    let frame = 0, last = { x: 0, y: 0 };
    const read = () => {
      frame = 0;
      const box = ref?.current?.getBoundingClientRect();
      const x = Math.round(last.x - (box?.left ?? 0)), y = Math.round(last.y - (box?.top ?? 0));
      setAt({ x, y, inside: !box || (x >= 0 && y >= 0 && x <= box.width && y <= box.height) });
    };
    const move = ({ clientX, clientY }: PointerEvent) => {
      last = { x: clientX, y: clientY };
      frame ||= requestAnimationFrame(read);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, [ref]);
  return at;
};
