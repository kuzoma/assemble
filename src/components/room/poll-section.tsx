"use client";

import { useState } from "react";
import {
  CalendarClock,
  Check,
  ExternalLink,
  Lock,
  LockOpen,
  Map as MapIcon,
  MapPin,
  Plus,
} from "lucide-react";
import { InlineMap } from "@/components/room/inline-map";
import { PlaceSearchInput } from "@/components/room/place-search-input";
import { parseCoordsFromUrl, type PlaceSuggestion } from "@/lib/maps";
import type {
  ParticipantRow,
  PollKind,
  PollOptionRow,
  PollVoteRow,
} from "@/lib/supabase/types";

interface PollSectionProps {
  kind: PollKind;
  title: string;
  placeholder: string;
  options: PollOptionRow[];
  votes: PollVoteRow[];
  participantMap: Map<string, ParticipantRow>;
  currentParticipantId: string | null;
  isHost: boolean;
  isRoomLocked: boolean;
  onToggleVote: (optionId: string) => Promise<void>;
  onAddOption: (
    kind: PollKind,
    label: string,
    details: string,
    url: string
  ) => Promise<string | null>;
  onHostToggleLock: (optionId: string) => Promise<void>;
  onRequireJoin: (reason: string) => void;
}

export function PollSection({
  kind,
  title,
  placeholder,
  options,
  votes,
  participantMap,
  currentParticipantId,
  isHost,
  isRoomLocked,
  onToggleVote,
  onAddOption,
  onHostToggleLock,
  onRequireJoin,
}: PollSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [labelDraft, setLabelDraft] = useState("");
  const [detailsDraft, setDetailsDraft] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion | null>(
    null
  );
  const [showCustomUrl, setShowCustomUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [expandedMaps, setExpandedMaps] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const Icon = kind === "date" ? CalendarClock : MapPin;

  function toggleMapPreview(optionId: string) {
    setExpandedMaps((prev) => ({ ...prev, [optionId]: !prev[optionId] }));
  }

  async function handleSubmitOption(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!currentParticipantId) {
      onRequireJoin(
        kind === "date"
          ? "Enter your name above to propose a date."
          : "Enter your name above to suggest a spot."
      );
      return;
    }

    const trimmedLabel = labelDraft.trim();
    if (!trimmedLabel) {
      setFormError(
        kind === "date"
          ? "Enter a date or time window."
          : "Search for a location or type a spot name."
      );
      return;
    }

    const finalUrl = selectedPlace ? selectedPlace.mapsUrl : urlDraft.trim();
    if (finalUrl && !/^https?:\/\//i.test(finalUrl)) {
      setFormError("Links should start with https:// or http://");
      return;
    }

    setIsAdding(true);
    const err = await onAddOption(
      kind,
      trimmedLabel,
      detailsDraft.trim(),
      finalUrl
    );
    setIsAdding(false);

    if (err) {
      setFormError(err);
      return;
    }

    setLabelDraft("");
    setDetailsDraft("");
    setSelectedPlace(null);
    setUrlDraft("");
    setShowCustomUrl(false);
    setShowAddForm(false);
  }

  return (
    <section className="py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon aria-hidden="true" className="h-4.5 w-4.5 text-accent" />
          <h2 className="font-display text-lg font-semibold text-ink">
            {title}
          </h2>
        </div>

        {!isRoomLocked ? (
          <button
            type="button"
            onClick={() => {
              if (!currentParticipantId) {
                onRequireJoin(
                  kind === "date"
                    ? "Enter your name above to propose a date."
                    : "Enter your name above to suggest a spot."
                );
                return;
              }
              setShowAddForm((prev) => !prev);
              setFormError(null);
            }}
            className="btn-press inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-hairline bg-canvas px-3 text-xs font-medium text-ink hover:border-accent"
          >
            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{kind === "date" ? "Add time" : "Suggest option"}</span>
          </button>
        ) : null}
      </div>

      {/* Inline progressive-disclosure add option form */}
      {showAddForm ? (
        <form
          onSubmit={handleSubmitOption}
          className="mt-3 rounded-[var(--radius-control)] border border-hairline bg-canvas p-4 space-y-3"
        >
          {kind === "place" ? (
            <>
              <PlaceSearchInput
                value={labelDraft}
                placeholder={`Search a venue or address (e.g. ${placeholder})`}
                selectedPlace={selectedPlace}
                onChangeText={setLabelDraft}
                onSelectPlace={(place) => {
                  setSelectedPlace(place);
                  setLabelDraft(place.name);
                  if (!detailsDraft.trim() && place.address) {
                    setDetailsDraft(place.address.slice(0, 200));
                  }
                }}
                onClearPlace={() => setSelectedPlace(null)}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="poll-details-place"
                    className="block text-xs font-medium text-ink"
                  >
                    Address or note{" "}
                    <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <input
                    id="poll-details-place"
                    type="text"
                    maxLength={200}
                    value={detailsDraft}
                    onChange={(e) => setDetailsDraft(e.target.value)}
                    placeholder="Auto-filled from map, or add a note..."
                    className="mt-1 block min-h-10 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>

                {!selectedPlace ? (
                  <div className="flex flex-col justify-end">
                    {showCustomUrl ? (
                      <div>
                        <label
                          htmlFor="poll-url-place"
                          className="block text-xs font-medium text-ink"
                        >
                          Custom link{" "}
                          <span className="text-ink-muted font-normal">
                            (menu, trailer, etc.)
                          </span>
                        </label>
                        <input
                          id="poll-url-place"
                          type="url"
                          maxLength={500}
                          value={urlDraft}
                          onChange={(e) => setUrlDraft(e.target.value)}
                          placeholder="https://..."
                          className="mt-1 block min-h-10 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowCustomUrl(true)}
                        className="self-start text-xs font-medium text-ink-secondary underline hover:text-ink"
                      >
                        Attach a menu or trailer link instead
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="poll-label-date"
                  className="block text-xs font-medium text-ink"
                >
                  Date &amp; time <span className="text-danger">*</span>
                </label>
                <input
                  id="poll-label-date"
                  type="text"
                  maxLength={120}
                  value={labelDraft}
                  onChange={(e) => setLabelDraft(e.target.value)}
                  placeholder={placeholder}
                  className="mt-1 block min-h-10 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              <div>
                <label
                  htmlFor="poll-details-date"
                  className="block text-xs font-medium text-ink"
                >
                  Short note{" "}
                  <span className="text-ink-muted font-normal">(optional)</span>
                </label>
                <input
                  id="poll-details-date"
                  type="text"
                  maxLength={200}
                  value={detailsDraft}
                  onChange={(e) => setDetailsDraft(e.target.value)}
                  placeholder="e.g. Works after work"
                  className="mt-1 block min-h-10 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>
            </div>
          )}

          {formError ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {formError}
            </p>
          ) : null}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isAdding}
              className="btn-press inline-flex min-h-10 items-center rounded-[var(--radius-control)] bg-accent px-4 text-xs font-medium text-ink-on-accent hover:bg-accent-hover disabled:opacity-50"
            >
              {isAdding ? "Adding..." : "Add & vote"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="inline-flex min-h-10 items-center rounded-[var(--radius-control)] px-3 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Poll options list */}
      {options.length > 0 ? (
        <ul className="mt-3.5 space-y-2.5">
          {options.map((opt) => {
            const optionVotes = votes.filter((v) => v.option_id === opt.id);
            const votedByMe = currentParticipantId
              ? optionVotes.some((v) => v.participant_id === currentParticipantId)
              : false;
            const voterNames = optionVotes
              .map((v) => participantMap.get(v.participant_id)?.display_name)
              .filter(Boolean) as string[];
            const coords = parseCoordsFromUrl(opt.url);
            const mapExpanded = Boolean(expandedMaps[opt.id]);

            return (
              <li
                key={opt.id}
                className={`overflow-hidden rounded-[var(--radius-control)] border ${
                  opt.is_locked
                    ? "border-accent bg-accent-soft/75"
                    : votedByMe
                      ? "border-accent-border bg-accent-soft/35"
                      : "border-hairline bg-canvas"
                }`}
              >
                <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-start gap-3">
                    <button
                      type="button"
                      aria-pressed={votedByMe}
                      aria-label={`Vote for ${opt.label}`}
                      onClick={() => {
                        if (!currentParticipantId) {
                          onRequireJoin("Enter your name above to cast your vote.");
                          return;
                        }
                        void onToggleVote(opt.id);
                      }}
                      className={`btn-press mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        votedByMe
                          ? "border-accent bg-accent text-ink-on-accent"
                          : "border-border-strong bg-surface text-ink-secondary hover:border-accent"
                      }`}
                    >
                      <Check
                        aria-hidden="true"
                        className={`h-4 w-4 ${
                          votedByMe ? "opacity-100" : "opacity-35"
                        }`}
                        strokeWidth={2.4}
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">
                          {opt.label}
                        </span>
                        {opt.is_locked ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-ink-on-accent">
                            <Lock aria-hidden="true" className="h-3 w-3" />
                            <span>Locked pick</span>
                          </span>
                        ) : null}

                        {coords ? (
                          <button
                            type="button"
                            aria-expanded={mapExpanded}
                            onClick={() => toggleMapPreview(opt.id)}
                            className="inline-flex min-h-7 items-center gap-1 rounded-md border border-hairline bg-surface px-2 py-0.5 text-xs font-medium text-ink-secondary hover:border-accent hover:text-ink"
                          >
                            <MapIcon aria-hidden="true" className="h-3 w-3 text-accent" />
                            <span>{mapExpanded ? "Hide map" : "View map"}</span>
                          </button>
                        ) : null}

                        {opt.url ? (
                          <a
                            href={opt.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink underline hover:opacity-80"
                          >
                            <span>{coords ? "Open in Maps" : "Open link"}</span>
                            <ExternalLink aria-hidden="true" className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>

                      {opt.details ? (
                        <p className="mt-0.5 text-xs text-ink-secondary">
                          {opt.details}
                        </p>
                      ) : null}

                      {voterNames.length > 0 ? (
                        <p className="mt-1 text-xs text-ink-muted">
                          Voted: {voterNames.join(", ")}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pl-12 sm:pl-0">
                    <button
                      type="button"
                      aria-pressed={votedByMe}
                      onClick={() => {
                        if (!currentParticipantId) {
                          onRequireJoin("Enter your name above to cast your vote.");
                          return;
                        }
                        void onToggleVote(opt.id);
                      }}
                      className={`btn-press inline-flex min-h-9 items-center rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums ${
                        votedByMe
                          ? "border-accent-border bg-surface text-accent-ink"
                          : "border-hairline bg-surface text-ink-secondary hover:border-accent"
                      }`}
                    >
                      {optionVotes.length}{" "}
                      {optionVotes.length === 1 ? "vote" : "votes"}
                    </button>

                    {isHost ? (
                      <button
                        type="button"
                        aria-pressed={opt.is_locked}
                        onClick={() => void onHostToggleLock(opt.id)}
                        title={
                          opt.is_locked
                            ? "Unlock winning option"
                            : "Lock as winning option"
                        }
                        className={`btn-press inline-flex min-h-9 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          opt.is_locked
                            ? "border-accent bg-surface text-accent-ink"
                            : "border-hairline bg-surface text-ink-secondary hover:border-accent hover:text-ink"
                        }`}
                      >
                        {opt.is_locked ? (
                          <>
                            <LockOpen aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Unlock</span>
                          </>
                        ) : (
                          <>
                            <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Lock</span>
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>

                {coords && mapExpanded ? (
                  <div className="border-t border-hairline">
                    <InlineMap
                      lat={coords.lat}
                      lon={coords.lon}
                      label={opt.label}
                      heightClassName="h-48"
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2.5 text-sm text-ink-muted">
          No options yet. Add the first{" "}
          {kind === "date" ? "time window" : "suggestion"} above.
        </p>
      )}
    </section>
  );
}
