import Link from "next/link";
import type { Metadata } from "next";
import { Outfit, Work_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const workSans = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Assemble | Plan group outings together",
  description:
    "The easiest way for friends to plan outings together. One live room for dates, locations, RSVPs, and shared checklists.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${workSans.variable}`}>
      <body className="min-h-dvh flex flex-col bg-canvas text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ink focus:shadow-md"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-hairline bg-canvas">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>Assemble. Collaborative outing plans for friend groups.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/legal/cookies"
                className="hover:text-ink underline"
              >
                Cookie &amp; Storage Policy
              </Link>
              <Link
                href="/legal/security"
                className="hover:text-ink underline"
              >
                Security &amp; Privacy
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
