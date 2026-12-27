"use client";

export default function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="mb-4 text-2xl font-semibold">This page couldn’t load</h1>
      <button
        className="rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground"
        onClick={retry}
      >
        Try again
      </button>
    </div>
  );
}
