import { Suspense } from "react";
import type { Metadata } from "next";
import { CreateOutingForm } from "@/components/create-outing-form";
import { getPresetById } from "@/lib/presets";

export const metadata: Metadata = {
  title: "Create Assemble Room | Assemble",
  description: "Choose a preset, pick your blocks, and open a shareable Assemble room.",
};

interface NewOutingPageProps {
  searchParams: Promise<{ preset?: string }>;
}

async function NewOutingContent({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const resolved = await searchParams;
  const preset = getPresetById(resolved.preset);
  return <CreateOutingForm key={preset.id} initialPresetId={preset.id} />;
}

function NewOutingFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-subtle" />
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-hairline bg-surface lg:col-span-7" />
        <div className="h-72 animate-pulse rounded-[var(--radius-card)] border border-hairline bg-surface lg:col-span-5" />
      </div>
    </div>
  );
}

export default function NewOutingPage({ searchParams }: NewOutingPageProps) {
  return (
    <Suspense fallback={<NewOutingFallback />}>
      <NewOutingContent searchParams={searchParams} />
    </Suspense>
  );
}
