import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Security & Privacy Policy | Assemble",
  description:
    "How Assemble protects user accounts, hashes guest and host tokens, and isolates personal outing lists.",
};

export default function SecurityPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-5 text-xs font-medium">
        <Link
          href="/legal/cookies"
          className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-ink-secondary hover:border-border-strong hover:text-ink"
        >
          Cookie &amp; Storage Policy
        </Link>
        <span className="rounded-lg bg-ink px-3 py-1.5 text-ink-on-accent">
          Security &amp; Privacy Policy
        </span>
      </div>

      <h1 className="mt-7 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Security &amp; Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Draft policy effective December 5, 2026
      </p>

      <div className="mt-5 rounded-[var(--radius-control)] border border-hairline bg-subtle/70 p-4 text-xs leading-relaxed text-ink-secondary">
        <strong className="font-semibold text-ink">Draft Notice:</strong> This
        document outlines Assemble&apos;s security and privacy practices in
        plain language. Review with legal counsel and add your production
        contact details before commercial use.
      </div>

      <div className="mt-8 space-y-8 text-base leading-relaxed text-ink-secondary">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            1. Data Minimization
          </h2>
          <p className="max-w-[68ch]">
            Assemble collects only what is required for friends to coordinate
            plans:
          </p>
          <ul className="max-w-[68ch] list-disc space-y-1.5 pl-5">
            <li>
              <strong className="font-medium text-ink">
                Without an account:
              </strong>{" "}
              You provide only an outing title, display name or nickname, poll
              choices, votes, checklist items, and optional room notes. No email
              address, phone number, or password is required.
            </li>
            <li>
              <strong className="font-medium text-ink">
                Optional account sign-in:
              </strong>{" "}
              If you choose to sign in at <code>/login</code>, your email
              address (and optional password) is used solely to authenticate you
              and sync your My Assembles list across devices.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            2. Technical Security Controls
          </h2>
          <ul className="max-w-[68ch] list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium text-ink">
                Password &amp; JWT Security:
              </strong>{" "}
              Passwords are never stored or logged by Assemble&apos;s app code.
              Authentication runs on Supabase Auth with <code>bcrypt</code>{" "}
              password hashing, TLS encryption in transit, short-lived signed
              JWT tokens, and optional passwordless email sign-in links.
            </li>
            <li>
              <strong className="font-medium text-ink">
                SHA-256 Hashed Room Tokens:
              </strong>{" "}
              Guest and host room tokens are hashed with one-way SHA-256 inside
              an unexposed <code>private</code> PostgreSQL schema. Raw tokens
              are never exposed in public queries.
            </li>
            <li>
              <strong className="font-medium text-ink">
                Row-Level Security (RLS) Isolation:
              </strong>{" "}
              Synced account rooms live in <code>account_outings</code> behind
              strict PostgreSQL RLS (<code>auth.uid() = user_id</code>). Logged-out
              visitors cannot read that table, and one signed-in user can never
              view or modify another user&apos;s list.
            </li>
            <li>
              <strong className="font-medium text-ink">
                No Private Identifiers in Shared Rooms:
              </strong>{" "}
              Public room records never expose user email addresses or account
              UUIDs. Visitors with a room link see only the display names chosen
              for that outing.
            </li>
            <li>
              <strong className="font-medium text-ink">
                Proxied Place Search &amp; Maps:
              </strong>{" "}
              Location autocomplete and inline map tiles are fetched through
              Assemble&apos;s server-side routes (<code>/api/places</code> and{" "}
              <code>/api/map-tile</code>) rather than loading third-party
              tracking scripts or external iframes in your browser.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            3. Shared Links &amp; Room Locking
          </h2>
          <p className="max-w-[68ch]">
            Anyone with an Assemble room&apos;s unguessable URL (
            <code>/o/[slug]</code>) can view that plan. Share room links only
            with invited friends, avoid posting sensitive codes or financial
            details in public comments, and use the host{" "}
            <strong className="font-medium text-ink">Lock room</strong> toggle
            once your crew is finalized.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            4. Data Removal &amp; Contact
          </h2>
          <p className="max-w-[68ch]">
            Signed-in users can remove rooms from their My Assembles drawer at
            any time. Assemble never sells personal data or shares outing data
            with advertisers. To report a security vulnerability or request
            account deletion, use the repository contact and security advisory
            channels on{" "}
            <a
              href="https://github.com/kuzoma/assemble"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline hover:opacity-80"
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
