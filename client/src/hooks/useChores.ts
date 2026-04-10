import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import * as api from '../api';

export function useChores() {
  const { chores, occurrences, setChores, setOccurrences, upsertChore, removeChore, windowStart, windowEnd } =
    useAppStore(s => ({
      chores: s.chores,
      occurrences: s.occurrences,
      setChores: s.setChores,
      setOccurrences: s.setOccurrences,
      upsertChore: s.upsertChore,
      removeChore: s.removeChore,
      windowStart: s.windowStart,
      windowEnd: s.windowEnd,
    }));

  // Load chore templates once
  useEffect(() => {
    api.getChores().then(setChores).catch(console.error);
  }, [setChores]);

  // Reload occurrences whenever the window changes
  useEffect(() => {
    api.getOccurrences(windowStart, windowEnd).then(setOccurrences).catch(console.error);
  }, [windowStart, windowEnd, setOccurrences]);

  const create = async (body: api.ChoreInput) => {
    const chore = await api.createChore(body);
    upsertChore(chore);
    // Refresh occurrences after creating a new chore
    const updated = await api.getOccurrences(windowStart, windowEnd);
    setOccurrences(updated);
    return chore;
  };

  const update = async (id: number, body: Partial<api.ChoreInput>) => {
    const chore = await api.updateChore(id, body);
    upsertChore(chore);
    const updated = await api.getOccurrences(windowStart, windowEnd);
    setOccurrences(updated);
    return chore;
  };

  const remove = async (id: number) => {
    await api.deleteChore(id);
    removeChore(id);
    const updated = await api.getOccurrences(windowStart, windowEnd);
    setOccurrences(updated);
  };

  return { chores, occurrences, create, update, remove };
}
