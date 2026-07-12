import { create } from "zustand";
import { persist } from "zustand/middleware";

type CloakerState = {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  toggle: () => void;
};

export const useCloakerStore = create<CloakerState>()(
  persist(
    (set, get) => ({
      enabled: true,
      setEnabled: (v) => set({ enabled: v }),
      toggle: () => set({ enabled: !get().enabled }),
    }),
    { name: "panthari-desktop-cloaker" }
  )
);
