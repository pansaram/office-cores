import { useState } from 'react';
import { useMembers } from '../../hooks/useMembers';
import { useAppStore } from '../../store/appStore';
import type { Member } from '../../types';

interface Props {
  editMember?: Member;
  onClose: () => void;
}

const COLORS = [
  '#0078d4', '#107c10', '#d13438', '#8764b8',
  '#ca5010', '#038387', '#e3008c', '#69797e',
  '#c19c00', '#004b50',
];

export default function MemberFormDialog({ editMember, onClose }: Props) {
  const { create, update, remove } = useMembers();
  const closeDialog = useAppStore(s => s.closeDialog);

  const [name, setName] = useState(editMember?.name ?? '');
  const [email, setEmail] = useState(editMember?.email ?? '');
  const [color, setColor] = useState(editMember?.color ?? COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim()) { setError('Name is required'); return; }
    setSaving(true);
    try {
      if (editMember) {
        await update(editMember.id, { name: name.trim(), email: email || undefined, color });
      } else {
        await create({ name: name.trim(), email: email || undefined, color });
      }
      closeDialog();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editMember) return;
    if (!confirm(`Remove ${editMember.name} from the team?`)) return;
    await remove(editMember.id);
    closeDialog();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold">{editMember ? 'Edit Team Member' : 'Add Team Member'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {error && <p className="text-red-600 text-sm">{error}</p>}

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Name *</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Alice"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email (optional)</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="alice@company.com"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Color</label>
            <div className="flex flex-wrap gap-2">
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
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200">
          <div>
            {editMember && (
              <button onClick={handleDelete} className="text-sm font-semibold text-red-600 hover:text-red-700">
                Remove member
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50">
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
