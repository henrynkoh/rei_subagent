"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4 p-8 bg-zinc-950 text-zinc-100">
      <h2 className="text-lg font-semibold text-zinc-200">Something went wrong</h2>
      <p className="text-sm text-zinc-400 text-center max-w-md">{error.message}</p>
      <button
        onClick={reset}
        className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium transition"
      >
        Try again
      </button>
    </div>
  );
}
