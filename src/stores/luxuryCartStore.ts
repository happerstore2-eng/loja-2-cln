import { create } from 'zustand';
import type { LuxuryProductKey } from '@/lib/luxuryCheckout';
import { trackAddToCart } from '@/lib/fbPixel';

export interface LuxuryCartItem {
  key: LuxuryProductKey;
  name: string;
  image: string;
  price: number;
  compare: number;
  qty: number;
}

interface LuxuryCartStore {
  items: LuxuryCartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<LuxuryCartItem, 'qty'>) => void;
  updateQty: (key: LuxuryProductKey, qty: number) => void;
  removeItem: (key: LuxuryProductKey) => void;
  clear: () => void;
}

export const useLuxuryCart = create<LuxuryCartStore>((set, get) => ({
  items: [],
  isOpen: false,
  setIsOpen: (open) => set({ isOpen: open }),
  addItem: (item) => {
    try {
      trackAddToCart({
        value: item.price,
        currency: 'USD',
        contentName: item.name,
        contentId: item.key,
        quantity: 1,
      });
    } catch (e) {
      console.warn('[AddToCart tracking] failed', e);
    }
    const existing = get().items.find((i) => i.key === item.key);
    if (existing) {
      set({
        items: get().items.map((i) => (i.key === item.key ? { ...i, qty: i.qty + 1 } : i)),
        isOpen: true,
      });
    } else {
      set({ items: [...get().items, { ...item, qty: 1 }], isOpen: true });
    }
  },
  updateQty: (key, qty) => {
    if (qty <= 0) {
      set({ items: get().items.filter((i) => i.key !== key) });
      return;
    }
    set({ items: get().items.map((i) => (i.key === key ? { ...i, qty } : i)) });
  },
  removeItem: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
  clear: () => set({ items: [] }),
}));
