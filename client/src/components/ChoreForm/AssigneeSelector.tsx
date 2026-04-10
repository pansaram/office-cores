import type { Member } from '../../types';

interface Props {
  members: Member[];
  mode: 'single' | 'rotation';
  singleId: number | null;
  rotationIds: number[];
  onModeChange: (mode: 'single' | 'rotation') => void;
  onSingleChange: (id: number | null) => void;
  onRotationChange: (ids: number[]) => void;
}

export default function AssigneeSelector({
  members, mode, singleId, rotationIds,
  onModeChange, onSingleChange, onRotationChange,
}: Props) {
  const toggleRotation = (id: number) => {
    onRotationChange(
      rotationIds.includes(id)
        ? rotationIds.filter(x => x !== id)
        : [...rotationIds, id]
    );
  };

  const moveUp = (i: number) => {
    if (i === 0) return;
    const next = [...rotationIds];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onRotationChange(next);
  };

  const moveDown = (i: number) => {
    if (i === rotationIds.length - 1) return;
    const next = [...rotationIds];
    [next[i], next[i + 1]] = [next[i + 1], next[i]];
    onRotationChange(next);
  };

  return (
    <div className="space-y-3">
      {/* Mode toggle */}
      <div className="flex rounded border border-gray-300 overflow-hidden w-fit text-sm">
        {(['single', 'rotation'] as const).map(m => (
          <button
            key={m}
            type="button"
            onClick={() => onModeChange(m)}
            className={`px-3 py-1.5 font-medium transition-colors ${
              mode === m ? 'bg-brand-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {m === 'single' ? 'Assign to one person' : 'Rotate between team'}
          </button>
        ))}
      </div>

      {mode === 'single' && (
        <select
          value={singleId ?? ''}
          onChange={e => onSingleChange(e.target.value ? Number(e.target.value) : null)}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">Unassigned</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      )}

      {mode === 'rotation' && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">
            Select members and order the rotation. Each recurrence assigns to the next person.
          </p>
          {/* Member checkboxes */}
          <div className="flex flex-wrap gap-2">
            {members.map(m => (
              <label key={m.id} className="flex items-center gap-1.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={rotationIds.includes(m.id)}
                  onChange={() => toggleRotation(m.id)}
                  className="accent-brand-500"
                />
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full"
                  style={{ background: m.color }}
                />
                {m.name}
              </label>
            ))}
          </div>

          {/* Rotation order */}
          {rotationIds.length > 0 && (
            <div className="border border-gray-200 rounded divide-y divide-gray-100">
              {rotationIds.map((id, i) => {
                const member = members.find(m => m.id === id);
                return (
                  <div key={id} className="flex items-center gap-2 px-3 py-1.5 text-sm">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: member?.color ?? '#999' }}
                    />
                    <span className="flex-1">{member?.name ?? `#${id}`}</span>
                    <span className="text-xs text-gray-400 font-medium">#{i + 1}</span>
                    <button
                      type="button"
                      onClick={() => moveUp(i)}
                      disabled={i === 0}
                      className="text-gray-400 hover:text-gray-700 disabled:opacity-20 px-1"
                    >↑</button>
                    <button
                      type="button"
                      onClick={() => moveDown(i)}
                      disabled={i === rotationIds.length - 1}
                      className="text-gray-400 hover:text-gray-700 disabled:opacity-20 px-1"
                    >↓</button>
                  </div>
                );
              })}
              <div className="px-3 py-1.5 text-xs text-gray-400 italic">
                → repeats
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
