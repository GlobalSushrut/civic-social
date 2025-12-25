import { create } from 'zustand';
import { apiFetch } from '../lib/apiClient';

interface Group {
  id: string;
  name: string;
  slug?: string;
  tier?: string;
  jurisdiction?: string;
  description?: string;
  memberCount?: number;
}

interface GroupState {
  groups: Group[];
  currentGroup: Group | null;
  loading: boolean;
  error: string | null;
  
  fetchGroups: () => Promise<void>;
  createGroup: (data: any) => Promise<Group>;
  joinGroup: (groupId: string) => Promise<void>;
  setCurrentGroup: (group: Group | null) => void;
}

export const useGroupStore = create<GroupState>((set, get) => ({
  groups: [],
  currentGroup: null,
  loading: false,
  error: null,

  fetchGroups: async () => {
    set({ loading: true, error: null });
    try {
      const data = await apiFetch<any>('/groups', { auth: true });
      set({ groups: data.groups || data || [], loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  createGroup: async (data: any) => {
    set({ loading: true, error: null });
    try {
      const result = await apiFetch<any>('/groups/create', {
        method: 'POST',
        auth: true,
        body: data,
      });
      if (result.group) {
        set((state) => ({ groups: [result.group, ...state.groups], loading: false }));
        return result.group;
      }
      throw new Error('Failed to create group');
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  joinGroup: async (groupId: string) => {
    set({ loading: true, error: null });
    try {
      await apiFetch<any>(`/groups/${groupId}/join`, { method: 'POST', auth: true, body: {} });
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  setCurrentGroup: (group: Group | null) => {
    set({ currentGroup: group });
  },
}));
