import { create } from "zustand";

export type SaveStatus = "saved" | "unsaved" | "saving" | "failed" | "conflict" | "blocked" | "account" | "oversized";

type SaveStatusState = {
  status: SaveStatus;
  message: string | null;
  titleChanged: boolean;
  setStatus: (status: SaveStatus, message?: string) => void;
  setTitleChanged: (titleChanged: boolean) => void;
};

export const useSaveStatusStore = create<SaveStatusState>((set) => ({
  status: "saved",
  message: null,
  titleChanged: false,
  setStatus: (status, message) => set({ status, message: message ?? null }),
  setTitleChanged: (titleChanged) => set({ titleChanged }),
}));
