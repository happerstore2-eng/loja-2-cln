import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ShopifyProduct } from '@/lib/shopify';
import { resolveCheckoutVariantId, buildCheckoutPermalink, getRotatedMndVariantId, getMainCheckoutVariantId, getChuntaPromoCheckoutVariantId, MND_001_PROMO_79_VARIANTS } from '@/lib/checkoutMapping';
import { trackAddToCart } from '@/lib/fbPixel';
import { externalProducts } from '@/data/externalProducts';
import { externalProductsJP } from '@/data/externalProductsJP';
import { mnd002Products } from '@/data/externalProductsMnd002';

// Flat set of every PROMO $79 variant ID (across colorways/sizes) so we can
// detect upsell items at checkout time and avoid overwriting them with the
// $99 main rotation ID.
const PROMO_79_ID_SET = new Set<string>(
  Object.values(MND_001_PROMO_79_VARIANTS).flatMap(sizeMap => Object.values(sizeMap).map(String))
);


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
  hasHydrated: boolean;
  setIsOpen: (open: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: Omit<CartItem, 'checkoutVariantId'> & { checkoutVariantId?: string }) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  getCheckoutUrl: (options?: { currency?: string }) => string | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isOpen: false,
      hasHydrated: false,
      setIsOpen: (open) => set({ isOpen: open }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: async (item) => {
        set({ isLoading: true });
        try {
          let checkoutVariantId = item.checkoutVariantId;
          const isChuntaUpsell =
            (item.variantId || '').includes('upsell-') &&
            (item.product?.node?.handle || '').startsWith('chunta-') &&
            item.product?.node?.productType === 'Running Shoes';

          if (isChuntaUpsell) {
            const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
            const sizeTitle = sizeOption?.value || item.variantTitle;
            const colorId = (item.variantId || '').match(/upsell-(.+)-[^-]+$/)?.[1];
            checkoutVariantId = (colorId && getChuntaPromoCheckoutVariantId(colorId, sizeTitle))
              || getChuntaPromoCheckoutVariantId(item.product.node.handle, sizeTitle)
              || checkoutVariantId;
          }
          if (!checkoutVariantId) {
            if (item.isExternalProduct) {
              // Try rotated MND variant first
              const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
              const sizeTitle = sizeOption?.value || item.variantTitle;
              const rotatedId = getRotatedMndVariantId(item.product.node.handle, sizeTitle);
              if (rotatedId) {
                checkoutVariantId = `gid://shopify/ProductVariant/${rotatedId}`;
              } else {
                checkoutVariantId = item.variantId;
              }
            } else {
              const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
              const sizeTitle = sizeOption?.value || item.variantTitle;
              checkoutVariantId = await resolveCheckoutVariantId(item.product.node.handle, sizeTitle) || item.variantId;
            }
          }

          const cartItem: CartItem = { ...item, checkoutVariantId };

          set((state) => {
            const existingItem = state.items.find((i) => i.variantId === item.variantId);

            if (existingItem) {
              return {
                items: state.items.map((i) =>
                  i.variantId === item.variantId
                    ? { ...i, quantity: i.quantity + item.quantity }
                    : i
                ),
                isOpen: true,
              };
            }

            return {
              items: [...state.items, cartItem],
              isOpen: true,
            };
          });

          try {
            trackAddToCart({
              value: parseFloat(item.price.amount) * item.quantity,
              currency: item.price.currencyCode || 'USD',
              contentName: item.product?.node?.title,
              contentId: checkoutVariantId,
              quantity: item.quantity,
            });
          } catch (e) {
            console.warn('[AddToCart tracking] failed', e);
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

        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i
          ),
        }));
      },

      removeItem: (variantId) => {
        let newItems = get().items.filter((i) => i.variantId !== variantId);

        // Anti-burla Cloud Max: se sobrou só upsells (sem tênis principal),
        // converte o primeiro upsell em tênis principal (preço cheio).
        const hasFullCloudMaxShoe = newItems.some((i) => {
          const h = i.product?.node?.handle || '';
          return h.startsWith('cloudmax-') && !h.startsWith('cloudmax-upsell-') && i.product?.node?.productType === 'Running Shoes';
        });
        const cmUpsellIdx = newItems.findIndex((i) => (i.product?.node?.handle || '').startsWith('cloudmax-upsell-'));

        if (!hasFullCloudMaxShoe && cmUpsellIdx !== -1) {
          const upsell = newItems[cmUpsellIdx];
          const oldHandle = upsell.product?.node?.handle || '';
          const newHandle = oldHandle.replace('cloudmax-upsell-', 'cloudmax-');
          const promoted = {
            ...upsell,
            product: {
              ...upsell.product,
              node: {
                ...upsell.product.node,
                handle: newHandle,
                productType: 'Running Shoes',
              },
            },
          };
          newItems = newItems.map((it, idx) => (idx === cmUpsellIdx ? promoted : it));
        }

        // Anti-burla CHUNTA (BOGO): se sobrou só upsells FREE ($0) sem o tênis
        // principal pago, promove o primeiro upsell para preço cheio ($129) para
        // o cliente não burlar removendo o tênis pago e ficando só com grátis.
        const isChuntaShoe = (i: typeof newItems[number]) => {
          const h = i.product?.node?.handle || '';
          return h.startsWith('chunta-') && i.product?.node?.productType === 'Running Shoes';
        };
        const isChuntaFreeUpsell = (i: typeof newItems[number]) =>
          isChuntaShoe(i) && (i.variantId || '').includes('upsell-') && (i.price?.amount === '0' || i.price?.amount === '0.00' || parseFloat(i.price?.amount || '0') === 0);
        const isChuntaMain = (i: typeof newItems[number]) => isChuntaShoe(i) && !(i.variantId || '').includes('upsell-');

        const hasFullChuntaShoe = newItems.some(isChuntaMain);
        const chuntaFreeIdx = newItems.findIndex(isChuntaFreeUpsell);

        if (!hasFullChuntaShoe && chuntaFreeIdx !== -1) {
          const upsell = newItems[chuntaFreeIdx];
          const handle = upsell.product?.node?.handle || '';
          const sizeOption = upsell.selectedOptions.find(o => o.name === 'Size');
          const sizeTitle = sizeOption?.value || upsell.variantTitle || '';
          // Reuse the existing checkoutVariantId (promo $59 variant) — the cart
          // displays $129 but checkout cost defaults to whatever the variant is.
          const promoted = {
            ...upsell,
            variantId: `${handle}-size-${sizeTitle}`,
            price: { ...upsell.price, amount: '129.00' },
          };
          newItems = newItems.map((it, idx) => (idx === chuntaFreeIdx ? promoted : it));
        }


        // Anti-burla MND 001: se sobrou só upsells PROMO ($79), promove o primeiro
        // ao preço cheio ($99) para o cliente não burlar removendo o tênis principal.
        const isMndShoe = (i: typeof newItems[number]) => {
          const h = i.product?.node?.handle || '';
          return h.startsWith('mnd-001');
        };
        const isMndPromo = (i: typeof newItems[number]) => {
          const raw = (i.checkoutVariantId || '').replace('gid://shopify/ProductVariant/', '');
          return isMndShoe(i) && (PROMO_79_ID_SET.has(raw) || i.price?.amount === '79.00' || i.price?.amount === '79');
        };
        const isMndMain = (i: typeof newItems[number]) => isMndShoe(i) && !isMndPromo(i);

        const hasFullMndShoe = newItems.some(isMndMain);
        const mndPromoIdx = newItems.findIndex(isMndPromo);

        if (!hasFullMndShoe && mndPromoIdx !== -1) {
          const upsell = newItems[mndPromoIdx];
          const handle = upsell.product?.node?.handle || '';
          const sizeOption = upsell.selectedOptions.find(o => o.name === 'Size');
          const sizeTitle = sizeOption?.value || upsell.variantTitle || '';
          const mainId = getRotatedMndVariantId(handle, sizeTitle) || getMainCheckoutVariantId(handle, sizeTitle);
          const mainGid = mainId ? `gid://shopify/ProductVariant/${mainId}` : upsell.variantId;
          const promoted = {
            ...upsell,
            // Swap variantId to the main $99 variant so re-adding the $79 upsell
            // creates a new line item instead of bumping the promoted one's qty.
            variantId: mainGid,
            checkoutVariantId: mainGid,
            price: { ...upsell.price, amount: '99.00' },
          };
          newItems = newItems.map((it, idx) => (idx === mndPromoIdx ? promoted : it));
        }

        set({ items: newItems });
      },

      clearCart: () => set({ items: [] }),

      getCheckoutUrl: (options?: { currency?: string }) => {
        const { items } = get();
        if (items.length === 0) return null;

        // Re-resolve MND variant IDs at checkout time (rotation may have changed)
        const resolvedItems = items.map(item => {
          const handle = item.product?.node?.handle || '';
          if (item.isExternalProduct && handle.startsWith('mnd-001')) {
            // Preserve PROMO $79 upsell IDs — don't rotate them to the $99 main.
            const currentRaw = (item.checkoutVariantId || '').replace('gid://shopify/ProductVariant/', '');
            if (PROMO_79_ID_SET.has(currentRaw)) {
              return { ...item, handle };
            }
            const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
            const sizeTitle = sizeOption?.value || item.variantTitle;
            const rotatedId = getRotatedMndVariantId(handle, sizeTitle);
            console.log('[Checkout] MND rotation:', { handle, sizeTitle, rotatedId });
            if (rotatedId) {
              return {
                ...item,
                checkoutVariantId: `gid://shopify/ProductVariant/${rotatedId}`,
                handle,
              };
            }
          }
          return { ...item, handle };
        });

        const url = buildCheckoutPermalink(resolvedItems, options);
        console.log('[Checkout] URL:', url);
        return url;
      },
    }),
    {
      name: 'shopify-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        if (!state || !state.items) return;

        // Sync Nike Mind prices when they change across deployments
        const updatedItems = state.items.map((item) => {
          const handle = item.product?.node?.handle || '';
          const currency = item.price?.currencyCode || 'USD';

          if (handle.startsWith('mnd-001-') && currency === 'USD') {
            // Keep promo $79 upsell prices intact
            if (item.price?.amount === '79.00' || item.price?.amount === '79') return item;
            const current = externalProducts.find(p => p.handle === handle);
            if (current && item.price.amount !== String(current.price)) {
              return { ...item, price: { ...item.price, amount: String(current.price) } };
            }
          }
          if (handle.startsWith('mnd-001-') && currency === 'JPY') {
            const current = externalProductsJP.find(p => p.handle === handle);
            if (current && item.price.amount !== String(current.price)) {
              return { ...item, price: { ...item.price, amount: String(current.price) } };
            }
          }
          if (handle.startsWith('mnd-002-') && currency === 'USD') {
            const current = mnd002Products.find(p => p.handle === handle);
            if (current && item.price.amount !== String(current.price)) {
              return { ...item, price: { ...item.price, amount: String(current.price) } };
            }
          }
          return item;
        });

        const hasChanges = updatedItems.some((item, i) => item.price.amount !== state.items[i].price.amount);
        if (hasChanges) {
          state.items = updatedItems;
        }
      },
    }
  )
);
