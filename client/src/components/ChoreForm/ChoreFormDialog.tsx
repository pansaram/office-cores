import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAppStore } from '../../store/appStore';
import { useChores } from '../../hooks/useChores';
import type { Chore, Member } from '../../types';
import RecurrenceBuilder from './RecurrenceBuilder';
import AssigneeSelector from './AssigneeSelector';

interface Props {
  members: Member[];
  initialDate?: string;
  editChore?: Chore;
  onClose: () => void;
}

const CATEGORIES = ['Kitchen', 'Bathroom', 'Common Areas', 'Trash', 'Supplies', 'Other'];

const COLORS = [
  '#0078d4', '#107c10', '#d13438', '#8764b8',
  '#ca5010', '#038387', '#e3008c', '#69797e',
];

export default function ChoreFormDialog({ members, initialDate, editChore, onClose }: Props) {
  const { create, update, remove } = useChores();
  const closeDialog = useAppStore(s => s.closeDialog);

  const [title, setTitle] = useState(editChore?.title ?? '');
  const [description, setDescription] = useState(editChore?.description ?? '');
  const [startDate, setStartDate] = useState(
    editChore?.start_date ?? initialDate ?? format(new Date(), 'yyyy-MM-dd')
  );
  const [category, setCategory] = useState('Other');
  const [color, setColor] = useState(editChore ? COLORS[0] : COLORS[0]);
  const [rrule, setRrule] = useState<string | null>(editChore?.rrule ?? null);
  const [endDate, setEndDate] = useState<string | null>(editChore?.end_date ?? null);

  const [assignMode, setAssignMode] = useState<'single' | 'rotation'>('single');
  const [singleId, setSingleId] = useState<number | null>(null);
  const [rotationIds, setRotationIds] = useState<number[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Initialise assignee state from editChore
  useEffect(() => {
    if (!editChore) return;
    if (editChore.rotation_mode === 'round-robin' && editChore.rotation_members) {
      const ids = JSON.parse(editChore.rotation_members) as number[];
      setAssignMode('rotation');
      setRotationIds(ids);
    } else if (editChore.rotation_members) {
      try {
        const ids = JSON.parse(editChore.rotation_members) as number[];
        setSingleId(ids[0] ?? null);
      } catch { /* ignore */ }
    }
  }, [editChore]);

  const handleSave = async () => {
    if (!title.trim()) { setError('Title is required'); return; }
    if (!startDate) { setError('Start date is required'); return; }
    setSaving(true);
    try {
      const body = {
        title: title.trim(),
        description: description || undefined,
        rrule: rrule ?? undefined,
        start_date: startDate,
        end_date: endDate ?? undefined,
        rotation_mode: assignMode === 'rotation' ? ('round-robin' as const) : null,
        rotation_members: assignMode === 'rotation'
          ? rotationIds
          : singleId ? [singleId] : [],
        rotation_index: editChore?.rotation_index ?? 0,
      };
      if (editChore) {
        await update(editChore.id, body);
      } else {
        await create(body);
      }
      closeDialog();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editChore) return;
    if (!confirm('Delete this chore and all its occurrences?')) return;
    await remove(editChore.id);
    closeDialog();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold">{editChore ? 'Edit Chore' : 'New Chore'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {error && <p className="text-red-600 text-sm">{error}</p>}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Chore name *
            </label>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Clean the kitchen"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Date + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Start date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Color
            </label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-1 ring-gray-700 scale-110' : 'hover:scale-110'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          {/* Recurrence */}
          <div>
            <RecurrenceBuilder
              value={{ rrule, endDate }}
              onChange={v => { setRrule(v.rrule); setEndDate(v.endDate); }}
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Assignment
            </label>
            <AssigneeSelector
              members={members}
              mode={assignMode}
              singleId={singleId}
              rotationIds={rotationIds}
              onModeChange={setAssignMode}
              onSingleChange={setSingleId}
              onRotationChange={setRotationIds}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Notes
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              placeholder="Any extra details..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200">
          <div>
            {editChore && (
              <button
                onClick={handleDelete}
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                Delete chore
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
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
