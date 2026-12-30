"use client";

import { Button, useCounter, useList } from "@yaykit/ui";

const Example = () => {
  const [songs, { add, move, remove }] = useList(["Intro", "Harbour"]);
  const { count, up } = useCounter(1);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ol className="m-0 flex flex-col gap-1 ps-6">
        {songs.map((song, i) => (
          <li key={song}>
            <span className="flex items-center gap-2">
              <span className="me-auto">{song}</span>
              <Button size="sm" variant="ghost" disabled={i === 0} aria-label={`Move ${song} up`} onClick={() => move(i, i - 1)}>↑</Button>
              <Button size="sm" variant="ghost" aria-label={`Remove ${song}`} onClick={() => remove(i)}>×</Button>
            </span>
          </li>
        ))}
      </ol>
      <Button size="sm" onClick={() => { add(`Song ${count}`); up(); }}>Add a song</Button>
    </div>
  );
};

export default Example;
