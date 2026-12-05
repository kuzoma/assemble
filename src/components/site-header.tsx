import Link from "next/link";
import { Plus } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-ink"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-ink-on-accent"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="8" cy="3.2" r="2" fill="currentColor" />
              <circle cx="3.5" cy="11.5" r="2" fill="currentColor" />
              <circle cx="12.5" cy="11.5" r="2" fill="currentColor" />
              <path
                d="M8 5.2L4.5 9.8M8 5.2L11.5 9.8M5.5 11.5H10.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Assemble
          </span>
        </Link>

        <nav aria-label="Primary" className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            href="/o/demo-beach-day"
            className="btn-press inline-flex min-h-11 items-center whitespace-nowrap rounded-[var(--radius-control)] px-2.5 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink sm:px-3.5"
          >
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">Live demo</span>
          </Link>
          <Link
            href="/new"
            className="btn-press inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] bg-ink px-3 text-sm font-medium text-ink-on-accent hover:opacity-90 sm:px-4"
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span className="sm:hidden">New outing</span>
            <span className="hidden sm:inline">Start an outing</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
