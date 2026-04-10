import { useCallback, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import { useAppStore } from '../../store/appStore';
import type { OccurrenceExpanded } from '../../types';
import ChoreEvent from './ChoreEvent';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { 'en-US': enUS },
});

interface CalEvent {
  title: string;
  start: Date;
  end: Date;
  resource: OccurrenceExpanded;
}

interface Props {
  onSelectOccurrence: (occ: OccurrenceExpanded) => void;
  onSelectSlot: (date: Date) => void;
}

export default function CalendarView({ onSelectOccurrence, onSelectSlot }: Props) {
  const { occurrences, view, currentDate, memberFilter, setCurrentDate, setView } = useAppStore(s => ({
    occurrences: s.occurrences,
    view: s.view,
    currentDate: s.currentDate,
    memberFilter: s.memberFilter,
    setCurrentDate: s.setCurrentDate,
    setView: s.setView,
  }));

  const events = useMemo<CalEvent[]>(() => {
    const filtered = memberFilter.length > 0
      ? occurrences.filter(o => o.assignee_id != null && memberFilter.includes(o.assignee_id))
      : occurrences;

    return filtered.map(occ => {
      const [y, m, d] = occ.occurrence_date.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return { title: occ.chore_title, start: date, end: date, resource: occ };
    });
  }, [occurrences, memberFilter]);

  const eventPropGetter = useCallback((event: CalEvent) => {
    const occ = event.resource;
    const color = occ.assignee_color ?? '#0078d4';
    return {
      style: {
        backgroundColor: color,
        borderColor: color,
        color: '#fff',
        borderRadius: '3px',
      },
    };
  }, []);

  const rbcView =
    view === 'month' ? Views.MONTH : view === 'week' ? Views.WEEK : Views.AGENDA;

  return (
    <div className="flex-1 p-3 min-h-0">
      <Calendar
        localizer={localizer}
        events={events}
        view={rbcView}
        onView={v => {
          if (v === Views.MONTH) setView('month');
          else if (v === Views.WEEK) setView('week');
          else setView('agenda');
        }}
        date={currentDate}
        onNavigate={setCurrentDate}
        onSelectEvent={e => onSelectOccurrence(e.resource)}
        onSelectSlot={slotInfo => onSelectSlot(slotInfo.start)}
        selectable
        popup
        eventPropGetter={eventPropGetter}
        components={{ event: ChoreEvent as never }}
        style={{ height: '100%' }}
        toolbar={false} // We use our own toolbar
        views={[Views.MONTH, Views.WEEK, Views.AGENDA]}
      />
    </div>
  );
}
