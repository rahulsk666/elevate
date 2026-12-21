import { create } from "zustand";
import type { CareerTargetResult } from "@/types/types";

type CareerStore = {
  target: CareerTargetResult | null;
  setTarget: (target: CareerTargetResult) => void;
  clearTarget: () => void;
};

export const useCareerStore = create<CareerStore>((set) => ({
  target: null,
  setTarget: (target) => {
    set({ target });
  },
  clearTarget: () => {
    set({ target: null });
  },
}));
