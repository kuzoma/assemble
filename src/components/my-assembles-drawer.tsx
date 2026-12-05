"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import {
  CalendarClock,
  CalendarPlus,
  Layers,
  LogIn,
  LogOut,
  MapPin,
  Trash2,
  X,
} from "lucide-react";
import { PresetIcon } from "@/components/preset-icon";
import { buildGoogleCalendarUrl } from "@/lib/ics";
import { getPresetById } from "@/lib/presets";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getAllStoredRoomSessions,
  syncAllLocalSessionsToAccount,
} from "@/lib/supabase/session-storage";
import {
  DEMO_SLUG,
  type OutingRow,
  type ParticipantRow,
  type RsvpStatus,
} from "@/lib/supabase/types";

interface DrawerAssembleItem {
  accountRowId: string | null;
  outing: OutingRow;
  isHost: boolean;
  rsvpStatus: RsvpStatus | null;
}

interface JoinedAccountRow {
  id: string;
  is_host: boolean;
  last_opened_at: string;
  outings: OutingRow | null;
  participants: Pick<ParticipantRow, "id" | "rsvp_status" | "display_name"> | null;
}

export function MyAssemblesDrawer() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<DrawerAssembleItem[]>([]);
  const [loading, setLoading] = useState(false);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const loadMyAssembles = useCallback(async (activeUser: User | null) => {
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const merged = new Map<string, DrawerAssembleItem>();

      if (activeUser) {
        const { data: accountRows } = await supabase
          .from("account_outings")
          .select(
            "id, is_host, last_opened_at, outings(*), participants(id, rsvp_status, display_name)"
          )
          .order("last_opened_at", { ascending: false })
          .returns<JoinedAccountRow[]>();

        for (const row of accountRows ?? []) {
          if (!row.outings || row.outings.slug === DEMO_SLUG) continue;
          merged.set(row.outings.slug, {
            accountRowId: row.id,
            outing: row.outings,
            isHost: row.is_host,
            rsvpStatus: row.participants?.rsvp_status ?? (row.is_host ? "going" : null),
          });
        }
      }

      // Also include any local sessions not yet in merged
      const localMap = getAllStoredRoomSessions();
      const missingSlugs = Object.keys(localMap).filter(
        (s) => s && s !== DEMO_SLUG && !merged.has(s)
      );

      if (missingSlugs.length > 0) {
        const { data: localOutings } = await supabase
          .from("outings")
          .select("*")
          .in("slug", missingSlugs)
          .order("created_at", { ascending: false })
          .returns<OutingRow[]>();

        const participantIds = missingSlugs
          .map((s) => localMap[s]?.participantId)
          .filter((id): id is string => Boolean(id));

        const rsvpByParticipant = new Map<string, RsvpStatus>();
        if (participantIds.length > 0) {
          const { data: parts } = await supabase
            .from("participants")
            .select("id, rsvp_status")
            .in("id", participantIds)
            .returns<Pick<ParticipantRow, "id" | "rsvp_status">[]>();
          for (const p of parts ?? []) {
            rsvpByParticipant.set(p.id, p.rsvp_status);
          }
        }

        for (const outing of localOutings ?? []) {
          const localEntry = localMap[outing.slug];
          const pId = localEntry?.participantId;
          merged.set(outing.slug, {
            accountRowId: null,
            outing,
            isHost: Boolean(localEntry?.hostToken),
            rsvpStatus: pId ? rsvpByParticipant.get(pId) ?? "going" : null,
          });
        }
      }

      setItems(Array.from(merged.values()));
    } catch {
      // Keep prior items on transient network issue
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    let mounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const currentUser = data.user ?? null;
      setUser(currentUser);
      void loadMyAssembles(currentUser);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        void syncAllLocalSessionsToAccount().then(() => {
          if (mounted) void loadMyAssembles(nextUser);
        });
      } else {
        void loadMyAssembles(null);
      }
    });

    const onLocalChange = () => {
      void supabase.auth.getUser().then(({ data }) => {
        if (mounted) void loadMyAssembles(data.user ?? null);
      });
    };

    window.addEventListener("assemble-session-change", onLocalChange);
    window.addEventListener("storage", onLocalChange);

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      window.removeEventListener("assemble-session-change", onLocalChange);
      window.removeEventListener("storage", onLocalChange);
    };
  }, [loadMyAssembles]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
    void loadMyAssembles(null);
  }

  async function handleRemoveFromAccount(accountRowId: string) {
    const supabase = getSupabaseBrowserClient();
    await supabase.from("account_outings").delete().eq("id", accountRowId);
    setItems((prev) => prev.filter((item) => item.accountRowId !== accountRowId));
  }

  const currentPath =
    open && typeof window !== "undefined" ? window.location.pathname : "/";
  const loginHref = `/login?next=${encodeURIComponent(currentPath)}`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          void loadMyAssembles(user);
        }}
        className="btn-press inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-hairline bg-surface px-2.5 text-sm font-medium text-ink hover:border-border-strong sm:px-3.5"
      >
        <Layers aria-hidden="true" className="h-4 w-4 text-ink-secondary" />
        <span className="hidden sm:inline">My Assembles</span>
        <span className="sm:hidden">Plans</span>
        {items.length > 0 ? (
          <span className="rounded-full bg-subtle px-1.5 py-0.5 text-xs font-semibold text-ink tabular-nums">
            {items.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Measured backdrop scrim */}
          <div
            aria-hidden="true"
            onClick={() => {
              setOpen(false);
              triggerRef.current?.focus();
            }}
            className="fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="my-assembles-title"
            className="relative z-10 flex h-dvh w-full max-w-md flex-col border-l border-hairline bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <div>
                <h2
                  id="my-assembles-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  My Assembles
                </h2>
                <p className="text-xs text-ink-secondary">
                  Outings you are hosting or signed up for
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close My Assembles"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink"
              >
                <X aria-hidden="true" className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Account sync status bar */}
            <div className="border-b border-hairline bg-subtle/65 px-5 py-3">
              {user ? (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-ink truncate">{user.email}</p>
                    <p className="text-ink-secondary">
                      Synced across your signed-in devices
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 font-medium text-ink-secondary hover:text-ink"
                  >
                    <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 text-xs">
                  <p className="text-ink-secondary">
                    Sign in to sync your events across your phone and laptop.
                  </p>
                  <Link
                    href={loginHref}
                    onClick={() => setOpen(false)}
                    className="btn-press inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg bg-ink px-3 font-medium text-ink-on-accent"
                  >
                    <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Sign in</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Events list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading && items.length === 0 ? (
                <div className="space-y-2.5">
                  <div className="h-24 animate-pulse rounded-[var(--radius-control)] bg-subtle" />
                  <div className="h-24 animate-pulse rounded-[var(--radius-control)] bg-subtle" />
                </div>
              ) : items.length === 0 ? (
                <div className="rounded-[var(--radius-card)] border border-hairline bg-canvas p-6 text-center">
                  <p className="text-sm font-medium text-ink">
                    No Assembles tracked yet
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Create an Assemble room or join a friend&apos;s link and it
                    will appear right here with its date and location.
                  </p>
                  <Link
                    href="/new"
                    onClick={() => setOpen(false)}
                    className="btn-press mt-4 inline-flex min-h-10 items-center rounded-[var(--radius-control)] bg-ink px-4 text-xs font-medium text-ink-on-accent"
                  >
                    Create Assemble room
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const preset = getPresetById(item.outing.template_type);
                  const roomHref = `/o/${item.outing.slug}`;
                  const showGcal =
                    item.outing.status === "confirmed" ||
                    Boolean(item.outing.confirmed_date);

                  return (
                    <div
                      key={item.outing.id}
                      data-accent={item.outing.accent_color}
                      className="rounded-[var(--radius-card)] border border-hairline bg-canvas p-3.5 hover:border-accent"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={roomHref}
                          onClick={() => setOpen(false)}
                          className="min-w-0 flex-1 group"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[11px] font-medium text-accent-ink">
                              <PresetIcon
                                name={preset.iconName}
                                className="h-3 w-3"
                              />
                              <span>{preset.name}</span>
                            </span>

                            {item.isHost ? (
                              <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-medium text-ink border border-hairline">
                                Hosting
                              </span>
                            ) : item.rsvpStatus ? (
                              <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary capitalize">
                                {item.rsvpStatus === "out"
                                  ? "Can't make it"
                                  : item.rsvpStatus}
                              </span>
                            ) : null}

                            <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] text-ink-muted capitalize">
                              {item.outing.status}
                            </span>
                          </div>

                          <p className="mt-2 font-display text-base font-semibold text-ink group-hover:text-accent-ink truncate">
                            {item.outing.title}
                          </p>
                        </Link>

                        {user && item.accountRowId ? (
                          <button
                            type="button"
                            onClick={() =>
                              void handleRemoveFromAccount(item.accountRowId!)
                            }
                            aria-label={`Remove ${item.outing.title} from My Assembles`}
                            title="Remove from list"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-subtle hover:text-danger"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-2 space-y-1 text-xs text-ink-secondary">
                        <p className="flex items-center gap-1.5">
                          <CalendarClock
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-accent"
                          />
                          <span>
                            {item.outing.confirmed_date || "Date poll still open"}
                          </span>
                        </p>
                        {item.outing.confirmed_location ? (
                          <p className="flex items-center gap-1.5 truncate">
                            <MapPin
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-accent"
                            />
                            <span className="truncate">
                              {item.outing.confirmed_location}
                            </span>
                          </p>
                        ) : null}
                      </div>

                      {showGcal ? (
                        <div className="mt-3 border-t border-hairline pt-2.5">
                          <a
                            href={buildGoogleCalendarUrl(
                              item.outing,
                              typeof window !== "undefined"
                                ? `${window.location.origin}${roomHref}`
                                : roomHref
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-accent-ink underline hover:opacity-80"
                          >
                            <CalendarPlus
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                            <span>Add to Google Calendar</span>
                          </a>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
