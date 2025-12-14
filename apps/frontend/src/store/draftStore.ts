import { create } from "zustand";

export type TicketDraft = {
  title?: string;
  description?: string;
  categoryId: string;
  deadline?: string;
};

export interface DraftStore {
  drafts: Record<string, TicketDraft>;
  setDraft: (key: string, draft: Partial<TicketDraft>) => void;
  clearDraft: (key: string) => void;
  getDraft: (key: string) => TicketDraft | undefined;
}

export const useDraftStore = create<DraftStore>((set, get) => ({
  drafts: {},

  setDraft: (key, data) => {
    set((state) => ({
      drafts: { ...state.drafts, [key]: { ...state.drafts[key], ...data } },
    }));
  },
  clearDraft: (key) => {
    set((state) => {
      const newDrafts = { ...state.drafts };
      delete newDrafts[key];
      return { drafts: newDrafts };
    });
  },
  getDraft: (key) => {
    return get().drafts[key];
  },
}));
