"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* A bento grid that is one. Lift a lid to see what's in that corner of the product. */
const boxes = [
  { name: "Rice", title: "Your whole week, packed", text: "Plan seven lunches in five minutes. We do the sums and the shopping list.", at: "sm:col-span-3 sm:row-span-2", bg: "#fff8ea", food: <><path d="M150 26c18 0 26 10 42 40s34 58 26 76-26 18-68 18-60 0-68-18 10-46 26-76 24-40 42-40z" fill="#fff" stroke="#e3d8c1" strokeWidth="4" /><path d="M116 108h68v52h-68z" fill="#24382f" /><circle cx="150" cy="78" r="9" fill="#d6473a" /></> },
  { name: "Salmon", title: "Shared with home", text: "One list, two phones. Nobody buys a third jar of mustard.", at: "sm:col-span-3", bg: "#f5c9b4", food: <><path d="M58 96c0-34 44-52 96-48s92 26 92 54-40 38-92 36-96-14-96-42z" fill="#ef7d57" /><path d="M92 62q24 32 0 70M130 50q30 40 2 86M172 52q30 38 0 84M210 66q20 30-4 60" fill="none" stroke="#fde1cf" strokeWidth="6" /></> },
  { name: "Greens", title: "Knows your fridge", text: "Tell it what's left. It'll use the spinach first.", at: "sm:col-span-2", bg: "#d9e6bf", food: <><g fill="#5c9a4d"><circle cx="112" cy="70" r="26" /><circle cx="150" cy="56" r="30" /><circle cx="188" cy="70" r="26" /><circle cx="150" cy="84" r="26" /></g><path d="M138 100h24l6 46h-36z" fill="#9bc47c" /></> },
  { name: "Egg", title: "Free", text: "Up to two people.", at: "sm:col-span-1", bg: "#fdeeb8", food: <><ellipse cx="150" cy="92" rx="50" ry="58" fill="#fff" /><circle cx="150" cy="100" r="27" fill="#f3a72e" /></> },
  { name: "Orange", title: "Nobody's hungry at four", text: "A small thing for the afternoon, always. It turned out to matter most.", at: "sm:col-span-6", bg: "#ffd9a0", food: <><circle cx="150" cy="90" r="62" fill="#ee8a2a" /><circle cx="150" cy="90" r="52" fill="#fdc266" /><path d="M150 44v92M104 90h92M117 57l66 66M183 57l-66 66" stroke="#fff3dc" strokeWidth="6" /></> },
];

const LunchBox = () => {
  const [open, setOpen] = useState<string[]>(["Rice", "Egg"]);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="m-0 max-w-[13ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">What&apos;s for lunch? Look inside.</h2>
        <ul className="m-0 mt-10 grid list-none gap-2.5 rounded-[30px] bg-[#7d1f1f] p-3 shadow-sticker sm:auto-rows-[15rem] sm:grid-cols-6 sm:p-4">
          {boxes.map((b) => {
            const on = open.includes(b.name);
            return (
              <li key={b.name} className={cn("relative min-h-72 overflow-hidden rounded-[20px] sm:min-h-0 text-[#2a211b] shadow-[inset_0_5px_10px_rgb(0_0_0/0.22)]", b.at)} style={{ background: b.bg }}>
                <div aria-hidden={!on} className="absolute inset-0 flex flex-col justify-end p-5"><strong className="font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">{b.title}</strong><span className="mt-1 max-w-[34ch] text-lg">{b.text}</span></div>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((n) => n !== b.name) : [...open, b.name])} className={cn("absolute inset-0 cursor-pointer rounded-[20px] outline-none transition-[background-color,box-shadow] duration-500 focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-dashed focus-visible:outline-[#2a211b]", !on && "shadow-[inset_0_-6px_0_rgb(0_0_0/0.1),inset_0_4px_0_rgb(255_255_255/0.6)] hover:brightness-97")} style={{ background: on ? "transparent" : b.bg }}>
                  <svg aria-hidden="true" viewBox="0 0 300 180" className={cn("absolute transition-[inset,width,height] duration-500 ease-settle motion-reduce:transition-none", on ? cn("end-2 top-2 h-20 w-32", b.name === "Rice" && "sm:end-4 sm:top-4 sm:h-[46%] sm:w-[60%]") : "inset-0 m-auto h-[82%] w-full")}>{b.food}</svg>
                  <span className={cn("absolute bottom-4 start-5 rounded-pill bg-[#2a211b] px-3 py-1 text-base font-bold text-white transition-opacity duration-300", on && "opacity-0")}>{on ? `Close ${b.name.toLowerCase()}` : b.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default LunchBox;
