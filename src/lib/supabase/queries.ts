import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ChecklistItemRow,
  CommentRow,
  OutingRow,
  OutingSnapshot,
  ParticipantRow,
  PollOptionRow,
  PollVoteRow,
} from "@/lib/supabase/types";

export async function fetchOutingSnapshotBySlug(
  slug: string
): Promise<OutingSnapshot | null> {
  const supabase = createSupabaseServerClient();

  const { data: outing, error: outingError } = await supabase
    .from("outings")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<OutingRow>();

  if (outingError || !outing) {
    return null;
  }

  const [
    participantsRes,
    optionsRes,
    votesRes,
    checklistRes,
    commentsRes,
  ] = await Promise.all([
    supabase
      .from("participants")
      .select("*")
      .eq("outing_id", outing.id)
      .order("joined_at", { ascending: true })
      .returns<ParticipantRow[]>(),
    supabase
      .from("poll_options")
      .select("*")
      .eq("outing_id", outing.id)
      .order("created_at", { ascending: true })
      .returns<PollOptionRow[]>(),
    supabase
      .from("poll_votes")
      .select("*")
      .eq("outing_id", outing.id)
      .returns<PollVoteRow[]>(),
    supabase
      .from("checklist_items")
      .select("*")
      .eq("outing_id", outing.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .returns<ChecklistItemRow[]>(),
    supabase
      .from("comments")
      .select("*")
      .eq("outing_id", outing.id)
      .order("created_at", { ascending: true })
      .returns<CommentRow[]>(),
  ]);

  return {
    outing,
    participants: participantsRes.data ?? [],
    pollOptions: optionsRes.data ?? [],
    pollVotes: votesRes.data ?? [],
    checklistItems: checklistRes.data ?? [],
    comments: commentsRes.data ?? [],
  };
}
