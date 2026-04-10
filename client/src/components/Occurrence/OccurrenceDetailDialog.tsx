import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import type { OccurrenceExpanded, Member } from '../../types';
import * as api from '../../api';
import { useAppStore } from '../../store/appStore';

interface Props {
  occurrence: OccurrenceExpanded;
  members: Member[];
  onClose: () => void;
  onEdit: () => void;
}

export default function OccurrenceDetailDialog({ occurrence, members, onClose, onEdit }: Props) {
  const [status, setStatus] = useState(occurrence.status);
  const [note, setNote] = useState(occurrence.note ?? '');
  const [assigneeId, setAssigneeId] = useState<number | null>(occurrence.assignee_id);
  const [saving, setSaving] = useState(false);
  const upsertOccurrence = useAppStore(s => s.upsertOccurrence);
  const closeDialog = useAppStore(s => s.closeDialog);

  const dateLabel = format(parseISO(occurrence.occurrence_date), 'EEEE, MMMM d, yyyy');

  const save = async (overrideStatus?: 'pending' | 'done' | 'skipped') => {
    setSaving(true);
    try {
      const result = await api.upsertOccurrence({
        chore_id: occurrence.chore_id,
        occurrence_date: occurrence.occurrence_date,
        status: overrideStatus ?? status,
        assignee_id: assigneeId,
        note: note || null,
      });
      // Merge assignee display info
      const assignee = members.find(m => m.id === result.assignee_id);
      upsertOccurrence({
        ...occurrence,
        ...result,
        assignee_name: assignee?.name ?? null,
        assignee_color: assignee?.color ?? null,
      });
      closeDialog();
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (occurrence.id == null) { closeDialog(); return; }
    await api.deleteOccurrence(occurrence.id);
    closeDialog();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm">
        {/* Colored top bar */}
        <div
          className="h-1.5 rounded-t-lg"
          style={{ background: occurrence.assignee_color ?? '#0078d4' }}
        />

        <div className="px-5 py-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold">{occurrence.chore_title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{dateLabel}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none ml-3">×</button>
          </div>

          {occurrence.chore_description && (
            <p className="text-sm text-gray-600 italic mb-3">{occurrence.chore_description}</p>
          )}

          {/* Assignee override */}
          <div className="mb-3">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Assigned to
            </label>
            <select
              value={assigneeId ?? ''}
              onChange={e => setAssigneeId(e.target.value ? Number(e.target.value) : null)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Unassigned</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="mb-3">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Status
            </label>
            <div className="flex gap-2">
              {(['pending', 'done', 'skipped'] as const).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded capitalize transition-colors ${
                    status === s
                      ? s === 'done' ? 'bg-green-600 text-white'
                        : s === 'skipped' ? 'bg-gray-500 text-white'
                        : 'bg-brand-500 text-white'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Note
            </label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              placeholder="Optional completion note…"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="text-sm text-brand-500 hover:underline"
            >
              Edit chore
            </button>
            <div className="flex-1" />
            {occurrence.id != null && (
              <button
                onClick={reset}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
              >
                Reset
              </button>
            )}
            <button
              onClick={() => save()}
              disabled={saving}
              className="px-4 py-1.5 text-sm font-semibold bg-brand-500 text-white rounded hover:bg-brand-600 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
