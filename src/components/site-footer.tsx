import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-hairline bg-surface/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-12">
          {/* Brand column */}
          <div className="sm:col-span-6 lg:col-span-7">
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
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-ink-secondary">
              The easiest way for friends to plan outings together, from first
              vote to calendar invite.
            </p>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-8 sm:col-span-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-ink">Product</p>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/new"
                    className="text-ink-secondary transition-colors hover:text-ink"
                  >
                    New Assemble
                  </Link>
                </li>
                <li>
                  <Link
                    href="/o/demo-beach-day"
                    className="text-ink-secondary transition-colors hover:text-ink"
                  >
                    Live demo
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="text-ink-secondary transition-colors hover:text-ink"
                  >
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-ink">Legal &amp; Trust</p>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/legal/cookies"
                    className="text-ink-secondary transition-colors hover:text-ink"
                  >
                    Cookie policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/legal/security"
                    className="text-ink-secondary transition-colors hover:text-ink"
                  >
                    Security &amp; privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom baseline */}
        <div className="mt-10 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Assemble. All rights reserved.</p>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3 py-1 font-medium text-ink-secondary">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
            <span>Strictly necessary storage only. Zero ad trackers.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
