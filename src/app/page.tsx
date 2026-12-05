import Link from "next/link";
import { Plus } from "lucide-react";
import { HeroRoomPreview } from "@/components/hero-room-preview";
import { PresetEmblem } from "@/components/preset-emblem";
import {
  BLOCK_DEFINITIONS,
  OUTING_PRESETS,
  type BlockType,
  type PresetId,
} from "@/lib/presets";

function getCompactBlockLabel(blockId: BlockType, presetId: PresetId): string {
  if (blockId === "date_poll") return "Dates";
  if (blockId === "bring_list") return "Bring";
  if (blockId === "notes") return "Notes";

  switch (presetId) {
    case "movie":
      return "Films";
    case "game-outing":
      return "Games";
    default:
      return "Spots";
  }
}

export default function HomePage() {
  return (
    <div>
      {/* First fold: clear proposition + live interactive room frame */}
      <section className="border-b border-hairline">
        <div className="hero-enter mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-5">
            <h1 className="font-display text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl">
              The easiest way for friends to plan outings together.
            </h1>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
              Whether it&apos;s a picnic, movie night, or birthday dinner,
              Assemble replaces chaotic group-chat debates with one live room
              for dates, locations, RSVPs, and shared checklists.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/new"
                className="btn-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-ink px-5 text-base font-medium text-ink-on-accent hover:opacity-90"
              >
                <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} />
                <span>Assemble your crew</span>
              </Link>
              <Link
                href="/o/demo-beach-day"
                className="btn-press inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-border-strong bg-surface px-5 text-base font-medium text-ink hover:border-ink"
              >
                Explore live demo
              </Link>
            </div>

            <p className="mt-4 text-sm text-ink-muted">
              Friends join with their name in one tap. No account needed to vote.
            </p>
          </div>

          <div className="lg:col-span-7">
            <HeroRoomPreview />
          </div>
        </div>
      </section>

      {/* Preset launchers: 7 built-in presets + Custom */}
      <section id="presets" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Start from a preset
          </h2>
          <p className="mt-2.5 text-base text-ink-secondary">
            Each preset sets a clean accent palette and loads sensible starter
            blocks for your Assemble room. Hover any card to peek inside.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {OUTING_PRESETS.map((preset) => (
            <Link
              key={preset.id}
              href={`/new?preset=${preset.id}`}
              data-accent={preset.accentKey}
              className="preset-launcher group flex flex-col rounded-[var(--radius-card)] border border-hairline bg-surface p-4"
            >
              <PresetEmblem presetId={preset.id} />

              <div className="mt-4 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-ink group-hover:text-accent-ink">
                    {preset.name}
                  </h3>
                  {preset.starterItems.length > 0 ? (
                    <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary tabular-nums">
                      {preset.starterItems.length} items
                    </span>
                  ) : preset.id === "custom" ? (
                    <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-ink-secondary">
                      Custom
                    </span>
                  ) : null}
                </div>

                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {preset.summary}
                </p>
              </div>

              {/* Hidden at rest; expands into one single horizontal row on hover/focus */}
              <div className="preset-drawer px-0.5">
                <div className="preset-drawer-inner">
                  <div className="mt-3.5 flex flex-nowrap items-center gap-1.5 border-t border-hairline pt-3">
                    {preset.defaultBlocks.map((blockId) => {
                      const fullTitle =
                        blockId === "place_poll"
                          ? preset.placePollTitle
                          : BLOCK_DEFINITIONS[blockId].label;

                      return (
                        <span
                          key={blockId}
                          title={fullTitle}
                          className="inline-flex items-center whitespace-nowrap rounded-md border border-accent-border/80 bg-accent-soft/75 px-2 py-0.5 text-[11px] font-medium text-accent-ink"
                        >
                          {getCompactBlockLabel(blockId, preset.id)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
