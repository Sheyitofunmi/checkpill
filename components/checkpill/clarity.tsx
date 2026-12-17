"use client";

import { useState } from "react";

import { en } from "@/lib/i18n/en";

/** The one-question clarity check. Client side because it reacts to a tap. Not stored yet. */
export function Clarity() {
  const [answered, setAnswered] = useState(false);

  if (answered) {
    return (
      <p role="status" className="rounded-2xl bg-secondary px-4.5 py-4 text-sm font-semibold">
        {en.result.thanks}
      </p>
    );
  }

  const button =
    "h-11 w-16 rounded-xl border-2 border-primary bg-card text-sm font-semibold text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-secondary px-4.5 py-4">
      <p className="flex-1 text-sm font-semibold">{en.result.clearer}</p>
      <button type="button" className={button} onClick={() => setAnswered(true)}>
        {en.result.yes}
      </button>
      <button type="button" className={button} onClick={() => setAnswered(true)}>
        {en.result.no}
      </button>
    </div>
  );
}
