"use client";

import { useState } from "react";
import { Button, cropImage } from "@yaykit/ui";

const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="#9fd3e8"/><circle cx="80" cy="60" r="24" fill="#f5b83d"/><path d="M0 120q80-70 160 0z" fill="#3d8f5f"/></svg>')}`;

const Example = () => {
  const [cut, setCut] = useState("");
  const crop = async () => setCut(await cropImage(picture, { x: 40, y: 20, width: 80, height: 80 }, 160));
  return (
    <div className="flex flex-wrap items-center gap-4">
      <img src={picture} alt="A hill with a sun" width={160} height={120} className="rounded-[8px]" />
      <Button onClick={crop}>Cut out the sun</Button>
      {cut ? <img src={cut} alt="Only the sun" width={80} height={80} className="rounded-full" /> : null}
    </div>
  );
};

export default Example;
