"use client";

import { Button, useObjectState } from "@yaykit/ui";

const Example = () => {
  const [trip, change, reset] = useObjectState({ city: "Lisbon", nights: 3 });
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0">{trip.nights} nights in {trip.city}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="paper" onClick={() => change({ city: "Porto" })}>Go to Porto</Button>
        <Button size="sm" variant="paper" onClick={() => change(({ nights }) => ({ nights: nights + 1 }))}>Stay longer</Button>
        <Button size="sm" variant="ghost" onClick={reset}>Start over</Button>
      </div>
    </div>
  );
};

export default Example;
