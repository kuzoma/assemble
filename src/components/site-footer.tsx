import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-hairline bg-surface/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg text-ink"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-ink"
              >
                <Image
                  src="/logo-mark.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-7 w-7 object-contain"
                />
              </span>
              <span className="font-display text-base font-semibold tracking-tight">
                Assemble
              </span>
            </Link>
            <p className="mt-2.5 max-w-[42ch] text-sm leading-relaxed text-ink-secondary">
              The easiest way for friends to plan outings together, from first
              vote to calendar invite.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-6 text-sm"
          >
            <Link
              href="/new"
              className="text-ink-secondary transition-colors hover:text-ink"
            >
              New Assemble
            </Link>
            <Link
              href="/o/demo-beach-day"
              className="text-ink-secondary transition-colors hover:text-ink"
            >
              Live demo
            </Link>
            <Link
              href="/login"
              className="text-ink-secondary transition-colors hover:text-ink"
            >
              Sign in
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Assemble. All rights reserved.</p>

          <Link
            href="/legal"
            className="btn-press inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3.5 py-1.5 font-medium text-ink-secondary hover:border-accent hover:text-ink"
          >
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
            <span>
              Strictly necessary storage only. Zero ad trackers.
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
