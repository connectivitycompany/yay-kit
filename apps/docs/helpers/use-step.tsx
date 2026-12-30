"use client";

import { Button, Progress, useStep } from "@yaykit/ui";

const Example = () => {
  const steps = ["Address", "Delivery", "Payment"];
  const { step, next, back, isFirst, isLast, progress } = useStep(steps.length);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <p className="m-0">Step {step} of {steps.length}: <b>{steps[step - 1]}</b></p>
      <Progress aria-label="Checkout" value={progress * 100} />
      <div className="flex gap-2">
        <Button size="sm" variant="paper" disabled={isFirst} onClick={back}>Back</Button>
        <Button size="sm" disabled={isLast} onClick={next}>Next</Button>
      </div>
    </div>
  );
};

export default Example;
