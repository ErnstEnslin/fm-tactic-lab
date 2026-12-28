"use client";

import { useTransition } from "react";
export default function ErrorState({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div role="alert">
      <h1 className="mb-4 text-2xl font-semibold">This page couldn’t load</h1>
      <button
        className="rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground"
        disabled={pending}
        onClick={() => startTransition(retry)}
      >
        {pending ? "Retrying…" : "Try again"}
      </button>
    </div>
  );
}
