import type { Chore, Member, OccurrenceExpanded } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const json = await res.json() as { data?: T; error?: string };
  if (!res.ok) throw new Error(json.error ?? res.statusText);
  return json.data as T;
}

// ─── Members ────────────────────────────────────────────────────
export const getMembers = () => request<Member[]>('/api/members');

export const createMember = (body: { name: string; email?: string; color?: string }) =>
  request<Member>('/api/members', { method: 'POST', body: JSON.stringify(body) });

export const updateMember = (id: number, body: Partial<Pick<Member, 'name' | 'email' | 'color'>>) =>
  request<Member>(`/api/members/${id}`, { method: 'PATCH', body: JSON.stringify(body) });

export const deleteMember = (id: number) =>
  request<{ id: number }>(`/api/members/${id}`, { method: 'DELETE' });

// ─── Chores ─────────────────────────────────────────────────────
export const getChores = () => request<Chore[]>('/api/chores');

export interface ChoreInput {
  title: string;
  description?: string;
  rrule?: string;
  start_date: string;
  end_date?: string;
  rotation_mode?: 'round-robin' | null;
  rotation_members?: number[];
  rotation_index?: number;
}

export const createChore = (body: ChoreInput) =>
  request<Chore>('/api/chores', { method: 'POST', body: JSON.stringify(body) });

export const updateChore = (id: number, body: Partial<ChoreInput>) =>
  request<Chore>(`/api/chores/${id}`, { method: 'PATCH', body: JSON.stringify(body) });

export const deleteChore = (id: number) =>
  request<{ id: number }>(`/api/chores/${id}`, { method: 'DELETE' });

// ─── Occurrences ────────────────────────────────────────────────
export const getOccurrences = (start: string, end: string) =>
  request<OccurrenceExpanded[]>(`/api/occurrences?start=${start}&end=${end}`);

export interface OccurrenceInput {
  chore_id: number;
  occurrence_date: string;
  status?: 'pending' | 'done' | 'skipped';
  assignee_id?: number | null;
  note?: string | null;
}

export const upsertOccurrence = (body: OccurrenceInput) =>
  request<OccurrenceExpanded>('/api/occurrences', { method: 'POST', body: JSON.stringify(body) });

export const deleteOccurrence = (id: number) =>
  request<{ id: number }>(`/api/occurrences/${id}`, { method: 'DELETE' });
