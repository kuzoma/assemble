import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MyAssemblesDrawer } from "@/components/my-assembles-drawer";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg pr-1 text-ink sm:gap-2.5 sm:pr-2"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-ink"
          >
            <Image
              src="/logo-mark.png"
              alt=""
              width={36}
              height={36}
              priority
              className="h-8 w-8 object-contain"
            />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Assemble
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="flex shrink-0 items-center gap-1.5 sm:gap-2"
        >
          <Link
            href="/o/demo-beach-day"
            className="btn-press hidden min-h-11 items-center whitespace-nowrap rounded-[var(--radius-control)] px-3 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink lg:inline-flex"
          >
            Live demo
          </Link>

          <MyAssemblesDrawer />

          <Link
            href="/new"
            className="btn-press inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] bg-ink px-2.5 text-sm font-medium text-ink-on-accent hover:opacity-90 sm:px-4"
          >
            <Plus
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
            />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Assemble</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
