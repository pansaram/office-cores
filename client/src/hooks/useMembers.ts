import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import * as api from '../api';

export function useMembers() {
  const { members, setMembers, upsertMember, removeMember } = useAppStore(s => ({
    members: s.members,
    setMembers: s.setMembers,
    upsertMember: s.upsertMember,
    removeMember: s.removeMember,
  }));

  useEffect(() => {
    api.getMembers().then(setMembers).catch(console.error);
  }, [setMembers]);

  const create = async (body: Parameters<typeof api.createMember>[0]) => {
    const member = await api.createMember(body);
    upsertMember(member);
    return member;
  };

  const update = async (id: number, body: Parameters<typeof api.updateMember>[1]) => {
    const member = await api.updateMember(id, body);
    upsertMember(member);
    return member;
  };

  const remove = async (id: number) => {
    await api.deleteMember(id);
    removeMember(id);
  };

  return { members, create, update, remove };
}
