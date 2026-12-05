import Link from "next/link";
import { Plus } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
        Page not on the map
      </h1>
      <p className="mt-3 text-base text-ink-secondary">
        That link may have been mistyped or moved. Head back home or open a
        fresh Assemble room in seconds.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="btn-press inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] border border-border-strong bg-surface px-5 text-sm font-medium text-ink hover:border-ink"
        >
          Back to home
        </Link>
        <Link
          href="/new"
          className="btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-ink px-5 text-sm font-medium text-ink-on-accent hover:opacity-90"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span>Create Assemble room</span>
        </Link>
      </div>
    </div>
  );
}
