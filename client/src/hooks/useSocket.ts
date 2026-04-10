import { useEffect } from 'react';
import socket from '../socket';
import { useAppStore } from '../store/appStore';
import * as api from '../api';
import type { Chore, Member } from '../types';

export function useSocket() {
  const store = useAppStore();

  useEffect(() => {
    const refreshOccurrences = () => {
      api
        .getOccurrences(store.windowStart, store.windowEnd)
        .then(store.setOccurrences)
        .catch(console.error);
    };

    socket.on('member:created', (m: Member) => store.upsertMember(m));
    socket.on('member:updated', (m: Member) => store.upsertMember(m));
    socket.on('member:deleted', ({ id }: { id: number }) => store.removeMember(id));

    socket.on('chore:created', (c: Chore) => { store.upsertChore(c); refreshOccurrences(); });
    socket.on('chore:updated', (c: Chore) => { store.upsertChore(c); refreshOccurrences(); });
    socket.on('chore:deleted', ({ id }: { id: number }) => { store.removeChore(id); refreshOccurrences(); });

    socket.on('occurrence:upserted', () => refreshOccurrences());
    socket.on('occurrence:deleted', () => refreshOccurrences());

    return () => {
      socket.off('member:created');
      socket.off('member:updated');
      socket.off('member:deleted');
      socket.off('chore:created');
      socket.off('chore:updated');
      socket.off('chore:deleted');
      socket.off('occurrence:upserted');
      socket.off('occurrence:deleted');
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.windowStart, store.windowEnd]);
}
