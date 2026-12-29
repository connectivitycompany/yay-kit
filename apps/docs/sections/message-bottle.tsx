"use client";

import { useRef, useState } from "react";
import { Button, Field, Input, cn } from "@yaykit/ui";

/* A newsletter sign-up. Your address goes in a bottle and out to sea. */
const MessageBottle = () => {
  const [email, setEmail] = useState("");
  const [wrong, setWrong] = useState("");
  const [sent, setSent] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <section className="relative isolate overflow-hidden bg-[#bfe3ea] px-5 pb-72 pt-20 text-[#0c2c38] sm:px-12 lg:pt-28">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-7 text-center">
        <h2 className="m-0 font-display text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-balance">{sent ? "It's on its way" : "One letter a month, from the lighthouse"}</h2>
        <p role="status" className="m-0 max-w-[40ch] text-xl">{sent ? "Look for a reply on your own shore. It needs one click before we write." : "Weather, whales and what washed up. No offers, because there's nothing to sell out here."}</p>
        {sent ? <Button variant="paper" onClick={() => { setSent(false); setEmail(""); }}>Send another</Button> : (
          <form
            noValidate
            className="flex w-full max-w-lg flex-col items-stretch gap-3 rounded-[24px] bg-surface p-5 text-start text-fg shadow-sticker sm:flex-row sm:items-start"
            onSubmit={(e) => {
              e.preventDefault();
              if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setSent(true);
              setWrong("That address won't float. Check it?");
              input.current?.focus();
            }}
          >
            <Field label="Email" className="flex-1" error={wrong || undefined}><Input ref={input} type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setWrong(""); }} /></Field>
            <Button type="submit" className="sm:mt-[1.48rem]">Cork it</Button>
          </form>
        )}
      </div>
      <svg aria-hidden="true" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 -z-10 h-64 w-full">
        <path d="M0 90q75-36 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0v150H0Z" fill="#5db3c4" />
        <g className={cn("transition-[translate,rotate] duration-[2600ms] ease-in-out motion-reduce:transition-none", sent && "translate-x-[330px] -translate-y-[14px] -rotate-6")} style={{ transformOrigin: "600px 120px" }}>
          <g transform="translate(520 74) rotate(-14 80 30)">
            <path d="M8 14h86c8 0 12 6 22 6h22v22h-22c-10 0-14 6-22 6H8a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Z" fill="#e9f7ee" stroke="#0c2c38" strokeWidth="4" />
            <path d="M138 21h14v20h-14Z" fill="#b97a45" stroke="#0c2c38" strokeWidth="4" strokeLinejoin="round" />
            <path d="M22 24h56v14H22Z" fill={sent ? "#ffd35c" : "#fff"} stroke="#0c2c38" strokeWidth="3" />
          </g>
        </g>
        <path d="M0 140q75-30 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0v100H0Z" fill="#2c8ba1" />
        <path d="M0 188q75-24 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0v60H0Z" fill="#176478" />
      </svg>
    </section>
  );
};

export default MessageBottle;
