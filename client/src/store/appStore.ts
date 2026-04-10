import { create } from 'zustand';
import type { Chore, Member, OccurrenceExpanded, CalendarView, DialogState } from '../types';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';

function toDateStr(d: Date) { return format(d, 'yyyy-MM-dd'); }

interface AppState {
  // Data
  members: Member[];
  chores: Chore[];
  occurrences: OccurrenceExpanded[];

  // Calendar navigation
  view: CalendarView;
  currentDate: Date;
  windowStart: string;
  windowEnd: string;

  // Filters
  memberFilter: number[]; // empty = show all

  // Dialog
  activeDialog: DialogState | null;

  // Actions — data
  setMembers: (m: Member[]) => void;
  upsertMember: (m: Member) => void;
  removeMember: (id: number) => void;

  setChores: (c: Chore[]) => void;
  upsertChore: (c: Chore) => void;
  removeChore: (id: number) => void;

  setOccurrences: (o: OccurrenceExpanded[]) => void;
  upsertOccurrence: (o: OccurrenceExpanded) => void;
  removeOccurrence: (id: number) => void;

  // Actions — navigation
  setView: (v: CalendarView) => void;
  setCurrentDate: (d: Date) => void;
  navPrev: () => void;
  navNext: () => void;
  navToday: () => void;

  // Actions — filters + dialogs
  toggleMemberFilter: (id: number) => void;
  openDialog: (d: DialogState) => void;
  closeDialog: () => void;
}

function windowFor(view: CalendarView, date: Date): { start: string; end: string } {
  if (view === 'month') {
    // Show a bit of padding for the calendar grid (6 weeks)
    const ms = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
    const me = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });
    return { start: toDateStr(ms), end: toDateStr(me) };
  } else if (view === 'week') {
    return {
      start: toDateStr(startOfWeek(date, { weekStartsOn: 0 })),
      end: toDateStr(endOfWeek(date, { weekStartsOn: 0 })),
    };
  } else {
    // agenda: show the full month
    return {
      start: toDateStr(startOfMonth(date)),
      end: toDateStr(endOfMonth(date)),
    };
  }
}

export const useAppStore = create<AppState>((set, get) => {
  const now = new Date();
  const { start, end } = windowFor('month', now);

  return {
    members: [],
    chores: [],
    occurrences: [],
    view: 'month',
    currentDate: now,
    windowStart: start,
    windowEnd: end,
    memberFilter: [],
    activeDialog: null,

    setMembers: (m) => set({ members: m }),
    upsertMember: (m) =>
      set(s => ({
        members: s.members.find(x => x.id === m.id)
          ? s.members.map(x => (x.id === m.id ? m : x))
          : [...s.members, m],
      })),
    removeMember: (id) =>
      set(s => ({ members: s.members.filter(m => m.id !== id) })),

    setChores: (c) => set({ chores: c }),
    upsertChore: (c) =>
      set(s => ({
        chores: s.chores.find(x => x.id === c.id)
          ? s.chores.map(x => (x.id === c.id ? c : x))
          : [...s.chores, c],
      })),
    removeChore: (id) =>
      set(s => ({ chores: s.chores.filter(c => c.id !== id) })),

    setOccurrences: (o) => set({ occurrences: o }),
    upsertOccurrence: (o) =>
      set(s => ({
        occurrences: s.occurrences.find(
          x => x.chore_id === o.chore_id && x.occurrence_date === o.occurrence_date
        )
          ? s.occurrences.map(x =>
              x.chore_id === o.chore_id && x.occurrence_date === o.occurrence_date ? o : x
            )
          : [...s.occurrences, o],
      })),
    removeOccurrence: (id) =>
      set(s => ({ occurrences: s.occurrences.filter(o => o.id !== id) })),

    setView: (view) => {
      const { currentDate } = get();
      const { start, end } = windowFor(view, currentDate);
      set({ view, windowStart: start, windowEnd: end });
    },

    setCurrentDate: (d) => {
      const { view } = get();
      const { start, end } = windowFor(view, d);
      set({ currentDate: d, windowStart: start, windowEnd: end });
    },

    navPrev: () => {
      const { view, currentDate } = get();
      let next: Date;
      if (view === 'month' || view === 'agenda') next = subMonths(currentDate, 1);
      else next = subWeeks(currentDate, 1);
      const { start, end } = windowFor(view, next);
      set({ currentDate: next, windowStart: start, windowEnd: end });
    },

    navNext: () => {
      const { view, currentDate } = get();
      let next: Date;
      if (view === 'month' || view === 'agenda') next = addMonths(currentDate, 1);
      else next = addWeeks(currentDate, 1);
      const { start, end } = windowFor(view, next);
      set({ currentDate: next, windowStart: start, windowEnd: end });
    },

    navToday: () => {
      const { view } = get();
      const now = new Date();
      const { start, end } = windowFor(view, now);
      set({ currentDate: now, windowStart: start, windowEnd: end });
    },

    toggleMemberFilter: (id) =>
      set(s => ({
        memberFilter: s.memberFilter.includes(id)
          ? s.memberFilter.filter(x => x !== id)
          : [...s.memberFilter, id],
      })),

    openDialog: (d) => set({ activeDialog: d }),
    closeDialog: () => set({ activeDialog: null }),
  };
});
