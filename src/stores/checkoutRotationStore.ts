import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type RotationMode = 'manual' | 'auto';

interface CheckoutRotationState {
  mode: RotationMode;
  intervalMinutes: number; // when auto: how often to switch
  order: string[]; // ordered list of config IDs to rotate through
  lastSwitchAt: number | null;
  setMode: (m: RotationMode) => void;
  setInterval: (mins: number) => void;
  setOrder: (order: string[]) => void;
  markSwitched: () => void;
}

export const useCheckoutRotation = create<CheckoutRotationState>()(
  persist(
    (set) => ({
      mode: 'manual',
      intervalMinutes: 60,
      order: [],
      lastSwitchAt: null,
      setMode: (mode) => set({ mode, lastSwitchAt: mode === 'auto' ? Date.now() : null }),
      setInterval: (intervalMinutes) => set({ intervalMinutes }),
      setOrder: (order) => set({ order }),
      markSwitched: () => set({ lastSwitchAt: Date.now() }),
    }),
    {
      name: 'panthari-checkout-rotation',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
