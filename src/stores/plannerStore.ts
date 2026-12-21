import { create } from "zustand";
import type { PlannerDraft } from "@/types/types";

type PlannerStore = {
  generationId: string | null;
  draft: PlannerDraft | null;
  jobTargetId: string | undefined;
  setPreview: (input: {
    generationId: string;
    draft: PlannerDraft;
    jobTargetId?: string;
  }) => void;
  updateDraft: (draft: PlannerDraft) => void;
  clearPreview: () => void;
};

export const usePlannerStore = create<PlannerStore>((set) => ({
  generationId: null,
  draft: null,
  jobTargetId: undefined,
  setPreview: ({ generationId, draft, jobTargetId }) => {
    set({ generationId, draft, jobTargetId });
  },
  updateDraft: (draft) => {
    set({ draft });
  },
  clearPreview: () => {
    set({ generationId: null, draft: null, jobTargetId: undefined });
  },
}));
