import { format } from 'date-fns';
import { useAppStore } from './store/appStore';
import { useMembers } from './hooks/useMembers';
import { useChores } from './hooks/useChores';
import { useSocket } from './hooks/useSocket';

import CalendarView from './components/Calendar/CalendarView';
import Toolbar from './components/Calendar/Toolbar';
import MemberList from './components/Members/MemberList';
import MemberFormDialog from './components/Members/MemberFormDialog';
import ChoreFormDialog from './components/ChoreForm/ChoreFormDialog';
import OccurrenceDetailDialog from './components/Occurrence/OccurrenceDetailDialog';

import type { OccurrenceExpanded, Member, Chore } from './types';

export default function App() {
  const { members } = useMembers();
  const { chores } = useChores();
  const { activeDialog, openDialog, closeDialog } = useAppStore(s => ({
    activeDialog: s.activeDialog,
    openDialog: s.openDialog,
    closeDialog: s.closeDialog,
  }));

  // Wire real-time updates
  useSocket();

  const handleSelectOccurrence = (occ: OccurrenceExpanded) => {
    openDialog({ type: 'occurrenceDetail', payload: occ });
  };

  const handleSelectSlot = (date: Date) => {
    openDialog({ type: 'newChore', payload: { date: format(date, 'yyyy-MM-dd') } });
  };

  const handleEditChoreFromOccurrence = (occ: OccurrenceExpanded) => {
    const chore = chores.find(c => c.id === occ.chore_id);
    if (chore) openDialog({ type: 'editChore', payload: chore });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-brand-500 text-white flex items-center gap-3 px-4 h-12 shadow flex-shrink-0">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="2" y="2" width="7" height="7" rx="1" fill="white" opacity="0.9"/>
          <rect x="11" y="2" width="7" height="7" rx="1" fill="white" opacity="0.7"/>
          <rect x="2" y="11" width="7" height="7" rx="1" fill="white" opacity="0.7"/>
          <rect x="11" y="11" width="7" height="7" rx="1" fill="white" opacity="0.5"/>
        </svg>
        <span className="font-semibold text-base tracking-tight">Office Chore Manager</span>
        <div className="flex-1" />
        <button
          onClick={() => openDialog({ type: 'newChore' })}
          className="bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold px-3 py-1 rounded transition-colors"
        >
          + New Chore
        </button>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className="w-52 bg-white border-r border-gray-200 flex flex-col overflow-y-auto flex-shrink-0">
          <MemberList members={members} />
        </aside>

        {/* Main calendar area */}
        <main className="flex-1 flex flex-col min-h-0">
          <Toolbar />
          <CalendarView
            onSelectOccurrence={handleSelectOccurrence}
            onSelectSlot={handleSelectSlot}
          />
        </main>
      </div>

      {/* Dialogs */}
      {activeDialog?.type === 'newChore' && (
        <ChoreFormDialog
          members={members}
          initialDate={(activeDialog.payload as { date?: string } | undefined)?.date}
          onClose={closeDialog}
        />
      )}
      {activeDialog?.type === 'editChore' && (
        <ChoreFormDialog
          members={members}
          editChore={activeDialog.payload as Chore}
          onClose={closeDialog}
        />
      )}
      {activeDialog?.type === 'newMember' && (
        <MemberFormDialog onClose={closeDialog} />
      )}
      {activeDialog?.type === 'editMember' && (
        <MemberFormDialog
          editMember={activeDialog.payload as Member}
          onClose={closeDialog}
        />
      )}
      {activeDialog?.type === 'occurrenceDetail' && (
        <OccurrenceDetailDialog
          occurrence={activeDialog.payload as OccurrenceExpanded}
          members={members}
          onClose={closeDialog}
          onEdit={() => handleEditChoreFromOccurrence(activeDialog.payload as OccurrenceExpanded)}
        />
      )}
    </div>
  );
}
