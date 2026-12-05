import type { Metadata } from "next";
import Link from "next/link";
import { HardDrive, ShieldCheck, SlidersHorizontal } from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie & Storage Policy | Assemble",
  description:
    "How Assemble uses strictly necessary local browser storage and zero tracking cookies.",
};

export default function CookiePolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
      {/* Segmented legal navigation */}
      <div className="inline-flex rounded-[var(--radius-control)] border border-hairline bg-subtle p-1 text-xs font-medium">
        <span className="rounded-lg bg-surface px-3.5 py-2 text-ink shadow-xs">
          Cookie &amp; storage policy
        </span>
        <Link
          href="/legal/security"
          className="rounded-lg px-3.5 py-2 text-ink-secondary transition-colors hover:text-ink"
        >
          Security &amp; privacy
        </Link>
      </div>

      <header className="mt-7 max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          Cookie &amp; Local Storage Policy
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-ink-secondary">
          Assemble uses zero advertising cookies and zero cross-site trackers.
          We store only the minimum browser session data needed to keep your
          rooms working seamlessly.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          Effective December 5, 2026 (Draft for legal review)
        </p>
      </header>

      <div className="mt-8 space-y-5">
        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <HardDrive aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h2 className="font-display text-lg font-semibold text-ink">
              1. Cookies vs. Local Browser Storage
            </h2>
          </div>
          <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-ink-secondary">
            When you create or join an Assemble room without an account, or when
            you sign in to sync your rooms across devices, Assemble stores small
            records in your browser&apos;s Local Storage (
            <code className="rounded bg-subtle px-1.5 py-0.5 text-xs font-medium text-ink">
              window.localStorage
            </code>
            ). Privacy laws such as the EU ePrivacy rules, UK PECR, and GDPR
            regulate Local Storage alongside HTTP cookies.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-accent-soft text-accent-ink">
              <ShieldCheck aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h2 className="font-display text-lg font-semibold text-ink">
              2. Exact Storage Keys Used
            </h2>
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
            <h2 className="font-display text-lg font-semibold text-ink">
              3. Managing or Clearing Your Browser Data
            </h2>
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
    </article>
  );
}
