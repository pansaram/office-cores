// rrule is a CommonJS package; use default import for ESM compatibility
import rrulePkg from 'rrule';
const { RRule } = rrulePkg as unknown as { RRule: typeof import('rrule').RRule };
import type { Chore } from '../types.js';

/** Convert YYYY-MM-DD to a UTC midnight Date for rrule */
function toUTCDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Convert a Date to YYYY-MM-DD (using UTC components to avoid TZ shift) */
function toDateStr(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Expand a chore's recurrence rule into all occurrence dates within the
 * inclusive window [windowStart, windowEnd] (YYYY-MM-DD strings).
 */
export function expandChoreInWindow(
  chore: Chore,
  windowStart: string,
  windowEnd: string
): string[] {
  const start = toUTCDate(windowStart);
  const end = toUTCDate(windowEnd);

  if (!chore.rrule) {
    // One-off: include only if start_date falls within window
    const d = toUTCDate(chore.start_date);
    return d >= start && d <= end ? [chore.start_date] : [];
  }

  const dtstart = toUTCDate(chore.start_date);
  const rruleStr = `DTSTART:${formatDTSTART(dtstart)}\nRRULE:${chore.rrule}`;

  const rule = RRule.fromString(rruleStr);
  const dates = rule.between(start, end, true /* inclusive */);
  return dates.map(toDateStr);
}

/**
 * Count how many occurrences of a chore fall strictly before the given date.
 * Used by the assignee rotator to determine the rotation offset deterministically.
 */
export function countOccurrencesBefore(chore: Chore, beforeDate: string): number {
  if (!chore.rrule) {
    return toUTCDate(chore.start_date) < toUTCDate(beforeDate) ? 1 : 0;
  }

  const dtstart = toUTCDate(chore.start_date);
  const rruleStr = `DTSTART:${formatDTSTART(dtstart)}\nRRULE:${chore.rrule}`;
  const rule = RRule.fromString(rruleStr);

  // Use a far-past start (the chore's own start) and exclusive upper bound
  const upperBound = toUTCDate(beforeDate);
  // .before() returns the last occurrence before the date (exclusive)
  const dates = rule.between(dtstart, upperBound, false /* exclusive end */);
  return dates.length;
}

function formatDTSTART(d: Date): string {
  // Format as YYYYMMDDTHHMMSSZ
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}T000000Z`;
}
