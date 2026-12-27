"use client";

import { useState, useId } from "react";
import { Card } from "@/components/ui/card";

type PreviewInformationProps = {
  message: string;
  title: string;
};

export function PreviewInformation({
  message,
  title,
}: PreviewInformationProps) {
  const id = useId();

  const [isVisible, setIsVisible] = useState(false);

  function toggleVisibility() {
    setIsVisible((previous) => !previous);
  }

  return (
    <div className="space-y-4">
      <button
        onClick={toggleVisibility}
        className="rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground hover:bg-primary/90"
        type="button"
        aria-expanded={isVisible}
        aria-controls={id}
      >
        {isVisible ? "Hide" : "Show"} {title}
      </button>

      {/* Keep the aria-controls target in the DOM even while collapsed. */}
      <Card
        id={id}
        hidden={!isVisible}
        className="border-l-4 border-l-primary p-6"
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        <p>{message}</p>
      </Card>
    </div>
  );
}
