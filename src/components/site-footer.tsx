import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-hairline bg-surface/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg text-ink"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-ink"
            >
              <Image
                src="/logo-mark.png"
                alt=""
                width={28}
                height={28}
                className="h-6 w-6 object-contain"
              />
            </span>
            <span className="font-display text-sm font-semibold tracking-tight">
              Assemble
            </span>
          </Link>
          <span aria-hidden="true" className="text-border-strong">
            &middot;
          </span>
          <span>&copy; 2026 Assemble. All rights reserved.</span>
        </div>

        <Link
          href="/legal"
          className="btn-press inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-accent hover:text-ink"
        >
          <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
          <span>Strictly necessary storage only. Zero ad trackers.</span>
        </Link>
      </div>
    </footer>
  );
}
