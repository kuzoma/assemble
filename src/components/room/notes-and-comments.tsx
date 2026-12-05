"use client";

import { useState } from "react";
import { FileText, MessageSquare, Pencil, Send } from "lucide-react";
import type { CommentRow, ParticipantRow } from "@/lib/supabase/types";

interface NotesAndCommentsProps {
  showNotes: boolean;
  notes: string;
  comments: CommentRow[];
  participantMap: Map<string, ParticipantRow>;
  currentParticipantId: string | null;
  onSaveNotes: (nextNotes: string) => Promise<string | null>;
  onAddComment: (body: string) => Promise<string | null>;
  onRequireJoin: (reason: string) => void;
}

function formatCommentTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function NotesAndComments({
  showNotes,
  notes,
  comments,
  participantMap,
  currentParticipantId,
  onSaveNotes,
  onAddComment,
  onRequireJoin,
}: NotesAndCommentsProps) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(notes);
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const [commentDraft, setCommentDraft] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  async function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault();
    setNotesError(null);
    setIsSavingNotes(true);
    const err = await onSaveNotes(notesDraft);
    setIsSavingNotes(false);
    if (err) {
      setNotesError(err);
    } else {
      setEditingNotes(false);
    }
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    setCommentError(null);

    if (!currentParticipantId) {
      onRequireJoin("Enter your name above to post a message in the room.");
      return;
    }

    const trimmed = commentDraft.trim();
    if (!trimmed) return;

    setIsPostingComment(true);
    const err = await onAddComment(trimmed);
    setIsPostingComment(false);

    if (err) {
      setCommentError(err);
    } else {
      setCommentDraft("");
    }
  }

  return (
    <>
      {showNotes ? (
        <section className="py-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText aria-hidden="true" className="h-4.5 w-4.5 text-accent" />
              <h2 className="font-display text-lg font-semibold text-ink">
                Logistics &amp; notes
              </h2>
            </div>

            {!editingNotes ? (
              <button
                type="button"
                onClick={() => {
                  if (!currentParticipantId) {
                    onRequireJoin("Enter your name above to edit logistics notes.");
                    return;
                  }
                  setNotesDraft(notes);
                  setEditingNotes(true);
                }}
                className="btn-press inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-hairline bg-canvas px-3 text-xs font-medium text-ink hover:border-accent"
              >
                <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{notes ? "Edit note" : "Add note"}</span>
              </button>
            ) : null}
          </div>

          {editingNotes ? (
            <form onSubmit={handleSaveNotes} className="mt-3 space-y-2.5">
              <label htmlFor="room-notes-editor" className="sr-only">
                Logistics note
              </label>
              <textarea
                id="room-notes-editor"
                rows={3}
                maxLength={1000}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Meeting point, parking tips, dietary notes, or house rules..."
                className="block w-full rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted"
              />
              {notesError ? (
                <p role="alert" className="text-xs font-medium text-danger">
                  {notesError}
                </p>
              ) : null}
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSavingNotes}
                  className="btn-press inline-flex min-h-10 items-center rounded-[var(--radius-control)] bg-accent px-4 text-xs font-medium text-ink-on-accent hover:bg-accent-hover disabled:opacity-50"
                >
                  {isSavingNotes ? "Saving..." : "Save note"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNotes(false);
                    setNotesError(null);
                  }}
                  className="inline-flex min-h-10 items-center rounded-[var(--radius-control)] px-3 text-xs font-medium text-ink-secondary hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : notes ? (
            <p className="mt-2.5 max-w-[65ch] whitespace-pre-wrap text-sm leading-relaxed text-ink-secondary">
              {notes}
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              No logistics note added yet.
            </p>
          )}
        </section>
      ) : null}

      <section className="py-5">
        <div className="flex items-center gap-2">
          <MessageSquare aria-hidden="true" className="h-4.5 w-4.5 text-accent" />
          <h2 className="font-display text-lg font-semibold text-ink tabular-nums">
            Room comments ({comments.length})
          </h2>
        </div>

        {comments.length > 0 ? (
          <ul className="mt-3.5 space-y-2.5">
            {comments.map((c) => {
              const author = participantMap.get(c.participant_id);
              return (
                <li
                  key={c.id}
                  className="rounded-[var(--radius-control)] border border-hairline bg-canvas p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      {author?.display_name ?? "Friend"}
                    </span>
                    <span className="text-[11px] text-ink-muted tabular-nums">
                      {formatCommentTime(c.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-ink-secondary">
                    {c.body}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            No comments yet. Keep rideshares, arrival times, or side notes here.
          </p>
        )}

        <form onSubmit={handlePostComment} className="mt-3.5 flex gap-2">
          <label htmlFor="room-comment-input" className="sr-only">
            Write a comment
          </label>
          <input
            id="room-comment-input"
            type="text"
            maxLength={500}
            value={commentDraft}
            onChange={(e) => {
              setCommentDraft(e.target.value);
              if (commentError) setCommentError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.nativeEvent.isComposing) {
                return;
              }
            }}
            placeholder="Drop a quick note for the crew..."
            className="block min-h-11 flex-1 rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={isPostingComment}
            className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] bg-ink px-4 text-sm font-medium text-ink-on-accent hover:opacity-90 disabled:opacity-50"
          >
            <Send aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{isPostingComment ? "Sending..." : "Post"}</span>
          </button>
        </form>

        {commentError ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {commentError}
          </p>
        ) : null}
      </section>
    </>
  );
}
