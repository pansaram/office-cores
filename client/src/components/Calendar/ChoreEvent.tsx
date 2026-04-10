import type { EventProps } from 'react-big-calendar';
import type { OccurrenceExpanded } from '../../types';

interface CalEvent {
  title: string;
  start: Date;
  end: Date;
  resource: OccurrenceExpanded;
}

export default function ChoreEvent({ event }: EventProps<CalEvent>) {
  const occ = event.resource;
  const isDone = occ.status === 'done';
  const isSkipped = occ.status === 'skipped';

  return (
    <div
      className={`text-xs px-1 py-0.5 rounded truncate flex items-center gap-1 ${
        isDone ? 'opacity-50 line-through' : isSkipped ? 'opacity-40 line-through' : ''
      }`}
    >
      {isDone && <span className="text-[10px]">✓</span>}
      <span className="truncate">{event.title as string}</span>
      {occ.assignee_name && (
        <span className="ml-auto flex-shrink-0 font-semibold opacity-80">
          {occ.assignee_name.split(' ')[0]}
        </span>
      )}
    </div>
  );
}
