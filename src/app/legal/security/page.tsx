import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, Lock, ShieldCheck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Security & Privacy Policy | Assemble",
  description:
    "How Assemble protects user accounts, hashes guest and host tokens, and isolates personal outing lists.",
};

export default function SecurityPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      {/* Segmented legal navigation */}
      <div className="inline-flex rounded-[var(--radius-control)] border border-hairline bg-subtle p-1 text-xs font-medium">
        <Link
          href="/legal/cookies"
          className="rounded-lg px-3.5 py-2 text-ink-secondary transition-colors hover:text-ink"
        >
          Cookie &amp; storage policy
        </Link>
        <span className="rounded-lg bg-surface px-3.5 py-2 text-ink shadow-xs">
          Security &amp; privacy
        </span>
      </div>

      <header className="mt-7 max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          Security &amp; Privacy Policy
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-ink-secondary">
          Assemble is architected around data minimization, one-way token
          hashing, and strict PostgreSQL Row-Level Security so group planning
          stays private and safe.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          Effective December 5, 2026 (Draft for legal review)
        </p>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
            <Users aria-hidden="true" className="h-4.5 w-4.5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            Minimal Data by Design
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Creating or joining an Assemble room requires only a room title and
            display name. Email addresses are collected only when you choose to
            sign in at{" "}
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
              /login
            </code>{" "}
            to sync your rooms across devices.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
            <KeyRound aria-hidden="true" className="h-4.5 w-4.5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            Password &amp; Token Hashing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Account passwords are hashed with{" "}
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
              bcrypt
            </code>{" "}
            by Supabase Auth and never touch Assemble&apos;s app code. Anonymous
            host and guest tokens are SHA-256 hashed inside an unexposed{" "}
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
              private
            </code>{" "}
            database schema.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
            <ShieldCheck aria-hidden="true" className="h-4.5 w-4.5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            Owner-Only Row-Level Security
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Synced account rooms live in{" "}
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
              account_outings
            </code>{" "}
            behind strict PostgreSQL RLS (
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
              auth.uid() = user_id
            </code>
            ). Public room tables never expose account UUIDs or email addresses,
            and map queries are proxied server-side.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
            <Lock aria-hidden="true" className="h-4.5 w-4.5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            Shared Links &amp; Data Control
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Rooms are visible only via their unguessable link, and hosts can
            lock rooms once finalized. Assemble never sells personal data. You
            can remove synced rooms in one click or request deletion via{" "}
            <a
              href="https://github.com/kuzoma/assemble"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink transition-colors hover:text-accent-ink"
            >
              github.com/kuzoma/assemble
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
