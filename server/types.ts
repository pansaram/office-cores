export interface Member {
  id: number;
  name: string;
  email: string | null;
  color: string;
  active: number;
  created_at: number;
}

export interface Chore {
  id: number;
  title: string;
  description: string | null;
  rrule: string | null;
  start_date: string;
  end_date: string | null;
  rotation_mode: 'round-robin' | null;
  rotation_members: string | null; // JSON string: number[]
  rotation_index: number;
  created_at: number;
  updated_at: number;
}

export interface Occurrence {
  id: number | null;
  chore_id: number;
  occurrence_date: string;
  assignee_id: number | null;
  status: 'pending' | 'done' | 'skipped';
  completed_at: number | null;
  note: string | null;
}

export interface OccurrenceRow extends Occurrence {
  id: number;
}

/** Enriched occurrence returned by GET /api/occurrences */
export interface OccurrenceExpanded extends Occurrence {
  chore_title: string;
  chore_description: string | null;
  assignee_name: string | null;
  assignee_color: string | null;
}

export interface SocketEvents {
  'chore:created': Chore;
  'chore:updated': Chore;
  'chore:deleted': { id: number };
  'member:created': Member;
  'member:updated': Member;
  'member:deleted': { id: number };
  'occurrence:upserted': OccurrenceRow;
  'occurrence:deleted': { id: number };
}
