import { useState } from 'react';
import { X, Loader2, Minus, Plus, ShoppingBag, Lock, Truck, RotateCcw, ShieldCheck, Gift, Plus as PlusIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLuxuryCart } from '@/stores/luxuryCartStore';
import { getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { LUXURY_BAGS } from '@/lib/luxuryBagsCatalog';

export const LuxuryCartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQty, removeItem, addItem } = useLuxuryCart();
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const compareTotal = items.reduce((s, i) => s + i.compare * i.qty, 0);
  const savings = Math.max(0, compareTotal - subtotal);

  const inCartKeys = new Set(items.map((i) => i.key));
  const upsells = LUXURY_BAGS.filter((b) => !inCartKeys.has(b.key));

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const cfg = await getActiveLuxuryConfig();
      const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const parts = items
        .map((i) => {
          const vid = cfg.variants[i.key];
          return vid ? `${vid}:${i.qty}` : null;
        })
        .filter(Boolean);
      if (parts.length === 0) {
        setLoading(false);
        return;
      }
      window.location.href = `https://${domain}/cart/${parts.join(',')}?checkout`;
    } catch {
      setLoading(false);
    }
  };

  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[90] backdrop-blur-[2px]"
          onClick={() => setIsOpen(false)}
          aria-hidden
        />
      )}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[100] shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        {/* HEADER */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-black/10">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
            <h2 className="text-[11px] uppercase tracking-[0.3em]">
              Your Cart {itemCount > 0 && <span className="text-neutral-500">({itemCount})</span>}
            </h2>
          </div>
          <button onClick={() => setIsOpen(false)} aria-label="Close" className="p-1 -mr-1 hover:opacity-60">
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* ITEMS */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-8 gap-4">
              <ShoppingBag className="w-12 h-12 text-neutral-300" strokeWidth={1} />
              <p className="text-sm text-neutral-500">Your cart is empty.</p>
              <button
                onClick={() => setIsOpen(false)}
                className="mt-1 text-[10px] uppercase tracking-[0.3em] border border-black px-6 py-3 hover:bg-black hover:text-white transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/5">
              {items.map((i) => {
                const savedPct = i.compare > i.price ? Math.round(((i.compare - i.price) / i.compare) * 100) : 0;
                return (
                  <li key={i.key} className="flex gap-4 px-5 py-5">
                    <div className="w-24 h-28 bg-neutral-100 shrink-0 overflow-hidden rounded-sm">
                      <img src={i.image} alt={i.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-3 mb-1">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-0.5">Panthari</p>
                          <p className="font-serif text-sm leading-tight">{i.name}</p>
                        </div>
                        <button
                          onClick={() => removeItem(i.key)}
                          className="text-neutral-400 hover:text-black shrink-0 -mt-0.5"
                          aria-label="Remove"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 mb-3 mt-1.5">
                        <span className="text-sm font-semibold">${i.price}</span>
                        {i.compare > i.price && (
                          <>
                            <span className="text-xs text-neutral-400 line-through">${i.compare}</span>
                            {savedPct > 0 && (
                              <span className="text-[9px] uppercase tracking-[0.15em] font-bold text-green-700">
                                −{savedPct}%
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="inline-flex items-center border border-black/15 rounded-full">
                        <button
                          onClick={() => updateQty(i.key, i.qty - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-l-full"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">{i.qty}</span>
                        <button
                          onClick={() => updateQty(i.key, i.qty + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-r-full"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* UPSELLS — horizontal carousel */}
          {items.length > 0 && upsells.length > 0 && (
            <div className="border-t border-black/10 py-5 bg-neutral-50">
              <div className="flex items-center justify-between px-5 mb-4">
                <div className="flex items-center gap-2">
                  <Gift className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <p className="text-[10px] uppercase tracking-[0.25em] font-semibold">You May Also Love</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => document.getElementById('luxury-upsell-scroll')?.scrollBy({ left: -220, behavior: 'smooth' })}
                    className="w-7 h-7 border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition rounded-full"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => document.getElementById('luxury-upsell-scroll')?.scrollBy({ left: 220, behavior: 'smooth' })}
                    className="w-7 h-7 border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition rounded-full"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div
                id="luxury-upsell-scroll"
                className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-5 pb-1"
                style={{ scrollbarWidth: 'none' }}
              >
                {upsells.map((b) => {
                  const savedPct = Math.round(((b.compare - b.price) / b.compare) * 100);
                  return (
                    <div
                      key={b.key}
                      className="snap-start shrink-0 w-[180px] bg-white p-3 rounded-sm border border-black/5 flex flex-col"
                    >
                      <div className="aspect-square bg-neutral-100 overflow-hidden rounded-sm mb-2">
                        <img src={b.image} alt={b.name} className="w-full h-full object-cover" />
                      </div>
                      <p className="font-serif text-xs leading-tight line-clamp-2 min-h-[2rem]">{b.name}</p>
                      <div className="flex items-baseline gap-1.5 mt-1 mb-2">
                        <span className="text-xs font-semibold">${b.price}</span>
                        <span className="text-[10px] text-neutral-400 line-through">${b.compare}</span>
                        {savedPct > 0 && (
                          <span className="text-[8px] uppercase tracking-[0.1em] font-bold text-green-700">−{savedPct}%</span>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          addItem({ key: b.key, name: b.name, image: b.image, price: b.price, compare: b.compare })
                        }
                        aria-label={`Add ${b.name} to cart`}
                        className="mt-auto w-full inline-flex items-center justify-center gap-1 bg-black text-white text-[9px] uppercase tracking-[0.2em] px-3 py-2 hover:bg-neutral-800 transition"
                      >
                        <PlusIcon className="w-3 h-3" /> Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        {items.length > 0 && (
          <footer className="border-t border-black/10 px-5 py-4 space-y-3 bg-white">
            {itemCount >= 2 && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2.5">
                <Gift className="w-4 h-4 text-green-700 shrink-0" strokeWidth={1.5} />
                <p className="text-[10px] uppercase tracking-[0.2em] text-green-800 font-semibold leading-tight">
                  Exclusive gift unlocked
                </p>
              </div>
            )}

            {/* Subtotal + comparative */}
            <div className="space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="uppercase tracking-[0.2em] text-[11px] text-neutral-600">Subtotal</span>
                <div className="flex items-baseline gap-2">
                  {compareTotal > subtotal && (
                    <span className="text-xs text-neutral-400 line-through">${compareTotal.toFixed(2)}</span>
                  )}
                  <span className="text-lg font-semibold">${subtotal.toFixed(2)}</span>
                </div>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-green-700 font-semibold">
                  <span>You save</span>
                  <span>−${savings.toFixed(2)}</span>
                </div>
              )}
              <p className="text-[10px] text-neutral-500">Taxes & shipping calculated at checkout.</p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-green-800 text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs font-semibold hover:bg-green-900 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Secure Checkout — ${subtotal.toFixed(2)}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
              <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/10">
              <div className="text-center">
                <Truck className="w-4 h-4 mx-auto mb-1" strokeWidth={1.3} />
                <p className="text-[9px] uppercase tracking-[0.15em]">Free Shipping</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-4 h-4 mx-auto mb-1" strokeWidth={1.3} />
                <p className="text-[9px] uppercase tracking-[0.15em]">30-Day Returns</p>
              </div>
              <div className="text-center">
                <ShieldCheck className="w-4 h-4 mx-auto mb-1" strokeWidth={1.3} />
                <p className="text-[9px] uppercase tracking-[0.15em]">Secure Checkout</p>
              </div>
            </div>
          </footer>
        )}
      </aside>
    </>
  );
};
