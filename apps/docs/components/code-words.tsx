/** Text where words between backticks look like code. */
export const CodeWords = ({ children }: { children: string }) =>
  children.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? <code key={i} className="rounded-[6px] bg-sunken px-1.5 py-0.5 font-mono text-[0.9em] text-fg [overflow-wrap:anywhere]">{part}</code> : part,
  );
