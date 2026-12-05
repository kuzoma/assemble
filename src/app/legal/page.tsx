import type { Metadata } from "next";
import {
  HardDrive,
  KeyRound,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie, Storage & Security Policy | Assemble",
  description:
    "How Assemble handles local browser storage, account authentication, token hashing, and Row-Level Security.",
};

export default function LegalCenterPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          Cookies, Storage &amp; Security
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-ink-secondary">
          Assemble uses zero advertising cookies and zero cross-site trackers.
          Everything below explains what stays in your browser, how accounts and
          room links stay protected, and how to clear your data at any time.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          Effective December 5, 2026 (Draft for legal review)
        </p>
      </div>

      {/* Quick section jump pills */}
      <div className="mt-6 inline-flex flex-wrap gap-1 rounded-[var(--radius-control)] border border-hairline bg-subtle p-1 text-xs font-medium">
        <a
          href="#cookies"
          className="rounded-lg bg-surface px-3.5 py-2 text-ink shadow-xs transition-colors hover:text-accent-ink"
        >
          Cookie &amp; storage policy
        </a>
        <a
          href="#security"
          className="rounded-lg px-3.5 py-2 text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
        >
          Security &amp; privacy policy
        </a>
      </div>

      {/* Part 1: Cookie & Local Storage Policy */}
      <div id="cookies" className="mt-10 scroll-mt-24 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Cookie &amp; Local Storage Policy
        </h2>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <HardDrive aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h3 className="font-display text-lg font-semibold text-ink">
              1. Strictly Necessary Browser Storage Only
            </h3>
          </div>
          <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-ink-secondary">
            When you create or join an Assemble room without an account, or when
            you sign in to sync your rooms across devices, Assemble saves small
            records in your browser&apos;s Local Storage (
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs font-medium text-ink">
              window.localStorage
            </code>
            ). Privacy frameworks such as GDPR, UK PECR, and EU ePrivacy
            regulate Local Storage alongside HTTP cookies. Assemble sets zero
            advertising, retargeting, or third-party analytics cookies.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <ShieldCheck aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h3 className="font-display text-lg font-semibold text-ink">
              2. Exact Storage Keys Used
            </h3>
          </div>

          <div className="mt-4 overflow-x-auto rounded-[var(--radius-control)] border border-hairline">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-hairline bg-subtle/65 text-xs font-semibold text-ink">
                <tr>
                  <th className="px-4 py-3">Key</th>
                  <th className="px-4 py-3">When Set</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    <code className="rounded bg-subtle px-1.5 py-0.5 text-xs">
                      assemble:room-sessions:v1
                    </code>
                  </td>
                  <td className="px-4 py-3.5">
                    Creating or joining a room, or opening a Host Recovery Link
                  </td>
                  <td className="px-4 py-3.5">
                    Remembers your random room token and participant ID so you
                    can vote, RSVP, claim items, and manage rooms without an
                    account
                  </td>
                  <td className="px-4 py-3.5">Until you clear site data</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    <code className="rounded bg-subtle px-1.5 py-0.5 text-xs">
                      sb-*-auth-token
                    </code>
                  </td>
                  <td className="px-4 py-3.5">
                    Only when you voluntarily sign in at{" "}
                    <code className="rounded bg-subtle px-1 py-0.5 text-xs text-ink">
                      /login
                    </code>
                  </td>
                  <td className="px-4 py-3.5">
                    Stores your signed Supabase Auth session token to sync your
                    My Assembles list across devices
                  </td>
                  <td className="px-4 py-3.5">
                    Removed immediately when you click Sign out
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            In strict private browsing modes where Local Storage is disabled,
            Assemble uses temporary memory that clears when the tab closes.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <SlidersHorizontal aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h3 className="font-display text-lg font-semibold text-ink">
              3. Managing or Clearing Your Browser Data
            </h3>
          </div>
          <ul className="mt-3 max-w-[68ch] list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
            <li>
              Click <strong className="font-medium text-ink">Sign out</strong>{" "}
              inside the My Assembles drawer at any time to clear your account
              login token immediately.
            </li>
            <li>
              Open your browser&apos;s{" "}
              <strong className="font-medium text-ink">
                Site Settings &gt; Clear data
              </strong>{" "}
              menu to remove local room sessions stored on that device. If you
              host a room without an account, copy your private Host Recovery
              Link first so you can restore host controls later.
            </li>
          </ul>
        </section>
      </div>

      {/* Part 2: Security & Privacy Policy */}
      <div id="security" className="mt-14 scroll-mt-24 space-y-5 border-t border-hairline pt-12">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Security &amp; Privacy Policy
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <Users aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
              Minimal Data by Design
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Creating or joining an Assemble room requires only a room title
              and display name. Email addresses are collected only when you
              choose to sign in at{" "}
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
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
              Password &amp; Token Hashing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Account passwords are hashed with{" "}
              <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
                bcrypt
              </code>{" "}
              by Supabase Auth and never touch Assemble&apos;s app code.
              Anonymous host and guest tokens are SHA-256 hashed inside an
              unexposed{" "}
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
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
              Owner-Only Row-Level Security
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Synced account rooms live in{" "}
              <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
                account_outings
              </code>{" "}
              behind strict PostgreSQL RLS (
              <code className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink">
                auth.uid() = user_id
              </code>
              ). Public room tables never expose account UUIDs or email
              addresses, and map queries are proxied server-side.
            </p>
          </section>

          <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <Lock aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
              Shared Links &amp; Data Control
            </h3>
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
      </div>
    </article>
  );
}
