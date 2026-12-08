import type { CSSProperties, ReactNode } from "react";

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The opening of every inner page: a small tilted sticker label, a big title
 * in the homepage's type, and a short lead — centred, with the same spacing
 * under the header everywhere.
 */
export const PageHero = ({
  label,
  title,
  children,
  extra,
}: {
  label: ReactNode;
  title: ReactNode;
  children: ReactNode;
  extra?: ReactNode;
}) => (
  <header className="flex flex-col items-center gap-5 pb-4 pt-10 text-center sm:pt-16">
    <span className="home-rise inline-flex -rotate-2 items-center gap-1.5 rounded-[12px] border-2 border-edge bg-primary px-3 py-1 font-display text-sm font-bold text-on-primary shadow-sticker">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="currentColor">
        <path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" />
      </svg>
      {label}
    </span>
    <h1 className="m-0 max-w-[14em] font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-balance">
      {title}
    </h1>
    <p className="home-rise m-0 max-w-[38em] text-lg leading-relaxed text-fg-muted text-pretty" style={rise(1)}>
      {children}
    </p>
    {extra ? (
      <div className="home-rise mt-2 flex w-full justify-center" style={rise(2)}>
        {extra}
      </div>
    ) : null}
  </header>
);
