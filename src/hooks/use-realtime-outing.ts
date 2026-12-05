"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  ChecklistItemRow,
  CommentRow,
  OutingRow,
  OutingSnapshot,
  ParticipantRow,
  PollOptionRow,
  PollVoteRow,
} from "@/lib/supabase/types";

interface PresencePayload {
  participantId: string | null;
  joinedAt: number;
}

export function useRealtimeOuting(
  initialSnapshot: OutingSnapshot | null,
  currentParticipantId: string | null
) {
  const [snapshot, setSnapshot] = useState<OutingSnapshot | null>(
    initialSnapshot
  );
  const [onlineViewerCount, setOnlineViewerCount] = useState<number>(1);
  const [onlineParticipantIds, setOnlineParticipantIds] = useState<string[]>(
    []
  );

  const channelRef = useRef<RealtimeChannel | null>(null);
  const refreshTimerRef = useRef<number | null>(null);
  const participantIdRef = useRef<string | null>(currentParticipantId);
  const outingId = initialSnapshot?.outing.id ?? null;

  const refreshSnapshot = useCallback(async () => {
    if (!outingId) return;
    const supabase = getSupabaseBrowserClient();

    const [
      outingRes,
      participantsRes,
      optionsRes,
      votesRes,
      checklistRes,
      commentsRes,
    ] = await Promise.all([
      supabase.from("outings").select("*").eq("id", outingId).maybeSingle<OutingRow>(),
      supabase
        .from("participants")
        .select("*")
        .eq("outing_id", outingId)
        .order("joined_at", { ascending: true })
        .returns<ParticipantRow[]>(),
      supabase
        .from("poll_options")
        .select("*")
        .eq("outing_id", outingId)
        .order("created_at", { ascending: true })
        .returns<PollOptionRow[]>(),
      supabase
        .from("poll_votes")
        .select("*")
        .eq("outing_id", outingId)
        .returns<PollVoteRow[]>(),
      supabase
        .from("checklist_items")
        .select("*")
        .eq("outing_id", outingId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true })
        .returns<ChecklistItemRow[]>(),
      supabase
        .from("comments")
        .select("*")
        .eq("outing_id", outingId)
        .order("created_at", { ascending: true })
        .returns<CommentRow[]>(),
    ]);

    if (!outingRes.data) return;

    setSnapshot({
      outing: outingRes.data,
      participants: participantsRes.data ?? [],
      pollOptions: optionsRes.data ?? [],
      pollVotes: votesRes.data ?? [],
      checklistItems: checklistRes.data ?? [],
      comments: commentsRes.data ?? [],
    });
  }, [outingId]);

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      void refreshSnapshot();
    }, 80);
  }, [refreshSnapshot]);

  const notifyPeersAndRefresh = useCallback(async () => {
    await refreshSnapshot();
    if (channelRef.current) {
      void channelRef.current.send({
        type: "broadcast",
        event: "room-sync",
        payload: { ts: Date.now() },
      });
    }
  }, [refreshSnapshot]);

  useEffect(() => {
    if (!outingId) return;

    const supabase = getSupabaseBrowserClient();
    const channel = supabase.channel(`assemble-room:${outingId}`, {
      config: {
        broadcast: { self: false },
        presence: { key: crypto.randomUUID() },
      },
    });

    channelRef.current = channel;

    const syncPresence = () => {
      const state = channel.presenceState<PresencePayload>();
      const keys = Object.keys(state);
      const ids = new Set<string>();
      for (const k of keys) {
        for (const meta of state[k] ?? []) {
          if (meta.participantId) {
            ids.add(meta.participantId);
          }
        }
      }
      setOnlineViewerCount(Math.max(1, keys.length));
      setOnlineParticipantIds(Array.from(ids));
    };

    channel
      .on("presence", { event: "sync" }, syncPresence)
      .on("broadcast", { event: "room-sync" }, () => {
        scheduleRefresh();
      })
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "outings",
          filter: `id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "participants",
          filter: `outing_id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "poll_options",
          filter: `outing_id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "poll_votes",
          filter: `outing_id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "checklist_items",
          filter: `outing_id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `outing_id=eq.${outingId}`,
        },
        () => scheduleRefresh()
      )
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            participantId: participantIdRef.current,
            joinedAt: Date.now(),
          });
        }
      });

    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [outingId, scheduleRefresh]);

  useEffect(() => {
    participantIdRef.current = currentParticipantId;
    const channel = channelRef.current;
    if (!channel) return;
    void channel.track({
      participantId: currentParticipantId,
      joinedAt: Date.now(),
    });
  }, [currentParticipantId]);

  return {
    snapshot,
    setSnapshot,
    onlineViewerCount,
    onlineParticipantIds,
    notifyPeersAndRefresh,
  };
}
