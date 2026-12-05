import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie & Storage Policy | Assemble",
  description:
    "How Assemble uses strictly necessary local browser storage and zero tracking cookies.",
};

export default function CookiePolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-5 text-xs font-medium">
        <span className="rounded-lg bg-ink px-3 py-1.5 text-ink-on-accent">
          Cookie &amp; Storage Policy
        </span>
        <Link
          href="/legal/security"
          className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-ink-secondary hover:border-border-strong hover:text-ink"
        >
          Security &amp; Privacy Policy
        </Link>
      </div>

      <h1 className="mt-7 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Cookie &amp; Local Storage Policy
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Draft policy effective December 5, 2026
      </p>

      <div className="mt-5 rounded-[var(--radius-control)] border border-hairline bg-subtle/70 p-4 text-xs leading-relaxed text-ink-secondary">
        <strong className="font-semibold text-ink">Draft Notice:</strong> This
        policy accurately documents Assemble&apos;s technical storage behavior.
        Have qualified legal counsel review it before relying on it for
        commercial compliance.
      </div>

      <div className="mt-8 space-y-8 text-base leading-relaxed text-ink-secondary">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            1. Cookies vs. Local Browser Storage
          </h2>
          <p className="max-w-[68ch]">
            When you create or join an Assemble room without an account, or when
            you sign in to sync your rooms across devices, Assemble stores small
            records in your browser&apos;s Local Storage (
            <code className="rounded bg-subtle px-1.5 py-0.5 text-sm text-ink">
              window.localStorage
            </code>
            ). Privacy laws such as the EU ePrivacy rules, UK PECR, and GDPR
            cover Local Storage alongside HTTP cookies.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            2. Zero Advertising or Tracking Cookies
          </h2>
          <p className="max-w-[68ch]">
            Assemble does not set advertising cookies, cross-site tracking
            pixels, behavioral analytics cookies, or social-media trackers.
            Every item stored in your browser is strictly necessary to deliver
            features you explicitly request.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            3. Storage Keys Used by Assemble
          </h2>
          <div className="overflow-x-auto rounded-[var(--radius-card)] border border-hairline bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-hairline bg-subtle/65 text-xs font-semibold text-ink">
                <tr>
                  <th className="px-4 py-3">Key</th>
                  <th className="px-4 py-3">When Set</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">
                    <code>assemble:room-sessions:v1</code>
                  </td>
                  <td className="px-4 py-3">
                    Creating or joining a room, or opening a Host Recovery Link
                  </td>
                  <td className="px-4 py-3">
                    Remembers your random room token and participant ID so you
                    can vote, RSVP, claim items, and manage rooms without an
                    account
                  </td>
                  <td className="px-4 py-3">Until you clear site data</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">
                    <code>sb-*-auth-token</code>
                  </td>
                  <td className="px-4 py-3">
                    Only when you voluntarily sign in at <code>/login</code>
                  </td>
                  <td className="px-4 py-3">
                    Stores your signed Supabase Auth session token to sync your
                    My Assembles list across devices
                  </td>
                  <td className="px-4 py-3">
                    Removed immediately when you click Sign out
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="max-w-[68ch] text-sm text-ink-muted">
            If your browser blocks Local Storage (for example in strict private
            browsing), Assemble falls back to temporary memory that clears as
            soon as you close the tab.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-ink">
            4. How to Clear Stored Data
          </h2>
          <ul className="max-w-[68ch] list-disc space-y-1.5 pl-5">
            <li>
              Click <strong className="font-medium text-ink">Sign out</strong>{" "}
              inside the My Assembles drawer to remove your login session token
              immediately.
            </li>
            <li>
              Use your browser&apos;s{" "}
              <strong className="font-medium text-ink">
                Site Settings &gt; Clear data
              </strong>{" "}
              control at any time to erase local room sessions on that device.
              If you host a room without an account, save your private Host
              Recovery Link first so you can restore host access later.
            </li>
          </ul>
        </section>
      </div>
    </article>
  );
}
