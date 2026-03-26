import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ShopifyProduct } from '@/lib/shopify';
import { resolveCheckoutVariantId, buildCheckoutPermalink } from '@/lib/checkoutMapping';

export interface CartItem {
  product: ShopifyProduct;
  variantId: string; // display store variant ID (for UI)
  checkoutVariantId: string; // checkout store variant ID (for checkout URL)
  variantTitle: string;
  price: { amount: string; currencyCode: string };
  quantity: number;
  selectedOptions: Array<{ name: string; value: string }>;
  isExternalProduct?: boolean;
}

interface CartStore {
  items: CartItem[];
  isLoading: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, 'checkoutVariantId'> & { checkoutVariantId?: string }) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  getCheckoutUrl: () => string | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isOpen: false,
      setIsOpen: (open) => set({ isOpen: open }),

      addItem: async (item) => {
        const { items } = get();
        const existingItem = items.find(i => i.variantId === item.variantId);

        set({ isLoading: true });
        try {
          // Resolve checkout variant ID if not provided
          let checkoutVariantId = item.checkoutVariantId;
          if (!checkoutVariantId) {
            if (item.isExternalProduct) {
              checkoutVariantId = item.variantId;
            } else {
              const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
              const sizeTitle = sizeOption?.value || item.variantTitle;
              checkoutVariantId = await resolveCheckoutVariantId(item.product.node.handle, sizeTitle) || item.variantId;
            }
          }

          const cartItem: CartItem = { ...item, checkoutVariantId };

          if (existingItem) {
            set({
              items: items.map(i =>
                i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            });
          } else {
            set({ items: [...items, cartItem] });
          }
        } catch (error) {
          console.error('Failed to add item:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }
        set({
          items: get().items.map(i =>
            i.variantId === variantId ? { ...i, quantity } : i
          ),
        });
      },

      removeItem: (variantId) => {
        const newItems = get().items.filter(i => i.variantId !== variantId);
        if (newItems.length === 0) {
          get().clearCart();
        } else {
          set({ items: newItems });
        }
      },

      clearCart: () => set({ items: [] }),

      getCheckoutUrl: () => {
        const { items } = get();
        if (items.length === 0) return null;
        return buildCheckoutPermalink(items);
      },
    }),
    {
      name: 'shopify-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
