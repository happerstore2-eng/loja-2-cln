import { formatProductMarketPrice, productMarketAmount } from "@/lib/productMarketPrices";
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { X, Loader2, Minus, Plus, ShoppingBag, Lock, Truck, RotateCcw, ShieldCheck, Gift, Plus as PlusIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLuxuryCart } from '@/stores/luxuryCartStore';
import { getActiveLuxuryConfig, getConfigForVariant, GIFT_KEY, rotateVariantId } from '@/lib/luxuryCheckout';
import { useAllBags } from '@/hooks/useAllBags';
import { LUXURY_BAGS, DEFAULT_BAG_IMAGE_CLASS, BAG_SURFACE, BAG_IMAGE_BLEND } from '@/lib/luxuryBagsCatalog';
import { useLocaleStore } from '@/stores/localeStore';
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice, convertPrice, currencies } from '@/lib/currency';
import giftBox from '@/assets/gift/gift-box.png.asset.json';
import earringsGift from '@/assets/chanel25black/earrings.png';
import lvEarrings from '@/assets/lv-alma-bb/lv-earrings.png';

/** Dome BB only. The earrings are a visual cart line and are never added to checkout. */
const DOME_BB_CART_KEY = 'louis-vuitton-alma-bb-bag';
const isDomeBbCartKey = (key: string) => key.replace(/^admin:/, '') === DOME_BB_CART_KEY;
import { navigateSameTab } from "@/lib/navigateSameTab";

/** Derives the maison name from a product title when the item isn't in the static catalog. */
const BRAND_MATCHERS: [RegExp, string][] = [
  [/chanel/i, 'Chanel'],
  [/louis\s*vuitton|\blv\b/i, 'Louis Vuitton'],
  [/(yves\s*saint\s*laurent|\bysl\b|saint\s*laurent)/i, 'Yves Saint Laurent'],
  [/coach/i, 'Coach'],
  [/dior/i, 'Dior'],
  [/gucci/i, 'Gucci'],
  [/prada/i, 'Prada'],
  [/hermes|herm\u00e8s/i, 'Herm\u00e8s'],
  [/balenciaga/i, 'Balenciaga'],
  [/bottega/i, 'Bottega Veneta'],
  [/celine|c\u00e9line/i, 'Celine'],
  [/fendi/i, 'Fendi'],
  [/miu\s*miu/i, 'Miu Miu'],
  [/valentino/i, 'Valentino'],
  [/burberry/i, 'Burberry'],
  [/goyard/i, 'Goyard'],
];

const resolveBrand = (name: string) => {
  for (const [re, brand] of BRAND_MATCHERS) if (re.test(name)) return brand;
  return 'Panthari';
};

export const LuxuryCartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQty, removeItem, addItem } = useLuxuryCart();
  const [loading, setLoading] = useState(false);
  const allBags = useAllBags();
  const currency = useLiveCurrency();
  const country = useLocaleStore((s) => s.country);
  const info = currencies[currency];
  const fmt = (usd: number) => formatPrice(usd, currency);


  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const compareTotal = items.reduce((s, i) => s + i.compare * i.qty, 0);
  const savings = Math.max(0, compareTotal - subtotal);
  const subtotalLocal = items.reduce((sum, item) => sum + productMarketAmount(item.key, item.price, currency, item.qty), 0);
  const compareTotalLocal = convertPrice(compareTotal, currency);

  const inCartKeys = new Set(items.map((i) => i.key));
  const bagCount = items.filter((i) => i.key !== 'chanel-gucci-earrings-kit').reduce((sum, item) => sum + item.qty, 0);
  // Isolated landing pages must not promote the rest of the catalog.
  const isolatedLanding =
    typeof window !== 'undefined' &&
    /^\/(panthari-bag|pb|white-bags|wht-bags)/.test(window.location.pathname);
  // Every bag stays visible in the carousel, even the ones already in the cart.
  const upsells = isolatedLanding || bagCount === 0 ? [] : allBags;

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const cfg = await getActiveLuxuryConfig();
      const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const parts: string[] = [];
      for (const item of items) {
        const legacyKey = item.key.startsWith('admin:') ? item.key.slice('admin:'.length) : item.key;
        const adminKey = item.key.startsWith('admin:') ? item.key : `admin:${item.key}`;
        const variantId = rotateVariantId(
          cfg.variants[item.key] ||
          cfg.variants[legacyKey] ||
          cfg.variants[adminKey] ||
          (await getConfigForVariant(item.key))?.variants?.[item.key] ||
          (await getConfigForVariant(adminKey))?.variants?.[adminKey]
        );
        // Never send a partial order when a configured product has no variant ID.
        if (!variantId) {
          setLoading(false);
          return;
        }
        parts.push(`${variantId}:${item.qty}`);
      }
      if (parts.length === 0) {
        setLoading(false);
        return;
      }
      // 2+ bags unlock the exclusive gift — added to the checkout automatically.
      // Chanel 25 Mini already ships with its earrings inside the variant — no extra gift line.
      const giftUnlockedNow = items.filter((i) => i.key !== 'chanel-gucci-earrings-kit').reduce((s, i) => s + i.qty, 0) >= 2;
      if (giftUnlockedNow) {
        const giftId = rotateVariantId(cfg.variants[GIFT_KEY] || (await getConfigForVariant(GIFT_KEY))?.variants?.[GIFT_KEY]);
        if (giftId) parts.push(`${giftId}:1`);
      }
      const qs = new URLSearchParams();
      qs.set('checkout', '');
      if (currency && currency !== 'USD') qs.set('currency', currency);
      if (country) {
        qs.set('country', country.toUpperCase());
        qs.set('checkout[shipping_address][country_code]', country.toUpperCase());
      }
      const query = qs.toString().replace(/^checkout=&?/, 'checkout&').replace(/&$/, '');
      navigateSameTab(`https://${domain}/cart/${parts.join(',')}?${query}`);

    } catch {
      setLoading(false);
    }
  };

  const itemCount = items.reduce((s, i) => s + i.qty, 0);
  const isChanelKitKey = (key: string) => /^chanel-25-mini(-\w+)?-kit$/.test(key);
  const isChanelKey = (key: string) => /^chanel-25-mini/.test(key);
  const hasChanelKit = items.some((i) => isChanelKitKey(i.key));
  const giftUnlocked = bagCount >= 2 || hasChanelKit;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-foreground/40 z-[90] backdrop-blur-[2px]"
          onClick={() => setIsOpen(false)}
          aria-hidden
        />
      )}
      <aside
        data-no-translate
        className={`fixed top-0 right-0 h-full w-[88%] max-w-md bg-background text-foreground z-[100] shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        {/* HEADER */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
            <h2 className="text-[11px] uppercase tracking-[0.3em]">
              Your Cart {itemCount > 0 && <span className="text-muted-foreground">({itemCount})</span>}
            </h2>
          </div>
          <Button onClick={() => setIsOpen(false)} aria-label="Close" variant="ghost" size="icon" className="h-8 w-8 -mr-1 rounded-full">
            <X className="w-5 h-5" />
          </Button>
        </header>

        {/* ITEMS */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-8 gap-4">
              <ShoppingBag className="w-12 h-12 text-muted-foreground" strokeWidth={1} />
              <p className="text-sm text-muted-foreground">Your cart is empty.</p>
              <Button
                onClick={() => setIsOpen(false)}
                className="mt-1 text-[10px] uppercase tracking-[0.3em] border border-input px-6 py-3 hover:bg-primary hover:text-primary-foreground transition"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((i) => {
                const isChanelKit = isChanelKitKey(i.key);
                const catalog = LUXURY_BAGS.find((b) => b.key === i.key);
                const brand = catalog?.brand ?? resolveBrand(i.name);
                const image = catalog?.image ?? i.image;
                const displayName = catalog?.name ?? i.name;
                return (
                  <div key={i.key} className="contents">
                  <li className="flex gap-4 px-5 py-5">
                    <div className={`w-16 h-20 ${BAG_SURFACE} shrink-0 overflow-hidden rounded-sm flex items-center justify-center`}>
                      <img src={image} alt={i.name} className={`w-full h-full ${catalog?.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-3 mb-1">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-0.5">{brand}</p>
                          <p className="font-serif text-sm leading-tight">{displayName}</p>
                        </div>
                        <Button
                          onClick={() => removeItem(i.key)}
                          variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground shrink-0 -mt-0.5"
                          aria-label="Remove"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex items-baseline gap-2 mb-3 mt-1.5">
                        <span className="text-sm font-semibold">{formatProductMarketPrice(i.key, i.price, currency)}</span>
                        {i.compare > i.price && (
                          <span className="text-xs text-muted-foreground line-through">{fmt(i.compare)}</span>
                        )}
                      </div>


                      <div className="inline-flex items-center border border-input rounded-full">
                        <Button
                          onClick={() => updateQty(i.key, i.qty - 1)}
                          variant="ghost" size="icon" className="w-8 h-8 rounded-l-full rounded-r-none"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-xs font-medium">{i.qty}</span>
                        <Button
                          onClick={() => updateQty(i.key, i.qty + 1)}
                          variant="ghost" size="icon" className="w-8 h-8 rounded-r-full rounded-l-none"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </li>
                  {isChanelKit && (
                    <li className="flex gap-4 px-5 py-4 bg-muted/50">
                      <div className="w-16 h-20 bg-background shrink-0 rounded-sm flex items-center justify-center border border-border overflow-hidden">
                        <img src={earringsGift} alt="Chanel Earrings" className="w-full h-full object-contain mix-blend-multiply" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-foreground mb-0.5">Free gift</p>
                        <p className="font-serif text-sm leading-tight">Chanel Earrings</p>
                        <p className="text-xs font-semibold text-foreground mt-1.5">FREE</p>
                      </div>
                    </li>
                  )}
                  {isDomeBbCartKey(i.key) && (
                    <li className="flex gap-4 px-5 py-5" data-testid="lv-monogram-earrings-gift">
                      <div className={`w-16 h-20 ${BAG_SURFACE} shrink-0 overflow-hidden rounded-sm flex items-center justify-center`}>
                        <img src={lvEarrings} alt="LV Monogram Earrings" className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="min-w-0 mb-1">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-0.5">Free gift</p>
                          <p className="font-serif text-sm leading-tight">LV Monogram Earrings</p>
                        </div>
                        <div className="flex items-baseline gap-2 mb-3 mt-1.5">
                          <span className="text-sm font-semibold">FREE</span>
                        </div>
                        <div className="inline-flex items-center border border-input rounded-full" aria-label="Quantity 1">
                          <span className="w-8 h-8 inline-flex items-center justify-center text-muted-foreground" aria-hidden>
                            <Minus className="w-3 h-3" />
                          </span>
                          <span className="w-8 text-center text-xs font-medium">1</span>
                          <span className="w-8 h-8 inline-flex items-center justify-center text-muted-foreground" aria-hidden>
                            <Plus className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </li>
                  )}
                  </div>
                );
              })}
              {bagCount >= 2 && (
                <li className="flex gap-4 px-5 py-4 bg-muted/50">
                  <div className="w-16 h-20 bg-background shrink-0 rounded-sm flex items-center justify-center border border-border overflow-hidden">
                    <img src={giftBox.url} alt="Exclusive gift" className="w-full h-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-foreground mb-0.5">Free gift</p>
                        <p className="font-serif text-sm leading-tight uppercase">Exclusive Gift</p>
                    <p className="text-xs font-semibold text-foreground mt-1.5">FREE</p>
                  </div>
                </li>
              )}
            </ul>
          )}

          {/* UPSELLS — horizontal carousel */}
          {items.length > 0 && upsells.length > 0 && (
            <div className="border-t border-border py-5 bg-muted/50">
              <div className="flex items-center justify-between px-5 mb-4">
                <div className="flex items-center gap-2 bg-foreground text-background rounded-full px-3 py-1.5">
                  <Gift className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                  <p className="text-[9px] tracking-[0.15em] font-semibold leading-tight uppercase">
                    Your second bag gets an exclusive gift
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    onClick={() => document.getElementById('luxury-upsell-scroll')?.scrollBy({ left: -220, behavior: 'smooth' })}
                    variant="outline" size="icon" className="w-7 h-7 rounded-full"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    onClick={() => document.getElementById('luxury-upsell-scroll')?.scrollBy({ left: 220, behavior: 'smooth' })}
                    variant="outline" size="icon" className="w-7 h-7 rounded-full"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              <div
                id="luxury-upsell-scroll"
                className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-5 pb-1"
                style={{ scrollbarWidth: 'none' }}
              >
                {upsells.map((b) => {
                  return (
                    <div
                      key={b.key}
                      className="snap-start shrink-0 w-[180px] bg-background p-3 rounded-lg border border-border flex flex-col"
                    >
                      <div className={`aspect-square ${BAG_SURFACE} overflow-hidden rounded-sm mb-2 flex items-center justify-center`}>
                        <img
                          src={b.image}
                          alt={b.name}
                          className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND}`}
                        />
                      </div>
                      <p className="font-serif text-xs leading-tight line-clamp-2 min-h-[2rem]">{b.name}</p>
                      <div className="flex items-baseline gap-1.5 mt-1 mb-2">
                        <span className="text-xs font-semibold">{formatProductMarketPrice(b.key, b.price, currency)}</span>
                        <span className="text-[10px] text-muted-foreground line-through">{fmt(b.compare)}</span>
                      </div>

                      <Button
                        onClick={() =>
                          addItem({ key: b.key, name: b.name, image: b.image, price: b.price, compare: b.compare })
                        }
                        aria-label={`Add ${b.name} to cart`}
                        className="mt-auto w-full inline-flex items-center justify-center gap-1 bg-checkout-soft text-checkout-soft-foreground font-sans text-[10px] tracking-[0.15em] uppercase font-semibold rounded-full px-3 py-2 hover:bg-checkout-soft/90 transition"
                      >
                        <PlusIcon className="w-3 h-3" /> {inCartKeys.has(b.key) ? 'Add another' : 'Add'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        {items.length > 0 && (
          <footer className="border-t border-border px-5 py-4 space-y-3 bg-background">
            {giftUnlocked && (
              <div className="flex items-center gap-2 bg-muted border border-border rounded-lg px-3 py-2.5">
                <Gift className="w-4 h-4 text-foreground shrink-0" strokeWidth={1.5} />
                <p className="text-[10px] uppercase tracking-[0.2em] text-foreground font-semibold leading-tight">
                  Your complimentary gift is included
                </p>
              </div>
            )}

            {/* Subtotal + comparative */}
            <div className="space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="uppercase tracking-[0.2em] text-[11px] text-muted-foreground">Subtotal</span>
                <div className="flex items-baseline gap-2">
                  {compareTotal > subtotal && (
                    <span className="text-xs text-muted-foreground line-through">{info.symbol}{compareTotalLocal.toFixed(info.decimals)}</span>
                  )}
                  <span className="text-lg font-semibold">{info.symbol}{subtotalLocal.toFixed(info.decimals)}</span>
                </div>
              </div>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={loading}
              className="bg-checkout-soft text-checkout-soft-foreground hover:bg-checkout-soft/90 font-sans w-full h-12 rounded-full uppercase tracking-[0.15em] text-sm font-semibold gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Secure Checkout
            </Button>

            <TrustpilotStrip size="sm" />
          </footer>
        )}
      </aside>
    </>
  );
};
