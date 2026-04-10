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
  rotation_members: string | null; // JSON: number[]
  rotation_index: number;
  created_at: number;
  updated_at: number;
}

export interface OccurrenceExpanded {
  id: number | null;
  chore_id: number;
  chore_title: string;
  chore_description: string | null;
  occurrence_date: string;
  assignee_id: number | null;
  assignee_name: string | null;
  assignee_color: string | null;
  status: 'pending' | 'done' | 'skipped';
  completed_at: number | null;
  note: string | null;
}

export type CalendarView = 'month' | 'week' | 'agenda';

export interface DialogState {
  type: 'newChore' | 'editChore' | 'newMember' | 'editMember' | 'occurrenceDetail';
  payload?: unknown;
}
