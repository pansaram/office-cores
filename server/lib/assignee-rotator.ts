import type { Chore, Member } from '../types.js';
import { countOccurrencesBefore } from './recurrence.js';

/**
 * Given a chore's rotation config and the occurrence index within a window,
 * return the member ID that should be assigned — without mutating any state.
 *
 * @param chore           The chore definition (rotation_members, rotation_index)
 * @param windowStart     Window start date (YYYY-MM-DD) — used to compute prior count
 * @param occurrenceIndex 0-based index of the occurrence within the window
 */
export function resolveAssignee(
  chore: Chore,
  windowStart: string,
  occurrenceIndex: number
): number | null {
  if (!chore.rotation_members || chore.rotation_mode !== 'round-robin') {
    return null;
  }

  let memberIds: number[];
  try {
    memberIds = JSON.parse(chore.rotation_members) as number[];
  } catch {
    return null;
  }

  if (memberIds.length === 0) return null;

  const priorCount = countOccurrencesBefore(chore, windowStart);
  const idx = (chore.rotation_index + priorCount + occurrenceIndex) % memberIds.length;
  return memberIds[idx] ?? null;
}

/** Build a display-friendly rotation summary, e.g. "Alice → Bob → Carol → repeat" */
export function rotationSummary(memberIds: number[], members: Member[]): string {
  const names = memberIds
    .map(id => members.find(m => m.id === id)?.name ?? `#${id}`)
    .join(' → ');
  return names ? `${names} → repeat` : '';
}
