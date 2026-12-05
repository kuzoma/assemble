import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  DEMO_SLUG,
  ROOM_SESSIONS_STORAGE_KEY,
  type StoredRoomSession,
} from "@/lib/supabase/types";

const memoryFallback: Record<string, StoredRoomSession> = {};

export function getAllStoredRoomSessions(): Record<string, StoredRoomSession> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ROOM_SESSIONS_STORAGE_KEY);
    if (!raw) return { ...memoryFallback };
    return {
      ...memoryFallback,
      ...(JSON.parse(raw) as Record<string, StoredRoomSession>),
    };
  } catch {
    return { ...memoryFallback };
  }
}

export function getRoomSession(slug: string): StoredRoomSession {
  const all = getAllStoredRoomSessions();
  return all[slug] ?? {};
}

export function saveRoomSession(
  slug: string,
  patch: Partial<StoredRoomSession>
): StoredRoomSession {
  const all = getAllStoredRoomSessions();
  const merged: StoredRoomSession = {
    ...(all[slug] ?? {}),
    ...patch,
  };
  memoryFallback[slug] = merged;

  if (typeof window !== "undefined") {
    try {
      all[slug] = merged;
      window.localStorage.setItem(
        ROOM_SESSIONS_STORAGE_KEY,
        JSON.stringify(all)
      );
      window.dispatchEvent(new Event("assemble-session-change"));
    } catch {
      // Private browsing mode fallback
    }
  }

  return merged;
}

export async function syncAllLocalSessionsToAccount(): Promise<void> {
  const sessions = getAllStoredRoomSessions();
  const slugs = Object.keys(sessions).filter((s) => s && s !== DEMO_SLUG);
  if (slugs.length === 0) return;

  const supabase = getSupabaseBrowserClient();
  await Promise.all(
    slugs.map(async (slug) => {
      const entry = sessions[slug];
      if (!entry.hostToken && !entry.participantId) return;
      try {
        await supabase.rpc("sync_local_session_to_account", {
          p_slug: slug,
          p_host_token: entry.hostToken ?? null,
          p_participant_id: entry.participantId ?? null,
          p_guest_token: entry.guestToken ?? null,
        });
      } catch {
        // Ignore stale or deleted rooms
      }
    })
  );
}
