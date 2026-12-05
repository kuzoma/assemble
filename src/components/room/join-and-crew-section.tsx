"use client";

import { useState, type RefObject } from "react";
import { Check, Lock, UserCheck, UserPlus, Wifi } from "lucide-react";
import { ACCENT_PALETTES, type AccentKey } from "@/lib/presets";
import type { ParticipantRow, RsvpStatus } from "@/lib/supabase/types";

const AVATAR_COLOR_OPTIONS: AccentKey[] = [
  "teal",
  "coral",
  "cobalt",
  "sage",
  "rose",
  "amber",
  "indigo",
  "slate",
];

const RSVP_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "going", label: "Going" },
  { value: "maybe", label: "Maybe" },
  { value: "out", label: "Can't make it" },
];

interface JoinAndCrewSectionProps {
  participants: ParticipantRow[];
  currentParticipant: ParticipantRow | null;
  onlineParticipantIds: string[];
  onlineViewerCount: number;
  isRoomLocked: boolean;
  joinInputRef: RefObject<HTMLInputElement | null>;
  joinPromptMessage: string | null;
  onJoinNew: (displayName: string, avatarColor: AccentKey) => Promise<string | null>;
  onRejoinExisting: (participantId: string) => Promise<string | null>;
  onChangeRsvp: (nextStatus: RsvpStatus) => Promise<void>;
}

export function JoinAndCrewSection({
  participants,
  currentParticipant,
  onlineParticipantIds,
  onlineViewerCount,
  isRoomLocked,
  joinInputRef,
  joinPromptMessage,
  onJoinNew,
  onRejoinExisting,
  onChangeRsvp,
}: JoinAndCrewSectionProps) {
  const [joinMode, setJoinMode] = useState<"new" | "rejoin">("new");
  const [nameDraft, setNameDraft] = useState("");
  const [avatarColor, setAvatarColor] = useState<AccentKey>(() => {
    const idx = participants.length % AVATAR_COLOR_OPTIONS.length;
    return AVATAR_COLOR_OPTIONS[idx];
  });
  const [selectedRejoinId, setSelectedRejoinId] = useState<string>("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const rejoinableGuests = participants.filter((p) => !p.is_host);
  const onlineSet = new Set(onlineParticipantIds);

  async function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);

    if (joinMode === "rejoin") {
      if (!selectedRejoinId) {
        setJoinError("Select your name from the crew list first.");
        return;
      }
      setIsJoining(true);
      const err = await onRejoinExisting(selectedRejoinId);
      setIsJoining(false);
      if (err) setJoinError(err);
      return;
    }

    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setJoinError("Enter your name so friends see your votes and claims.");
      joinInputRef.current?.focus();
      return;
    }

    setIsJoining(true);
    const err = await onJoinNew(trimmed, avatarColor);
    setIsJoining(false);
    if (err) {
      setJoinError(err);
    } else {
      setNameDraft("");
    }
  }

  return (
    <div className="border-b border-hairline px-5 py-5 sm:px-7">
      {/* Zero-friction guest join bar when viewer hasn't joined yet */}
      {!currentParticipant ? (
        <div className="mb-5 rounded-[var(--radius-control)] border border-accent-border bg-accent-soft/55 p-4 sm:p-5">
          {isRoomLocked ? (
            <div className="flex items-center gap-2.5 text-sm text-ink-secondary">
              <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />
              <span>
                The host locked new joins for this room. You can still view the
                plan below.
              </span>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    Join this Assemble
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    {joinPromptMessage ||
                      "Enter your name once to RSVP, vote on polls, and claim bring-list items."}
                  </p>
                </div>

                {rejoinableGuests.length > 0 ? (
                  <div className="flex items-center gap-1 rounded-[var(--radius-control)] border border-hairline bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setJoinMode("new");
                        setJoinError(null);
                      }}
                      className={`min-h-9 rounded-lg px-2.5 text-xs font-medium ${
                        joinMode === "new"
                          ? "bg-ink text-ink-on-accent"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      New here
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setJoinMode("rejoin");
                        setJoinError(null);
                      }}
                      className={`min-h-9 rounded-lg px-2.5 text-xs font-medium ${
                        joinMode === "rejoin"
                          ? "bg-ink text-ink-on-accent"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      Already on list
                    </button>
                  </div>
                ) : null}
              </div>

              <form onSubmit={handleJoinSubmit} className="mt-3.5 space-y-3">
                {joinMode === "new" ? (
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <label htmlFor="field-join-name" className="sr-only">
                        Your display name
                      </label>
                      <input
                        ref={joinInputRef}
                        id="field-join-name"
                        type="text"
                        maxLength={40}
                        value={nameDraft}
                        onChange={(e) => {
                          setNameDraft(e.target.value);
                          if (joinError) setJoinError(null);
                        }}
                        placeholder="Your name (e.g. Jordan)"
                        aria-invalid={Boolean(joinError)}
                        className="block min-h-11 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
                      />
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Badge color"
                      className="flex items-center gap-1.5"
                    >
                      {AVATAR_COLOR_OPTIONS.slice(0, 6).map((c) => {
                        const selected = avatarColor === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={ACCENT_PALETTES[c].label}
                            data-accent={c}
                            onClick={() => setAvatarColor(c)}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border bg-surface ${
                              selected ? "border-ink ring-2 ring-ink/20" : "border-hairline"
                            }`}
                          >
                            <span className="h-4 w-4 rounded-full bg-accent" />
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="submit"
                      disabled={isJoining}
                      className="btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-ink-on-accent hover:bg-accent-hover disabled:opacity-50"
                    >
                      <UserPlus aria-hidden="true" className="h-4 w-4" />
                      <span>{isJoining ? "Joining..." : "Join Assemble"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="flex flex-1 flex-wrap gap-2">
                      {rejoinableGuests.map((guest) => {
                        const active = selectedRejoinId === guest.id;
                        return (
                          <button
                            key={guest.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSelectedRejoinId(guest.id);
                              setJoinError(null);
                            }}
                            className={`btn-press inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-sm font-medium ${
                              active
                                ? "border-accent bg-surface text-accent-ink"
                                : "border-hairline bg-surface/80 text-ink hover:border-border-strong"
                            }`}
                          >
                            <span>{guest.display_name}</span>
                            {active ? (
                              <Check aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="submit"
                      disabled={isJoining}
                      className="btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-ink-on-accent hover:bg-accent-hover disabled:opacity-50"
                    >
                      <UserCheck aria-hidden="true" className="h-4 w-4" />
                      <span>{isJoining ? "Rejoining..." : "Rejoin as me"}</span>
                    </button>
                  </div>
                )}

                {joinError ? (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {joinError}
                  </p>
                ) : null}
              </form>
            </>
          )}
        </div>
      ) : null}

      {/* Crew header + current participant RSVP switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-base font-semibold text-ink tabular-nums">
            Crew ({participants.length})
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink-secondary tabular-nums">
            <Wifi aria-hidden="true" className="h-3 w-3 text-accent" />
            <span>{onlineViewerCount} in room now</span>
          </span>
        </div>

        {currentParticipant ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-ink-secondary">
              Your RSVP:
            </span>
            <div
              role="group"
              aria-label="Your RSVP status"
              className="inline-flex rounded-[var(--radius-control)] border border-hairline bg-canvas p-0.5"
            >
              {RSVP_OPTIONS.map((opt) => {
                const active = currentParticipant.rsvp_status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => void onChangeRsvp(opt.value)}
                    className={`btn-press min-h-9 rounded-lg px-3 text-xs font-medium ${
                      active
                        ? "bg-accent text-ink-on-accent"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Crew chips */}
      <div className="mt-3.5 flex flex-wrap gap-2">
        {participants.map((p) => {
          const isYou = currentParticipant?.id === p.id;
          const isOnline = onlineSet.has(p.id) || isYou;

          return (
            <span
              key={p.id}
              data-accent={p.avatar_color}
              className={`inline-flex items-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-sm ${
                isYou
                  ? "border-accent-border bg-accent-soft/65"
                  : "border-hairline bg-canvas"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-semibold text-ink-on-accent">
                {p.display_name.slice(0, 1).toUpperCase()}
              </span>
              <span className="font-medium text-ink">
                {p.display_name}
                {isYou ? " (you)" : ""}
              </span>
              {p.is_host ? (
                <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary border border-hairline">
                  Host
                </span>
              ) : null}
              <span className="rounded bg-subtle px-1.5 py-0.5 text-xs text-ink-secondary capitalize">
                {p.rsvp_status === "out" ? "Can't make it" : p.rsvp_status}
              </span>
              {isOnline ? (
                <span className="text-[11px] font-medium text-accent-ink">
                  Live
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}
