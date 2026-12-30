"use client";

import { Textarea, useSessionStorage } from "@yaykit/ui";

const Example = () => {
  const [draft, setDraft] = useSessionStorage("demo-draft", "");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea aria-label="Message" placeholder="Write a message, then reload" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <p className="m-0 text-sm text-fg-muted">Kept until you close this tab.</p>
    </div>
  );
};

export default Example;
