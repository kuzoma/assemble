"use client";

import { useState } from "react";
import { Check, MapPin, Users } from "lucide-react";
import { PresetIcon } from "@/components/preset-icon";
import { getPresetById, type PresetId } from "@/lib/presets";

const PREVIEW_PRESETS: {
  id: PresetId;
  roomTitle: string;
  dates: { id: string; label: string; baseVotes: number }[];
  spot: string;
  items: { id: string; label: string; claimedBy: string | null }[];
}[] = [
  {
    id: "beach",
    roomTitle: "Saturday beach afternoon",
    dates: [
      { id: "d1", label: "Sat, Jul 18 at 1:00 PM", baseVotes: 4 },
      { id: "d2", label: "Sun, Jul 19 at 11:30 AM", baseVotes: 2 },
    ],
    spot: "North Cove Beach (leading vote)",
    items: [
      { id: "i1", label: "Cooler & ice", claimedBy: "Maya" },
      { id: "i2", label: "Portable speaker", claimedBy: null },
      { id: "i3", label: "Cold fruit & snacks", claimedBy: "Jordan" },
    ],
  },
  {
    id: "movie",
    roomTitle: "Friday night screening",
    dates: [
      { id: "d1", label: "Fri at 7:15 PM", baseVotes: 5 },
      { id: "d2", label: "Sat at 8:00 PM IMAX", baseVotes: 3 },
    ],
    spot: "Metro Cinema, Row G",
    items: [
      { id: "i1", label: "Book group seats", claimedBy: "Alex" },
      { id: "i2", label: "Tacos before trailers", claimedBy: null },
    ],
  },
  {
    id: "picnic",
    roomTitle: "Botanical garden picnic",
    dates: [
      { id: "d1", label: "Sat at 12:30 PM", baseVotes: 4 },
      { id: "d2", label: "Sun at 1:00 PM", baseVotes: 3 },
    ],
    spot: "Meadowview West Lawn",
    items: [
      { id: "i1", label: "Picnic blankets", claimedBy: "Tomi" },
      { id: "i2", label: "Chilled drinks", claimedBy: null },
      { id: "i3", label: "Outdoor games", claimedBy: "Sam" },
    ],
  },
];

export function HeroRoomPreview() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [votedDates, setVotedDates] = useState<Record<string, boolean>>({
    "beach-d1": true,
    "movie-d1": true,
    "picnic-d1": true,
  });
  const [claimedByYou, setClaimedByYou] = useState<Record<string, boolean>>({});

  const current = PREVIEW_PRESETS[selectedIndex];
  const preset = getPresetById(current.id);

  function toggleVote(dateId: string) {
    const key = `${current.id}-${dateId}`;
    setVotedDates((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleClaim(itemId: string) {
    const key = `${current.id}-${itemId}`;
    setClaimedByYou((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div
      data-accent={preset.accentKey}
      className="preview-frame overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface"
      aria-label="Interactive outing room preview"
    >
      {/* Switchable preset tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle/60 px-4 py-2.5 sm:px-5">
        <div
          role="tablist"
          aria-label="Preview outing preset"
          className="flex items-center gap-1.5"
        >
          {PREVIEW_PRESETS.map((entry, idx) => {
            const p = getPresetById(entry.id);
            const active = idx === selectedIndex;
            return (
              <button
                key={entry.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedIndex(idx)}
                className={`btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-sm font-medium ${
                  active
                    ? "bg-surface text-ink border border-border-strong"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PresetIcon name={p.iconName} className="h-4 w-4" />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-ink tabular-nums">
          <Users aria-hidden="true" className="h-3.5 w-3.5" />
          <span>5 going</span>
        </span>
      </div>

      {/* Room header + body animated on preset switch */}
      <div key={current.id} className="preview-stage">
      <div className="border-b border-hairline px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              {current.roomTitle}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary">
              <MapPin aria-hidden="true" className="h-4 w-4 text-accent" />
              <span>{current.spot}</span>
            </p>
          </div>
          <span className="rounded-md bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
            Planning
          </span>
        </div>
      </div>

      {/* Interactive date vote */}
      <div className="border-b border-hairline px-4 py-4 sm:px-5">
        <p className="text-sm font-medium text-ink">Tap a time to test live voting</p>
        <div className="mt-2.5 space-y-2">
          {current.dates.map((d) => {
            const key = `${current.id}-${d.id}`;
            const isVoted = Boolean(votedDates[key]);
            const count = d.baseVotes + (isVoted ? 1 : 0);
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={isVoted}
                onClick={() => toggleVote(d.id)}
                className={`btn-press flex min-h-11 w-full items-center justify-between rounded-[var(--radius-control)] border px-3.5 py-2 text-left text-sm ${
                  isVoted
                    ? "border-accent bg-accent-soft text-accent-ink font-medium"
                    : "border-hairline bg-canvas text-ink hover:border-border-strong"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      isVoted
                        ? "border-accent bg-accent text-ink-on-accent"
                        : "border-border-strong bg-surface"
                    }`}
                  >
                    {isVoted ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : null}
                  </span>
                  <span>{d.label}</span>
                </span>
                <span className="tabular-nums text-xs font-medium">
                  {count} {count === 1 ? "vote" : "votes"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive bring list */}
      <div className="px-4 py-4 sm:px-5">
        <p className="text-sm font-medium text-ink">Shared bring list</p>
        <ul className="mt-2.5 divide-y divide-hairline">
          {current.items.map((item) => {
            const key = `${current.id}-${item.id}`;
            const yours = Boolean(claimedByYou[key]);
            const owner = yours ? "You" : item.claimedBy;
            const canToggle = item.claimedBy === null || yours;

            return (
              <li
                key={item.id}
                className="flex min-h-11 items-center justify-between gap-3 py-1.5 text-sm"
              >
                <span className={owner ? "text-ink" : "text-ink-secondary"}>
                  {item.label}
                </span>
                {canToggle ? (
                  <button
                    type="button"
                    aria-pressed={yours}
                    onClick={() => toggleClaim(item.id)}
                    className={`btn-press inline-flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-xs font-medium ${
                      yours
                        ? "border border-accent-border bg-accent-soft text-accent-ink"
                        : "border border-border-strong bg-surface text-ink hover:border-accent"
                    }`}
                  >
                    {yours ? "Claimed by you" : "Claim item"}
                  </button>
                ) : (
                  <span className="rounded-md bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                    {owner}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      </div>
    </div>
  );
}
