import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CLOUDMAX_COLORS, CLOUDMAX_UK_SIZES } from '@/lib/cloudMaxOffer';

/** One cart line on the isolated Cloud Max page: a colour + UK size and how many pairs. */
export type CloudMaxCartLine = { color: string; size: string; quantity: number };

type CloudMaxCartState = {
  lines: CloudMaxCartLine[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  add: (color: string, size: string, quantity?: number) => void;
  setQuantity: (color: string, size: string, quantity: number) => void;
  remove: (color: string, size: string) => void;
  clear: () => void;
};

const isValid = (color: string, size: string) =>
  CLOUDMAX_COLORS.some((c) => c.id === color) && CLOUDMAX_UK_SIZES.includes(size);

/** Cart for /cloud-max only — it never holds other products. */
export const useCloudMaxCart = create<CloudMaxCartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      setOpen: (open) => set({ isOpen: open }),
      add: (color, size, quantity = 1) => {
        if (!isValid(color, size) || quantity < 1) return;
        set((s) => {
          const existing = s.lines.find((l) => l.color === color && l.size === size);
          const lines = existing
            ? s.lines.map((l) => (l === existing ? { ...l, quantity: l.quantity + quantity } : l))
            : [...s.lines, { color, size, quantity }];
          return { lines, isOpen: true };
        });
      },
      setQuantity: (color, size, quantity) =>
        set((s) => ({
          lines: quantity < 1
            ? s.lines.filter((l) => !(l.color === color && l.size === size))
            : s.lines.map((l) => (l.color === color && l.size === size ? { ...l, quantity: Math.floor(quantity) } : l)),
        })),
      remove: (color, size) => set((s) => ({ lines: s.lines.filter((l) => !(l.color === color && l.size === size)) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: 'cloudmax-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      merge: (persisted, current) => {
        const lines = ((persisted as { lines?: CloudMaxCartLine[] })?.lines ?? []).filter((l) => isValid(l.color, l.size) && l.quantity > 0);
        return { ...current, lines };
      },
    },
  ),
);

/** Expands cart lines into one entry per pair, the shape the Cloud Max checkout expects. */
export const cloudMaxCartPairs = (lines: CloudMaxCartLine[]) =>
  lines.flatMap((l) => Array.from({ length: l.quantity }, () => ({ color: l.color, size: l.size })));
