import { create } from "zustand";

type SessionState = { userId: string | null; setUserId: (userId: string) => void };

export const useSessionStore = create<SessionState>((set) => ({
  userId: null,
  setUserId: (userId) => set({ userId }),
}));
