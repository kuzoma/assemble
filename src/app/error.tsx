"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function GlobalErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">
        Something hit a snag
      </h1>
      <p className="mt-3 text-base text-ink-secondary">
        A temporary connection or rendering issue interrupted this view. Try
        reloading the section or return home.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => reset()}
          className="btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-ink px-5 text-sm font-medium text-ink-on-accent hover:opacity-90"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="btn-press inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] border border-border-strong bg-surface px-5 text-sm font-medium text-ink hover:border-ink"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
