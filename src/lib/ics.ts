import type { OutingRow } from "@/lib/supabase/types";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function formatAllDayDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

/**
 * Parses common human or ISO date strings (e.g. "2026-12-12 14:00",
 * "Sat, Jul 18 at 1:00 PM", "Dec 19 at 7:30 PM") into a start Date.
 * Returns null when the label is freeform (e.g. "Saturday afternoon").
 */
function tryParseOutingDate(raw: string | null): Date | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;

  const direct = new Date(cleaned);
  if (!Number.isNaN(direct.getTime()) && /\d{4}/.test(cleaned)) {
    return direct;
  }

  // Match patterns like "Sat, Jul 18 at 1:00 PM" or "Jul 18 1:00 PM"
  const monthRegex =
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:,?\s*(\d{4}))?(?:\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?)?/i;
  const match = cleaned.match(monthRegex);
  if (match) {
    const [, monthName, dayStr, yearStr, hourStr, minStr, meridiem] = match;
    const now = new Date();
    const year = yearStr ? Number(yearStr) : now.getFullYear();
    const monthIndex = new Date(`${monthName} 1, 2000`).getMonth();
    const day = Number(dayStr);

    let hours = hourStr ? Number(hourStr) : 13;
    const minutes = minStr ? Number(minStr) : 0;

    if (meridiem) {
      const upper = meridiem.toUpperCase();
      if (upper === "PM" && hours < 12) hours += 12;
      if (upper === "AM" && hours === 12) hours = 0;
    }

    const candidate = new Date(year, monthIndex, day, hours, minutes, 0);
    if (!Number.isNaN(candidate.getTime())) {
      if (!yearStr && candidate.getTime() < now.getTime() - 86_400_000 * 7) {
        candidate.setFullYear(year + 1);
      }
      return candidate;
    }
  }

  return null;
}

export function buildOutingIcs(outing: OutingRow, roomUrl: string): string {
  const nowStamp = formatUtcTimestamp(new Date());
  const parsedStart = tryParseOutingDate(outing.confirmed_date);

  const descriptionParts: string[] = [];
  if (outing.confirmed_date) {
    descriptionParts.push(`When: ${outing.confirmed_date}`);
  }
  if (outing.confirmed_location) {
    descriptionParts.push(`Where: ${outing.confirmed_location}`);
  }
  if (outing.notes.trim()) {
    descriptionParts.push("", outing.notes.trim());
  }
  descriptionParts.push("", `Assemble room: ${roomUrl}`);

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Assemble//Outing Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:outing-${outing.id}@assemble.local`,
    `DTSTAMP:${nowStamp}`,
  ];

  if (parsedStart) {
    const end = new Date(parsedStart.getTime() + 2 * 60 * 60 * 1000);
    lines.push(`DTSTART:${formatUtcTimestamp(parsedStart)}`);
    lines.push(`DTEND:${formatUtcTimestamp(end)}`);
  } else {
    // Fallback: tomorrow all-day event with the chosen date text in description
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);
    lines.push(`DTSTART;VALUE=DATE:${formatAllDayDate(tomorrow)}`);
    lines.push(`DTEND;VALUE=DATE:${formatAllDayDate(dayAfter)}`);
  }

  lines.push(`SUMMARY:${escapeIcsText(outing.title)}`);
  if (outing.confirmed_location) {
    lines.push(`LOCATION:${escapeIcsText(outing.confirmed_location)}`);
  }
  lines.push(`DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`);
  lines.push(`URL:${escapeIcsText(roomUrl)}`);
  lines.push("END:VEVENT");
  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

export function buildGoogleCalendarUrl(
  outing: OutingRow,
  roomUrl: string
): string {
  const parsedStart = tryParseOutingDate(outing.confirmed_date);
  let datesParam: string;

  if (parsedStart) {
    const end = new Date(parsedStart.getTime() + 2 * 60 * 60 * 1000);
    datesParam = `${formatUtcTimestamp(parsedStart)}/${formatUtcTimestamp(end)}`;
  } else {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);
    datesParam = `${formatAllDayDate(tomorrow)}/${formatAllDayDate(dayAfter)}`;
  }

  const detailLines: string[] = [];
  if (outing.confirmed_date) {
    detailLines.push(`When: ${outing.confirmed_date}`);
  }
  if (outing.confirmed_location) {
    detailLines.push(`Where: ${outing.confirmed_location}`);
  }
  if (outing.notes.trim()) {
    detailLines.push("", outing.notes.trim());
  }
  detailLines.push("", `Assemble room: ${roomUrl}`);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: outing.title,
    dates: datesParam,
    details: detailLines.join("\n"),
  });

  if (outing.confirmed_location) {
    params.set("location", outing.confirmed_location);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadOutingIcs(outing: OutingRow, roomUrl: string) {
  const content = buildOutingIcs(outing, roomUrl);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${outing.slug}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
