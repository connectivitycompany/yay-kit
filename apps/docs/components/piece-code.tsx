"use client";

import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@yaykit/ui";
import { MAIN } from "@/lib/sandbox";
import { CodeView } from "./demo-block";
import { LiveEditor } from "./live-editor";
import { OpenInStackBlitz } from "./open-in-stackblitz";

/** The code of a section or screen, to read or to change on the spot. */
export const PieceCode = ({ name, code }: { name: string; code: string }) => {
  const [mine, setMine] = useState(code);
  const files = useMemo(() => ({ [MAIN]: code }), [code]);
  return (
    <Tabs defaultValue="code" className="gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label={`${name} code`}>
          <TabsTrigger value="code">Code</TabsTrigger>
          <TabsTrigger value="edit">Edit</TabsTrigger>
        </TabsList>
        <OpenInStackBlitz title={name} files={{ [MAIN]: mine }} full />
      </div>
      <TabsContent value="code"><CodeView code={code} /></TabsContent>
      <TabsContent value="edit"><LiveEditor title={name} files={files} code={mine} onCode={setMine} full /></TabsContent>
    </Tabs>
  );
};
