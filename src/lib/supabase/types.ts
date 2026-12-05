import type { AccentKey, BlockType, PresetId } from "@/lib/presets";

export type OutingStatus = "planning" | "confirmed" | "completed";
export type RsvpStatus = "going" | "maybe" | "out";
export type PollKind = "date" | "place";

export interface OutingRow {
  id: string;
  slug: string;
  title: string;
  template_type: PresetId;
  accent_color: AccentKey;
  status: OutingStatus;
  is_room_locked: boolean;
  enabled_blocks: BlockType[];
  confirmed_date: string | null;
  confirmed_location: string | null;
  notes: string;
  created_at: string;
}

export interface ParticipantRow {
  id: string;
  outing_id: string;
  display_name: string;
  avatar_color: AccentKey;
  rsvp_status: RsvpStatus;
  is_host: boolean;
  joined_at: string;
}

export interface PollOptionRow {
  id: string;
  outing_id: string;
  kind: PollKind;
  label: string;
  details: string | null;
  url: string | null;
  is_locked: boolean;
  created_by: string | null;
  created_at: string;
}

export interface PollVoteRow {
  id: string;
  outing_id: string;
  option_id: string;
  participant_id: string;
  created_at: string;
}

export interface ChecklistItemRow {
  id: string;
  outing_id: string;
  label: string;
  claimed_by: string | null;
  is_done: boolean;
  sort_order: number;
  created_at: string;
}

export interface CommentRow {
  id: string;
  outing_id: string;
  participant_id: string;
  body: string;
  created_at: string;
}

export interface AccountOutingRow {
  id: string;
  user_id: string;
  outing_id: string;
  participant_id: string | null;
  is_host: boolean;
  last_opened_at: string;
  created_at: string;
}

export interface OutingSnapshot {
  outing: OutingRow;
  participants: ParticipantRow[];
  pollOptions: PollOptionRow[];
  pollVotes: PollVoteRow[];
  checklistItems: ChecklistItemRow[];
  comments: CommentRow[];
}

export interface StoredRoomSession {
  hostToken?: string;
  participantId?: string;
  guestToken?: string;
}

export const ROOM_SESSIONS_STORAGE_KEY = "assemble:room-sessions:v1";
export const DEMO_SLUG = "demo-beach-day";
export const DEMO_PUBLIC_HOST_TOKEN = "assemble-demo-host-token";
