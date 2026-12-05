import {
  ROOM_SESSIONS_STORAGE_KEY,
  type StoredRoomSession,
} from "@/lib/supabase/types";

const memoryFallback: Record<string, StoredRoomSession> = {};

function readAllSessions(): Record<string, StoredRoomSession> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ROOM_SESSIONS_STORAGE_KEY);
    if (!raw) return { ...memoryFallback };
    return { ...memoryFallback, ...(JSON.parse(raw) as Record<string, StoredRoomSession>) };
  } catch {
    return { ...memoryFallback };
  }
}

export function getRoomSession(slug: string): StoredRoomSession {
  const all = readAllSessions();
  return all[slug] ?? {};
}

export function saveRoomSession(
  slug: string,
  patch: Partial<StoredRoomSession>
): StoredRoomSession {
  const all = readAllSessions();
  const merged: StoredRoomSession = {
    ...(all[slug] ?? {}),
    ...patch,
  };
  memoryFallback[slug] = merged;

  if (typeof window !== "undefined") {
    try {
      all[slug] = merged;
      window.localStorage.setItem(ROOM_SESSIONS_STORAGE_KEY, JSON.stringify(all));
      window.dispatchEvent(new Event("assemble-session-change"));
    } catch {
      // Private browsing mode: memoryFallback preserves session for current tab
    }
  }

  return merged;
}
