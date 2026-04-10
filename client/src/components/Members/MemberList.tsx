import { useAppStore } from '../../store/appStore';
import type { Member } from '../../types';

interface Props {
  members: Member[];
}

export default function MemberList({ members }: Props) {
  const { memberFilter, toggleMemberFilter, openDialog } = useAppStore(s => ({
    memberFilter: s.memberFilter,
    toggleMemberFilter: s.toggleMemberFilter,
    openDialog: s.openDialog,
  }));

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Team</h3>
        <button
          onClick={() => openDialog({ type: 'newMember' })}
          className="text-xs text-brand-500 hover:underline font-medium"
        >
          + Add
        </button>
      </div>

      <div className="space-y-0.5">
        {members.length === 0 && (
          <p className="text-xs text-gray-400 italic">No team members yet.</p>
        )}
        {members.map(m => {
          const active = memberFilter.includes(m.id);
          return (
            <div
              key={m.id}
              className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${
                active ? 'bg-brand-50' : 'hover:bg-gray-100'
              }`}
              onClick={() => toggleMemberFilter(m.id)}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: m.color }}
              />
              <span className="text-sm flex-1">{m.name}</span>
              <button
                onClick={e => { e.stopPropagation(); openDialog({ type: 'editMember', payload: m }); }}
                className="text-gray-300 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100"
                title="Edit"
              >
                ✎
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
