"use client";

import { useState } from "react";
import { Check, ListChecks, Plus } from "lucide-react";
import type { ChecklistItemRow, ParticipantRow } from "@/lib/supabase/types";

interface ChecklistSectionProps {
  items: ChecklistItemRow[];
  participantMap: Map<string, ParticipantRow>;
  currentParticipantId: string | null;
  onAddItem: (label: string) => Promise<string | null>;
  onToggleClaim: (itemId: string) => Promise<string | null>;
  onToggleDone: (itemId: string) => Promise<string | null>;
  onRequireJoin: (reason: string) => void;
}

export function ChecklistSection({
  items,
  participantMap,
  currentParticipantId,
  onAddItem,
  onToggleClaim,
  onToggleDone,
  onRequireJoin,
}: ChecklistSectionProps) {
  const [itemDraft, setItemDraft] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setFeedbackError(null);

    if (!currentParticipantId) {
      onRequireJoin("Enter your name above to add bring-list items.");
      return;
    }

    const trimmed = itemDraft.trim();
    if (!trimmed) return;

    setIsAdding(true);
    const err = await onAddItem(trimmed);
    setIsAdding(false);

    if (err) {
      setFeedbackError(err);
    } else {
      setItemDraft("");
    }
  }

  const claimedCount = items.filter((i) => i.claimed_by !== null).length;

  return (
    <section className="py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks aria-hidden="true" className="h-4.5 w-4.5 text-accent" />
          <h2 className="font-display text-lg font-semibold text-ink">
            Shared bring list
          </h2>
        </div>
        {items.length > 0 ? (
          <span className="text-xs font-medium text-ink-secondary tabular-nums">
            {claimedCount} of {items.length} claimed
          </span>
        ) : null}
      </div>

      {feedbackError ? (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {feedbackError}
        </p>
      ) : null}

      {items.length > 0 ? (
        <ul className="mt-3 divide-y divide-hairline">
          {items.map((item) => {
            const claimer = item.claimed_by
              ? participantMap.get(item.claimed_by)
              : null;
            const claimedByMe =
              Boolean(currentParticipantId) &&
              item.claimed_by === currentParticipantId;
            const claimedByOther = Boolean(item.claimed_by) && !claimedByMe;

            return (
              <li
                key={item.id}
                className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.is_done}
                    aria-label={`Mark ${item.label} as ${
                      item.is_done ? "not packed" : "packed"
                    }`}
                    onClick={async () => {
                      if (!currentParticipantId) {
                        onRequireJoin("Enter your name above to check off items.");
                        return;
                      }
                      setFeedbackError(null);
                      const err = await onToggleDone(item.id);
                      if (err) setFeedbackError(err);
                    }}
                    className={`btn-press flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                      item.is_done
                        ? "border-accent bg-accent text-ink-on-accent"
                        : "border-border-strong bg-surface"
                    }`}
                  >
                    {item.is_done ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.5} />
                    ) : null}
                  </button>

                  <span
                    className={`truncate ${
                      item.is_done ? "text-ink-muted line-through" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                {claimedByOther ? (
                  <span className="shrink-0 rounded-md bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                    {claimer?.display_name ?? "Claimed"}
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-pressed={claimedByMe}
                    onClick={async () => {
                      if (!currentParticipantId) {
                        onRequireJoin(
                          "Enter your name above to claim what you are bringing."
                        );
                        return;
                      }
                      setFeedbackError(null);
                      const err = await onToggleClaim(item.id);
                      if (err) setFeedbackError(err);
                    }}
                    className={`btn-press inline-flex min-h-9 shrink-0 items-center rounded-[var(--radius-control)] px-3 text-xs font-medium ${
                      claimedByMe
                        ? "border border-accent-border bg-accent-soft text-accent-ink"
                        : "border border-border-strong bg-surface text-ink hover:border-accent"
                    }`}
                  >
                    {claimedByMe ? "Claimed by you" : "Claim"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">
          No items listed yet. Add anything the group should bring below.
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-3.5 flex gap-2">
        <label htmlFor="add-checklist-item" className="sr-only">
          Add item to shared bring list
        </label>
        <input
          id="add-checklist-item"
          type="text"
          maxLength={80}
          value={itemDraft}
          onChange={(e) => setItemDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.nativeEvent.isComposing) {
              return;
            }
          }}
          placeholder="Add an item (e.g. Extra chairs, Sparkling water)"
          className="block min-h-11 flex-1 rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
        />
        <button
          type="submit"
          disabled={isAdding}
          className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 text-sm font-medium text-ink hover:border-accent disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span>{isAdding ? "Adding..." : "Add"}</span>
        </button>
      </form>
    </section>
  );
}
