import { Suspense } from "react";
import type { Metadata } from "next";
import { OutingRoomShell } from "@/components/outing-room-shell";
import { fetchOutingSnapshotBySlug } from "@/lib/supabase/queries";

interface OutingRoomPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ host?: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = await fetchOutingSnapshotBySlug(slug);

  if (!snapshot) {
    return {
      title: "Outing Room — Assemble",
      description: "Vote on dates, pick a spot, and claim items on the shared bring list.",
    };
  }

  return {
    title: `${snapshot.outing.title} — Assemble`,
    description: `Join ${snapshot.outing.title} on Assemble to RSVP, vote on dates & spots, and claim bring-list items.`,
  };
}

async function OutingRoomContent({
  params,
  searchParams,
}: OutingRoomPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const snapshot = await fetchOutingSnapshotBySlug(slug);

  return (
    <OutingRoomShell
      slug={slug}
      initialSnapshot={snapshot}
      recoveryHostToken={query.host}
    />
  );
}

function OutingRoomFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="h-72 animate-pulse rounded-[var(--radius-card)] border border-hairline bg-surface" />
    </div>
  );
}

export default function OutingRoomPage(props: OutingRoomPageProps) {
  return (
    <Suspense fallback={<OutingRoomFallback />}>
      <OutingRoomContent {...props} />
    </Suspense>
  );
}
