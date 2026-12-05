"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, X } from "lucide-react";
import { PresetIcon } from "@/components/preset-icon";
import {
  ACCENT_PALETTES,
  BLOCK_DEFINITIONS,
  getPresetById,
  OUTING_PRESETS,
  type AccentKey,
  type BlockType,
  type PresetId,
} from "@/lib/presets";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveRoomSession } from "@/lib/supabase/session-storage";
import { generateOutingSlug, generateRandomToken } from "@/lib/utils";
import { createOutingSchema } from "@/lib/validation";

const ALL_BLOCKS: BlockType[] = ["date_poll", "place_poll", "bring_list", "notes"];
const ACCENT_KEYS = Object.keys(ACCENT_PALETTES) as AccentKey[];

interface CreateOutingFormProps {
  initialPresetId: PresetId;
}

type FieldErrors = Partial<
  Record<"title" | "hostName" | "enabledBlocks" | "notes" | "starterItems", string>
>;

export function CreateOutingForm({ initialPresetId }: CreateOutingFormProps) {
  const router = useRouter();
  const initialPreset = getPresetById(initialPresetId);

  const [presetId, setPresetId] = useState<PresetId>(initialPreset.id);
  const [customAccent, setCustomAccent] = useState<AccentKey>("teal");
  const [title, setTitle] = useState("");
  const [hostName, setHostName] = useState("");
  const [enabledBlocks, setEnabledBlocks] = useState<BlockType[]>(
    initialPreset.defaultBlocks
  );
  const [starterItems, setStarterItems] = useState<string[]>(
    initialPreset.starterItems
  );
  const [newItemDraft, setNewItemDraft] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const hostInputRef = useRef<HTMLInputElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const activePreset = getPresetById(presetId);
  const activeAccentKey: AccentKey =
    presetId === "custom" ? customAccent : activePreset.accentKey;

  function handleSelectPreset(nextId: PresetId) {
    const nextPreset = getPresetById(nextId);
    setPresetId(nextPreset.id);
    setEnabledBlocks([...nextPreset.defaultBlocks]);
    setStarterItems([...nextPreset.starterItems]);
    if (hasSubmitted) {
      clearFieldError("enabledBlocks");
    }
  }

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function toggleBlock(block: BlockType) {
    setEnabledBlocks((prev) => {
      const exists = prev.includes(block);
      const next = exists ? prev.filter((b) => b !== block) : [...prev, block];
      if (next.length > 0) {
        clearFieldError("enabledBlocks");
      }
      return next;
    });
  }

  function addStarterItem() {
    const trimmed = newItemDraft.trim();
    if (!trimmed) return;
    if (starterItems.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setNewItemDraft("");
      return;
    }
    setStarterItems((prev) => [...prev, trimmed.slice(0, 60)]);
    setNewItemDraft("");
    clearFieldError("starterItems");
  }

  function removeStarterItem(index: number) {
    setStarterItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHasSubmitted(true);
    setSubmitError(null);

    const parsed = createOutingSchema.safeParse({
      presetId,
      accentKey: activeAccentKey,
      title,
      hostName,
      enabledBlocks,
      starterItems: enabledBlocks.includes("bring_list") ? starterItems : [],
      notes: enabledBlocks.includes("notes") ? notes : "",
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);

      const errorCount = Object.keys(nextErrors).length;
      if (errorCount > 1) {
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
      } else if (nextErrors.title) {
        titleInputRef.current?.focus();
      } else if (nextErrors.hostName) {
        hostInputRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const slug = generateOutingSlug(parsed.data.title, parsed.data.presetId);
    const hostToken = generateRandomToken(24);
    const guestToken = generateRandomToken(24);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.rpc("create_outing_room", {
        p_slug: slug,
        p_title: parsed.data.title,
        p_template_type: parsed.data.presetId,
        p_accent_color: parsed.data.accentKey,
        p_enabled_blocks: parsed.data.enabledBlocks,
        p_starter_items: parsed.data.starterItems,
        p_notes: parsed.data.notes,
        p_host_name: parsed.data.hostName,
        p_host_token: hostToken,
        p_guest_token: guestToken,
      });

      if (error || !data) {
        setSubmitError(
          error?.message ||
            "Could not save the outing room right now. Check your connection and try again."
        );
        setIsSubmitting(false);
        return;
      }

      const result = data as {
        outing_id: string;
        slug: string;
        host_participant_id: string;
      };

      saveRoomSession(result.slug, {
        hostToken,
        participantId: result.host_participant_id,
        guestToken,
      });

      router.push(`/o/${result.slug}`);
    } catch {
      setSubmitError(
        "Network error while creating the room. Your entries are still here, so try submitting again."
      );
      setIsSubmitting(false);
    }
  }

  const errorEntries = Object.entries(errors) as [keyof FieldErrors, string][];

  return (
    <div
      data-accent={activeAccentKey}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8"
    >
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          Create an Assemble room
        </h1>
        <p className="mt-2 text-base text-ink-secondary">
          Choose a preset, name the plan, and pick which blocks appear when
          your crew opens the link.
        </p>
      </div>

      {/* Preset selector chips wrap cleanly on narrow viewports */}
      <div className="mt-7">
        <span
          id="preset-group-label"
          className="block text-sm font-medium text-ink"
        >
          Outing preset
        </span>
        <div
          role="radiogroup"
          aria-labelledby="preset-group-label"
          className="mt-2.5 flex flex-wrap gap-2"
        >
          {OUTING_PRESETS.map((preset) => {
            const selected = preset.id === presetId;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                data-accent={
                  preset.id === "custom" ? customAccent : preset.accentKey
                }
                onClick={() => handleSelectPreset(preset.id)}
                className={`btn-press inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border px-3.5 py-2 text-sm font-medium ${
                  selected
                    ? "border-accent bg-accent-soft text-accent-ink"
                    : "border-hairline bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                }`}
              >
                <PresetIcon name={preset.iconName} className="h-4 w-4" />
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom accent picker when Custom preset is selected */}
      {presetId === "custom" ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-hairline bg-surface p-4 sm:p-5">
          <span
            id="accent-picker-label"
            className="block text-sm font-medium text-ink"
          >
            Room accent color
          </span>
          <div
            role="radiogroup"
            aria-labelledby="accent-picker-label"
            className="mt-3 flex flex-wrap gap-2"
          >
            {ACCENT_KEYS.map((key) => {
              const palette = ACCENT_PALETTES[key];
              const selected = customAccent === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-accent={key}
                  onClick={() => setCustomAccent(key)}
                  className={`btn-press inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-sm ${
                    selected
                      ? "border-accent bg-accent-soft font-medium text-accent-ink"
                      : "border-hairline bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full bg-accent"
                  />
                  <span>{palette.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Main form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-7 lg:col-span-7"
        >
          {submitError ? (
            <div
              role="alert"
              className="rounded-[var(--radius-card)] border border-danger-border bg-danger-bg p-4 text-sm text-danger"
            >
              {submitError}
            </div>
          ) : null}

          {errorEntries.length > 1 ? (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              className="rounded-[var(--radius-card)] border border-danger-border bg-danger-bg p-4 text-sm text-danger"
            >
              <p className="font-semibold">
                Fix {errorEntries.length} fields before creating your room:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {errorEntries.map(([field, msg]) => (
                  <li key={field}>
                    <a
                      href={`#field-${field}`}
                      className="underline hover:opacity-80"
                    >
                      {msg}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="rounded-[var(--radius-card)] border border-hairline bg-surface p-5 sm:p-6 space-y-5">
            <div>
              <label
                htmlFor="field-title"
                className="block text-sm font-medium text-ink"
              >
                Outing title <span className="text-danger">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="field-title"
                name="title"
                type="text"
                required
                maxLength={80}
                autoComplete="off"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (hasSubmitted && e.target.value.trim().length >= 2) {
                    clearFieldError("title");
                  }
                }}
                placeholder={activePreset.placeholderTitle}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "error-title" : "hint-title"}
                className={`mt-1.5 block min-h-11 w-full rounded-[var(--radius-control)] border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted ${
                  errors.title ? "border-danger" : "border-border-strong"
                }`}
              />
              {errors.title ? (
                <p id="error-title" role="alert" className="mt-1.5 text-sm text-danger">
                  {errors.title}
                </p>
              ) : (
                <p id="hint-title" className="mt-1.5 text-xs text-ink-muted">
                  Keep it concrete so friends recognize it in a link preview.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-hostName"
                className="block text-sm font-medium text-ink"
              >
                Your name <span className="text-danger">*</span>
              </label>
              <input
                ref={hostInputRef}
                id="field-hostName"
                name="hostName"
                type="text"
                required
                maxLength={40}
                autoComplete="given-name"
                value={hostName}
                onChange={(e) => {
                  setHostName(e.target.value);
                  if (hasSubmitted && e.target.value.trim().length >= 1) {
                    clearFieldError("hostName");
                  }
                }}
                placeholder="Alex"
                aria-invalid={Boolean(errors.hostName)}
                aria-describedby={errors.hostName ? "error-hostName" : "hint-hostName"}
                className={`mt-1.5 block min-h-11 w-full rounded-[var(--radius-control)] border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted ${
                  errors.hostName ? "border-danger" : "border-border-strong"
                }`}
              />
              {errors.hostName ? (
                <p id="error-hostName" role="alert" className="mt-1.5 text-sm text-danger">
                  {errors.hostName}
                </p>
              ) : (
                <p id="hint-hostName" className="mt-1.5 text-xs text-ink-muted">
                  Shown as the host. You will automatically be marked as Going.
                </p>
              )}
            </div>
          </div>

          {/* Toggleable room blocks */}
          <fieldset
            id="field-enabledBlocks"
            aria-describedby={errors.enabledBlocks ? "error-enabledBlocks" : undefined}
            className="rounded-[var(--radius-card)] border border-hairline bg-surface p-5 sm:p-6"
          >
            <legend className="px-1 text-sm font-medium text-ink">
              Assemble room blocks
            </legend>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Switch on the tools this outing needs.
            </p>

            {errors.enabledBlocks ? (
              <p
                id="error-enabledBlocks"
                role="alert"
                className="mt-2 text-sm text-danger"
              >
                {errors.enabledBlocks}
              </p>
            ) : null}

            <div className="mt-4 divide-y divide-hairline">
              {ALL_BLOCKS.map((blockId) => {
                const def = BLOCK_DEFINITIONS[blockId];
                const checked = enabledBlocks.includes(blockId);
                const labelText =
                  blockId === "place_poll"
                    ? activePreset.placePollTitle
                    : def.label;

                return (
                  <label
                    key={blockId}
                    htmlFor={`block-${blockId}`}
                    className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3"
                  >
                    <span>
                      <span className="block text-sm font-medium text-ink">
                        {labelText}
                      </span>
                      <span className="block text-xs text-ink-secondary">
                        {def.description}
                      </span>
                    </span>
                    <input
                      id={`block-${blockId}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBlock(blockId)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                        checked
                          ? "border-accent bg-accent justify-end"
                          : "border-border-strong bg-subtle justify-start"
                      }`}
                    >
                      <span className="h-4.5 w-4.5 rounded-full bg-surface shadow-xs" />
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Progressive disclosure: Starter bring items */}
          {enabledBlocks.includes("bring_list") ? (
            <div className="rounded-[var(--radius-card)] border border-hairline bg-surface p-5 sm:p-6">
              <label
                htmlFor="starter-item-input"
                className="block text-sm font-medium text-ink"
              >
                Starter bring list
              </label>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Pre-loaded for {activePreset.name}. Remove anything you do not
                need or add items now.
              </p>

              <div className="mt-3 flex gap-2">
                <input
                  id="starter-item-input"
                  type="text"
                  maxLength={60}
                  value={newItemDraft}
                  onChange={(e) => setNewItemDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (!e.nativeEvent.isComposing) {
                        addStarterItem();
                      }
                    }
                  }}
                  placeholder="Add an item (e.g. Board games, Ice)"
                  className="block min-h-11 flex-1 rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={addStarterItem}
                  className="btn-press inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 text-sm font-medium text-ink hover:border-accent"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Add</span>
                </button>
              </div>

              {starterItems.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {starterItems.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-accent-border bg-accent-soft pl-3 pr-1 py-1 text-sm text-accent-ink"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeStarterItem(idx)}
                        aria-label={`Remove ${item}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-accent-ink hover:bg-surface/70"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-ink-muted">
                  Starts blank. Anyone in the room can add items later.
                </p>
              )}
            </div>
          ) : null}

          {/* Progressive disclosure: Starting logistics note */}
          {enabledBlocks.includes("notes") ? (
            <div className="rounded-[var(--radius-card)] border border-hairline bg-surface p-5 sm:p-6">
              <label
                htmlFor="field-notes"
                className="block text-sm font-medium text-ink"
              >
                Logistics note <span className="text-ink-muted font-normal">(optional)</span>
              </label>
              <textarea
                id="field-notes"
                name="notes"
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={activePreset.placeholderNote}
                className="mt-1.5 block w-full rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-accent px-6 text-base font-medium text-ink-on-accent hover:bg-accent-hover disabled:opacity-50"
            >
              <span>
                {isSubmitting ? "Assembling room..." : "Create Assemble room"}
              </span>
            </button>
            <p className="text-xs text-ink-muted">
              Generates an unguessable Assemble link for your crew.
            </p>
          </div>
        </form>

        {/* Live room blueprint preview */}
        <aside
          aria-label="Live room summary"
          className="rounded-[var(--radius-card)] border border-hairline bg-surface lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-hairline bg-accent-soft/70 px-5 py-4">
            <div className="flex items-center justify-between gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-accent-border bg-surface text-accent-ink">
                <PresetIcon name={activePreset.iconName} className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-medium text-accent-ink">
                  {activePreset.name} Assemble room
                </p>
                <p className="text-xs text-ink-secondary">
                  {ACCENT_PALETTES[activeAccentKey].label}
                </p>
              </div>
            </div>
            <span className="rounded-md border border-accent-border bg-surface px-2.5 py-1 text-xs font-medium text-accent-ink">
              Planning
            </span>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                {title.trim() || activePreset.placeholderTitle}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Hosted by <span className="font-medium text-ink">{hostName.trim() || "You"}</span>
              </p>
            </div>

            <div className="border-t border-hairline pt-4">
              <p className="text-xs font-medium text-ink-secondary">
                Active room blocks ({enabledBlocks.length})
              </p>
              <ul className="mt-2.5 space-y-2">
                {enabledBlocks.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-2 text-sm text-ink"
                  >
                    <Check
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-accent"
                      strokeWidth={2.2}
                    />
                    <span>
                      {b === "place_poll"
                        ? activePreset.placePollTitle
                        : BLOCK_DEFINITIONS[b].label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {enabledBlocks.includes("bring_list") && starterItems.length > 0 ? (
              <div className="border-t border-hairline pt-4">
                <p className="text-xs font-medium text-ink-secondary tabular-nums">
                  Pre-filled checklist ({starterItems.length})
                </p>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  {starterItems.join(", ")}
                </p>
              </div>
            ) : null}

            {enabledBlocks.includes("notes") && notes.trim() ? (
              <div className="border-t border-hairline pt-4">
                <p className="text-xs font-medium text-ink-secondary">
                  Starting note
                </p>
                <p className="mt-1 text-sm text-ink-secondary">{notes.trim()}</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
