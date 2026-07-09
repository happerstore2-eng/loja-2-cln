import { useState } from 'react';
import { X, Loader2, Minus, Plus, ShoppingBag, Lock } from 'lucide-react';
import { useLuxuryCart } from '@/stores/luxuryCartStore';
import { getActiveLuxuryConfig } from '@/lib/luxuryCheckout';

export const LuxuryCartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQty, removeItem } = useLuxuryCart();
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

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

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[90]"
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
        <header className="flex items-center justify-between px-6 py-5 border-b border-black/10">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
            <h2 className="text-[11px] uppercase tracking-[0.3em]">Your Bag ({items.length})</h2>
          </div>
          <button onClick={() => setIsOpen(false)} aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-8 gap-3">
              <ShoppingBag className="w-10 h-10 text-neutral-300" strokeWidth={1} />
              <p className="text-sm text-neutral-500">Your bag is empty.</p>
              <button
                onClick={() => setIsOpen(false)}
                className="mt-2 text-[10px] uppercase tracking-[0.3em] border border-black px-6 py-3 hover:bg-black hover:text-white transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/5">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 px-6 py-5">
                  <div className="w-20 h-24 bg-neutral-100 shrink-0 overflow-hidden">
                    <img src={i.image} alt={i.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3 mb-1">
                      <p className="font-serif text-sm leading-tight">{i.name}</p>
                      <button
                        onClick={() => removeItem(i.key)}
                        className="text-neutral-400 hover:text-black shrink-0"
                        aria-label="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-medium mb-3">${i.price}</p>
                    <div className="inline-flex items-center border border-black/15">
                      <button
                        onClick={() => updateQty(i.key, i.qty - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs">{i.qty}</span>
                      <button
                        onClick={() => updateQty(i.key, i.qty + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-black/10 px-6 py-5 space-y-4">
            {items.length >= 2 && (
              <div className="bg-neutral-100 text-[11px] uppercase tracking-[0.2em] py-2.5 px-3 text-center">
                🎁 Exclusive gift unlocked
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="uppercase tracking-[0.2em] text-[11px]">Subtotal</span>
              <span className="font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-black text-white text-[11px] uppercase tracking-[0.3em] py-4 hover:bg-neutral-800 transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
              Secure Checkout
            </button>
            <p className="text-[10px] text-neutral-500 text-center">Complimentary shipping · 30-day returns</p>
          </footer>
        )}
      </aside>
    </>
  );
};
