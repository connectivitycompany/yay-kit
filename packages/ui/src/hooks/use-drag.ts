"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

interface Point {
  x: number;
  y: number;
}

export interface DragOptions {
  start?: Point;
  /** How far it may go: `{ x: [0, 200], y: [0, 100] }`. */
  limits?: { x?: [number, number]; y?: [number, number] };
  /** How far one press of an arrow key moves it. */
  step?: number;
}

const within = (value: number, [min, max]: [number, number] = [-Infinity, Infinity]) => Math.min(max, Math.max(min, value));
const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Moves something with a mouse, a finger or the arrow keys. Spread `dragProps` on it and place it at `x` and `y`. */
export const useDrag = ({ start = { x: 0, y: 0 }, limits, step = 10 }: DragOptions = {}) => {
  const [at, setAt] = useState(start);
  const [dragging, setDragging] = useState(false);
  const from = useRef<Point>(null);
  const move = ({ x, y }: Point) => setAt({ x: within(x, limits?.x), y: within(y, limits?.y) });
  const end = () => {
    from.current = null;
    setDragging(false);
  };
  return {
    ...at,
    dragging,
    move,
    reset: () => setAt(start),
    dragProps: {
      style: { touchAction: "none" as const },
      onPointerDown: ({ button, currentTarget, pointerId, clientX, clientY }: PointerEvent<HTMLElement>) => {
        if (button) return;
        currentTarget.setPointerCapture(pointerId);
        from.current = { x: clientX - at.x, y: clientY - at.y };
        setDragging(true);
      },
      onPointerMove: ({ clientX, clientY }: PointerEvent<HTMLElement>) => {
        if (from.current) move({ x: clientX - from.current.x, y: clientY - from.current.y });
      },
      onPointerUp: end,
      onPointerCancel: end,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const arrow = arrows[event.key];
        if (!arrow) return;
        event.preventDefault();
        move({ x: at.x + arrow[0] * step, y: at.y + arrow[1] * step });
      },
    },
  };
};
