import { create } from "zustand";

export type SaveStatus = "saved" | "unsaved" | "saving" | "failed" | "conflict" | "blocked" | "account" | "oversized";

type SaveStatusState = {
  status: SaveStatus;
  message: string | null;
  setStatus: (status: SaveStatus, message?: string) => void;
};

export const useSaveStatusStore = create<SaveStatusState>((set) => ({
  status: "saved",
  message: null,
  setStatus: (status, message) => set({ status, message: message ?? null }),
}));
