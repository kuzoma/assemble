"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { InlineMap } from "@/components/room/inline-map";
import type { PlaceSuggestion } from "@/lib/maps";

interface PlaceSearchInputProps {
  value: string;
  placeholder: string;
  selectedPlace: PlaceSuggestion | null;
  onChangeText: (next: string) => void;
  onSelectPlace: (place: PlaceSuggestion) => void;
  onClearPlace: () => void;
}

export function PlaceSearchInput({
  value,
  placeholder,
  selectedPlace,
  onChangeText,
  onSelectPlace,
  onClearPlace,
}: PlaceSearchInputProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const query = value.trim();
    if (selectedPlace || query.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/places?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const payload = (await res.json()) as { places?: PlaceSuggestion[] };
        const list = payload.places ?? [];
        setResults(list);
        setActiveIndex(list.length > 0 ? 0 : -1);
        setIsOpen(list.length > 0);
      } catch {
        // Aborted or offline
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value, selectedPlace]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      pickSuggestion(results[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    }
  }

  function pickSuggestion(place: PlaceSuggestion) {
    onSelectPlace(place);
    setIsOpen(false);
    setResults([]);
  }

  return (
    <div ref={containerRef} className="space-y-2.5">
      <div className="relative">
        <label
          htmlFor="place-search-combobox"
          className="block text-xs font-medium text-ink"
        >
          Search a place or type any custom spot{" "}
          <span className="text-danger">*</span>
        </label>

        <div className="relative mt-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="place-search-combobox"
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              isOpen && activeIndex >= 0
                ? `${listboxId}-opt-${activeIndex}`
                : undefined
            }
            maxLength={120}
            autoComplete="off"
            value={value}
            onChange={(e) => {
              if (selectedPlace) {
                onClearPlace();
              }
              const nextVal = e.target.value;
              onChangeText(nextVal);
              if (nextVal.trim().length < 2) {
                setResults([]);
                setIsOpen(false);
                setIsSearching(false);
              }
            }}
            onFocus={() => {
              if (!selectedPlace && results.length > 0) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="block min-h-11 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface pl-9 pr-9 py-2 text-sm text-ink placeholder:text-ink-muted"
          />

          {isSearching ? (
            <Loader2
              aria-hidden="true"
              className=" absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-ink-muted"
            />
          ) : null}
        </div>

        {/* Autocomplete dropdown */}
        {isOpen && results.length > 0 ? (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Matching locations"
            className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-[var(--radius-control)] border border-border-strong bg-surface p-1 shadow-lg"
          >
            {results.map((place, idx) => {
              const active = idx === activeIndex;
              return (
                <li
                  key={place.id}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickSuggestion(place);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm ${
                    active ? "bg-accent-soft text-accent-ink" : "text-ink"
                  }`}
                >
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {place.name}
                    </span>
                    {place.address ? (
                      <span className="block truncate text-xs text-ink-secondary">
                        {place.address}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {/* Pinned map preview when a place is selected */}
      {selectedPlace ? (
        <div className="overflow-hidden rounded-[var(--radius-control)] border border-accent-border bg-accent-soft/50">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="min-w-0 flex items-center gap-2 text-xs">
              <MapPin
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-accent"
              />
              <span className="truncate font-medium text-accent-ink">
                Pinned: {selectedPlace.name}
                {selectedPlace.address ? ` — ${selectedPlace.address}` : ""}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearPlace}
              aria-label="Remove pinned map location"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-accent-border bg-surface px-2 text-[11px] font-medium text-ink-secondary hover:text-ink"
            >
              <X aria-hidden="true" className="h-3 w-3" />
              <span>Clear pin</span>
            </button>
          </div>
          <div className="border-t border-accent-border">
            <InlineMap
              lat={selectedPlace.lat}
              lon={selectedPlace.lon}
              label={selectedPlace.name}
              heightClassName="h-40"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
