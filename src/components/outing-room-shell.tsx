"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  LockOpen,
  MapPin,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PresetIcon } from "@/components/preset-icon";
import { ChecklistSection } from "@/components/room/checklist-section";
import { JoinAndCrewSection } from "@/components/room/join-and-crew-section";
import { NotesAndComments } from "@/components/room/notes-and-comments";
import { PollSection } from "@/components/room/poll-section";
import { useRealtimeOuting } from "@/hooks/use-realtime-outing";
import {
  buildGoogleCalendarUrl,
  downloadOutingIcs,
} from "@/lib/ics";
import { getPresetById, type AccentKey } from "@/lib/presets";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getRoomSession,
  saveRoomSession,
} from "@/lib/supabase/session-storage";
import {
  DEMO_PUBLIC_HOST_TOKEN,
  DEMO_SLUG,
  type OutingSnapshot,
  type OutingStatus,
  type PollKind,
  type RsvpStatus,
} from "@/lib/supabase/types";
import { generateRandomToken } from "@/lib/utils";

interface OutingRoomShellProps {
  slug: string;
  initialSnapshot: OutingSnapshot | null;
  recoveryHostToken?: string;
}

export function OutingRoomShell({
  slug,
  initialSnapshot,
  recoveryHostToken,
}: OutingRoomShellProps) {
  const [currentParticipantId, setCurrentParticipantId] = useState<string | null>(
    null
  );
  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [hostToken, setHostToken] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);

  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedHostLink, setCopiedHostLink] = useState(false);
  const [joinPromptMessage, setJoinPromptMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const joinInputRef = useRef<HTMLInputElement | null>(null);

  const {
    snapshot,
    setSnapshot,
    onlineViewerCount,
    onlineParticipantIds,
    notifyPeersAndRefresh,
  } = useRealtimeOuting(initialSnapshot, currentParticipantId);

  const outingId = initialSnapshot?.outing.id ?? null;

  // Verify saved browser session, ?host= recovery link, OR signed-in Supabase account
  useEffect(() => {
    if (!outingId) return;
    let cancelled = false;

    async function verifySession() {
      const supabase = getSupabaseBrowserClient();
      const { data: userRes } = await supabase.auth.getUser();
      const signedInUser = userRes.user ?? null;

      const stored = getRoomSession(slug);
      const candidateHostToken = recoveryHostToken || stored.hostToken || null;

      if (recoveryHostToken) {
        saveRoomSession(slug, { hostToken: recoveryHostToken });
        window.history.replaceState(null, "", window.location.pathname);
      }

      if (!signedInUser && !candidateHostToken && !stored.participantId) return;

      try {
        const { data } = await supabase.rpc("verify_outing_session", {
          p_outing_id: outingId,
          p_host_token: candidateHostToken,
          p_participant_id: stored.participantId ?? null,
          p_guest_token: stored.guestToken ?? null,
        });

        if (cancelled || !data) return;

        const verified = data as {
          is_host: boolean;
          valid_participant_id: string | null;
          host_participant_id: string | null;
        };

        if (verified.valid_participant_id) {
          setCurrentParticipantId(verified.valid_participant_id);
          setGuestToken(stored.guestToken ?? "jwt-authenticated");
        }

        if (verified.is_host) {
          setIsHost(true);
          setHostToken(candidateHostToken ?? "jwt-authenticated");

          if (!verified.valid_participant_id && verified.host_participant_id) {
            const recoveredGuestToken = generateRandomToken(24);
            await supabase.rpc("recover_host_participant_session", {
              p_outing_id: outingId,
              p_host_token: candidateHostToken ?? "jwt-authenticated",
              p_new_guest_token: recoveredGuestToken,
            });
            if (!cancelled) {
              saveRoomSession(slug, {
                ...(candidateHostToken ? { hostToken: candidateHostToken } : {}),
                participantId: verified.host_participant_id,
                guestToken: recoveredGuestToken,
              });
              setCurrentParticipantId(verified.host_participant_id);
              setGuestToken(recoveredGuestToken);
            }
          }
        }
      } catch {
        // Keep room operable as unjoined viewer on transient error
      }
    }

    void verifySession();
    const supabase = getSupabaseBrowserClient();
    const { data: authSub } = supabase.auth.onAuthStateChange(() => {
      void verifySession();
    });

    return () => {
      cancelled = true;
      authSub.subscription.unsubscribe();
    };
  }, [outingId, recoveryHostToken, slug]);

  function requireJoin(reason: string) {
    setJoinPromptMessage(reason);
    joinInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      joinInputRef.current?.focus();
    }, 180);
  }

  async function handleCopyInvite() {
    try {
      const inviteUrl = `${window.location.origin}/o/${slug}`;
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleCopyHostRecovery() {
    if (!hostToken) return;
    try {
      const recoveryUrl = `${window.location.origin}/o/${slug}?host=${encodeURIComponent(
        hostToken
      )}`;
      await navigator.clipboard.writeText(recoveryUrl);
      setCopiedHostLink(true);
      window.setTimeout(() => setCopiedHostLink(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  }

  function enableDemoHostPreview() {
    if (slug !== DEMO_SLUG) return;
    setIsHost(true);
    setHostToken(DEMO_PUBLIC_HOST_TOKEN);
  }

  async function handleJoinNew(
    displayName: string,
    avatarColor: AccentKey
  ): Promise<string | null> {
    if (!snapshot) return "Room not loaded.";
    const newGuestToken = generateRandomToken(24);
    const supabase = getSupabaseBrowserClient();

    const { data, error } = await supabase.rpc("join_outing_room", {
      p_outing_id: snapshot.outing.id,
      p_display_name: displayName,
      p_avatar_color: avatarColor,
      p_guest_token: newGuestToken,
      p_rejoin_participant_id: null,
    });

    if (error || !data) {
      return error?.message || "Could not join the room right now.";
    }

    const participantId = data as string;
    saveRoomSession(slug, { participantId, guestToken: newGuestToken });
    setCurrentParticipantId(participantId);
    setGuestToken(newGuestToken);
    setJoinPromptMessage(null);
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleRejoinExisting(
    participantId: string
  ): Promise<string | null> {
    if (!snapshot) return "Room not loaded.";
    const newGuestToken = generateRandomToken(24);
    const supabase = getSupabaseBrowserClient();

    const { data, error } = await supabase.rpc("join_outing_room", {
      p_outing_id: snapshot.outing.id,
      p_display_name: "Rejoin",
      p_avatar_color: "teal",
      p_guest_token: newGuestToken,
      p_rejoin_participant_id: participantId,
    });

    if (error || !data) {
      return error?.message || "Could not rejoin with that name.";
    }

    const confirmedId = data as string;
    saveRoomSession(slug, { participantId: confirmedId, guestToken: newGuestToken });
    setCurrentParticipantId(confirmedId);
    setGuestToken(newGuestToken);
    setJoinPromptMessage(null);
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleChangeRsvp(nextStatus: RsvpStatus) {
    if (!snapshot || !currentParticipantId || !guestToken) return;
    setActionError(null);

    // Optimistic update
    setSnapshot((prev) =>
      prev
        ? {
            ...prev,
            participants: prev.participants.map((p) =>
              p.id === currentParticipantId
                ? { ...p, rsvp_status: nextStatus }
                : p
            ),
          }
        : prev
    );

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("update_participant_rsvp", {
      p_outing_id: snapshot.outing.id,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
      p_rsvp_status: nextStatus,
    });

    if (error) {
      setActionError(error.message);
    }
    await notifyPeersAndRefresh();
  }

  async function handleAddPollOption(
    kind: PollKind,
    label: string,
    details: string,
    url: string
  ): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("add_outing_poll_option", {
      p_outing_id: snapshot.outing.id,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
      p_kind: kind,
      p_label: label,
      p_details: details || null,
      p_url: url || null,
    });

    if (error) return error.message;
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleToggleVote(optionId: string) {
    if (!snapshot || !currentParticipantId || !guestToken) return;
    setActionError(null);

    // Optimistic vote toggle
    setSnapshot((prev) => {
      if (!prev) return prev;
      const existing = prev.pollVotes.find(
        (v) => v.option_id === optionId && v.participant_id === currentParticipantId
      );
      const nextVotes = existing
        ? prev.pollVotes.filter((v) => v.id !== existing.id)
        : [
            ...prev.pollVotes,
            {
              id: `optimistic-${Date.now()}`,
              outing_id: prev.outing.id,
              option_id: optionId,
              participant_id: currentParticipantId,
              created_at: new Date().toISOString(),
            },
          ];
      return { ...prev, pollVotes: nextVotes };
    });

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("toggle_outing_poll_vote", {
      p_outing_id: snapshot.outing.id,
      p_option_id: optionId,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
    });

    if (error) {
      setActionError(error.message);
    }
    await notifyPeersAndRefresh();
  }

  async function handleHostToggleLockOption(optionId: string) {
    if (!snapshot || !hostToken) return;
    setActionError(null);

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("host_lock_poll_option", {
      p_outing_id: snapshot.outing.id,
      p_host_token: hostToken,
      p_option_id: optionId,
    });

    if (error) {
      setActionError(error.message);
      return;
    }
    await notifyPeersAndRefresh();
  }

  async function handleHostUpdateStatus(
    nextStatus: OutingStatus,
    nextRoomLocked?: boolean
  ) {
    if (!snapshot || !hostToken) return;
    setActionError(null);

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("host_set_outing_status", {
      p_outing_id: snapshot.outing.id,
      p_host_token: hostToken,
      p_status: nextStatus,
      p_is_room_locked: nextRoomLocked ?? null,
    });

    if (error) {
      setActionError(error.message);
      return;
    }
    await notifyPeersAndRefresh();
  }

  async function handleAddChecklistItem(label: string): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("add_outing_checklist_item", {
      p_outing_id: snapshot.outing.id,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
      p_label: label,
    });

    if (error) return error.message;
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleToggleChecklistClaim(
    itemId: string
  ): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }

    // Optimistic claim
    setSnapshot((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklistItems: prev.checklistItems.map((item) => {
          if (item.id !== itemId) return item;
          if (item.claimed_by === currentParticipantId) {
            return { ...item, claimed_by: null, is_done: false };
          }
          if (item.claimed_by === null) {
            return { ...item, claimed_by: currentParticipantId };
          }
          return item;
        }),
      };
    });

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("toggle_checklist_claim", {
      p_outing_id: snapshot.outing.id,
      p_item_id: itemId,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
    });

    if (error) {
      await notifyPeersAndRefresh();
      return error.message;
    }
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleToggleChecklistDone(
    itemId: string
  ): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }

    setSnapshot((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklistItems: prev.checklistItems.map((item) =>
          item.id === itemId
            ? {
                ...item,
                is_done: !item.is_done,
                claimed_by: item.claimed_by ?? currentParticipantId,
              }
            : item
        ),
      };
    });

    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("toggle_checklist_done", {
      p_outing_id: snapshot.outing.id,
      p_item_id: itemId,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
    });

    if (error) {
      await notifyPeersAndRefresh();
      return error.message;
    }
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleSaveNotes(nextNotes: string): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("update_outing_notes", {
      p_outing_id: snapshot.outing.id,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
      p_notes: nextNotes,
    });

    if (error) return error.message;
    await notifyPeersAndRefresh();
    return null;
  }

  async function handleAddComment(body: string): Promise<string | null> {
    if (!snapshot || !currentParticipantId || !guestToken) {
      return "Join the room first.";
    }
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.rpc("add_outing_comment", {
      p_outing_id: snapshot.outing.id,
      p_participant_id: currentParticipantId,
      p_guest_token: guestToken,
      p_body: body,
    });

    if (error) return error.message;
    await notifyPeersAndRefresh();
    return null;
  }

  if (!snapshot) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Assemble room not found
        </h1>
        <p className="mt-2.5 text-base text-ink-secondary">
          Check that the Assemble link was copied completely, or start a new
          room in seconds.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/new"
            className="btn-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-ink px-5 text-sm font-medium text-ink-on-accent"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Create Assemble room</span>
          </Link>
          <Link
            href="/o/demo-beach-day"
            className="btn-press inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] border border-border-strong bg-surface px-5 text-sm font-medium text-ink"
          >
            Open demo beach day
          </Link>
        </div>
      </div>
    );
  }

  const {
    outing,
    participants,
    pollOptions,
    pollVotes,
    checklistItems,
    comments,
  } = snapshot;

  const preset = getPresetById(outing.template_type);
  const host = participants.find((p) => p.is_host);
  const goingCount = participants.filter((p) => p.rsvp_status === "going").length;
  const participantMap = new Map(participants.map((p) => [p.id, p]));
  const currentParticipant = currentParticipantId
    ? participantMap.get(currentParticipantId) ?? null
    : null;

  const dateOptions = pollOptions.filter((o) => o.kind === "date");
  const placeOptions = pollOptions.filter((o) => o.kind === "place");

  const statusLabel =
    outing.status === "confirmed"
      ? "Confirmed"
      : outing.status === "completed"
        ? "Completed"
        : "Planning";

  const showCalendarButton =
    outing.status === "confirmed" || Boolean(outing.confirmed_date);

  return (
    <div
      data-accent={outing.accent_color}
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-12 lg:px-8"
    >
      {/* Polite screen-reader announcer for status updates */}
      <div className="sr-only" aria-live="polite">
        {copiedInvite ? "Assemble link copied to clipboard." : ""}
        {copiedHostLink ? "Private host recovery link copied." : ""}
      </div>

      <div className="preview-frame overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface">
        {/* Room header */}
        <div className="border-b border-hairline bg-accent-soft/75 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-md border border-accent-border bg-surface px-2.5 py-1 text-xs font-medium text-accent-ink">
                <PresetIcon name={preset.iconName} className="h-3.5 w-3.5" />
                <span>{preset.name}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium tabular-nums ${
                  outing.status === "confirmed"
                    ? "bg-accent text-ink-on-accent"
                    : "bg-surface text-ink-secondary"
                }`}
              >
                {outing.status === "confirmed" ? (
                  <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                ) : (
                  <Users aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                )}
                <span>
                  {statusLabel} ({goingCount} going)
                </span>
              </span>

              {isHost ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-accent-border bg-surface px-2.5 py-1 text-xs font-medium text-accent-ink">
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Host controls active</span>
                </span>
              ) : slug === DEMO_SLUG ? (
                <button
                  type="button"
                  onClick={enableDemoHostPreview}
                  className="btn-press inline-flex min-h-8 items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-accent hover:text-ink"
                >
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                  <span>Preview host controls</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showCalendarButton ? (
                <>
                  <a
                    href={buildGoogleCalendarUrl(
                      outing,
                      typeof window !== "undefined"
                        ? `${window.location.origin}/o/${slug}`
                        : `https://assemble.app/o/${slug}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 text-xs font-medium text-ink hover:border-accent"
                  >
                    <CalendarPlus
                      aria-hidden="true"
                      className="h-4 w-4 text-accent"
                    />
                    <span>Add to Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      downloadOutingIcs(
                        outing,
                        `${window.location.origin}/o/${slug}`
                      )
                    }
                    className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-hairline bg-surface px-3 text-xs font-medium text-ink-secondary hover:border-accent hover:text-ink"
                  >
                    <span>.ics file</span>
                  </button>
                </>
              ) : null}

              {isHost &&
              hostToken &&
              hostToken !== "jwt-authenticated" &&
              slug !== DEMO_SLUG ? (
                <button
                  type="button"
                  onClick={handleCopyHostRecovery}
                  className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
                >
                  {copiedHostLink ? (
                    <>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                      <span>Host link copied</span>
                    </>
                  ) : (
                    <>
                      <KeyRound
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-ink-secondary"
                      />
                      <span>Save host link</span>
                    </>
                  )}
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-ink-on-accent hover:bg-accent-hover"
              >
                {copiedInvite ? (
                  <>
                    <Check aria-hidden="true" className="h-4 w-4" />
                    <span>Assemble link copied</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-4 w-4" />
                    <span>Copy Assemble link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {outing.title}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Assembled by{" "}
            <span className="font-medium text-ink">
              {host?.display_name ?? "Host"}
            </span>
          </p>

          {/* Locked / Confirmed decision summary */}
          {outing.confirmed_date || outing.confirmed_location ? (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[var(--radius-control)] border border-accent-border bg-surface/90 px-3.5 py-2.5 text-sm">
              {outing.confirmed_date ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-accent" />
                  <span>When: {outing.confirmed_date}</span>
                </span>
              ) : null}
              {outing.confirmed_location ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-accent" />
                  <span>Where: {outing.confirmed_location}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Host management bar */}
        {isHost ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-subtle/65 px-5 py-3 sm:px-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink-secondary">
                Plan status:
              </span>
              {(["planning", "confirmed", "completed"] as OutingStatus[]).map(
                (st) => {
                  const active = outing.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      aria-pressed={active}
                      onClick={() => void handleHostUpdateStatus(st)}
                      className={`btn-press min-h-9 rounded-lg px-3 text-xs font-medium capitalize ${
                        active
                          ? "bg-ink text-ink-on-accent"
                          : "border border-hairline bg-surface text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {st}
                    </button>
                  );
                }
              )}
            </div>

            <button
              type="button"
              aria-pressed={outing.is_room_locked}
              onClick={() =>
                void handleHostUpdateStatus(
                  outing.status,
                  !outing.is_room_locked
                )
              }
              className={`btn-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                outing.is_room_locked
                  ? "border-accent bg-accent-soft text-accent-ink"
                  : "border-hairline bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {outing.is_room_locked ? (
                <>
                  <LockOpen aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Unlock new joins</span>
                </>
              ) : (
                <>
                  <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Lock room</span>
                </>
              )}
            </button>
          </div>
        ) : null}

        {actionError ? (
          <div
            role="alert"
            className="border-b border-danger-border bg-danger-bg px-5 py-3 text-xs font-medium text-danger sm:px-7"
          >
            {actionError}
          </div>
        ) : null}

        {/* Guest join + Crew RSVPs + Live presence */}
        <JoinAndCrewSection
          participants={participants}
          currentParticipant={currentParticipant}
          onlineParticipantIds={onlineParticipantIds}
          onlineViewerCount={onlineViewerCount}
          isRoomLocked={outing.is_room_locked}
          joinInputRef={joinInputRef}
          joinPromptMessage={joinPromptMessage}
          onJoinNew={handleJoinNew}
          onRejoinExisting={handleRejoinExisting}
          onChangeRsvp={handleChangeRsvp}
        />

        {/* Collaborative blocks */}
        <div className="divide-y divide-hairline px-5 sm:px-7">
          {outing.enabled_blocks.includes("date_poll") ? (
            <PollSection
              kind="date"
              title="Date & time poll"
              placeholder={
                preset.sampleDateOptions[0] ?? "Sat, Aug 15 at 2:00 PM"
              }
              options={dateOptions}
              votes={pollVotes}
              participantMap={participantMap}
              currentParticipantId={currentParticipantId}
              isHost={isHost}
              isRoomLocked={outing.is_room_locked}
              onToggleVote={handleToggleVote}
              onAddOption={handleAddPollOption}
              onHostToggleLock={handleHostToggleLockOption}
              onRequireJoin={requireJoin}
            />
          ) : null}

          {outing.enabled_blocks.includes("place_poll") ? (
            <PollSection
              kind="place"
              title={preset.placePollTitle}
              placeholder={preset.placePollHint}
              options={placeOptions}
              votes={pollVotes}
              participantMap={participantMap}
              currentParticipantId={currentParticipantId}
              isHost={isHost}
              isRoomLocked={outing.is_room_locked}
              onToggleVote={handleToggleVote}
              onAddOption={handleAddPollOption}
              onHostToggleLock={handleHostToggleLockOption}
              onRequireJoin={requireJoin}
            />
          ) : null}

          {outing.enabled_blocks.includes("bring_list") ? (
            <ChecklistSection
              items={checklistItems}
              participantMap={participantMap}
              currentParticipantId={currentParticipantId}
              onAddItem={handleAddChecklistItem}
              onToggleClaim={handleToggleChecklistClaim}
              onToggleDone={handleToggleChecklistDone}
              onRequireJoin={requireJoin}
            />
          ) : null}

          <NotesAndComments
            showNotes={outing.enabled_blocks.includes("notes")}
            notes={outing.notes}
            comments={comments}
            participantMap={participantMap}
            currentParticipantId={currentParticipantId}
            onSaveNotes={handleSaveNotes}
            onAddComment={handleAddComment}
            onRequireJoin={requireJoin}
          />
        </div>
      </div>
    </div>
  );
}
