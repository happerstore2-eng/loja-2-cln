import { useEffect, useState } from "react";
import { Gift, Loader2, Lock, Minus, Plus, ShoppingBag, Trash2, Zap } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { CLOUDMAX_BOGO_PRICE, CLOUDMAX_UK_SIZES, cloudMaxCartTotals } from "@/lib/cloudMaxOffer";
import { CLOUDMAX_COLOR_MEDIA, cloudMaxColorMedia } from "@/lib/cloudMaxColors";
import { createCloudMaxCheckout } from "@/lib/cloudMaxCheckout";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { cloudMaxCartPairs, useCloudMaxCart } from "@/stores/cloudMaxCartStore";

export const fmtGbp = (amount: number) => `£${amount.toFixed(2).replace(/\.00$/, "")}`;

/* 7-minute "offer reserved" countdown, kept for the browser session. */
const TIMER_KEY = "cloudmax_cart_deadline";
const TIMER_MS = 7 * 60 * 1000;
const useReservedCountdown = (active: boolean) => {
  const [left, setLeft] = useState(TIMER_MS);
  useEffect(() => {
    if (!active) return;
    let deadline = Number(sessionStorage.getItem(TIMER_KEY) || 0);
    if (!deadline || deadline < Date.now()) {
      deadline = Date.now() + TIMER_MS;
      sessionStorage.setItem(TIMER_KEY, String(deadline));
    }
    const tick = () => setLeft(Math.max(0, deadline - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [active]);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const RewardBar = ({ pairs }: { pairs: number }) => {
  const { nextPairFree } = cloudMaxCartTotals(pairs);
  const timer = useReservedCountdown(pairs > 0);
  if (pairs < 1) return null;
  return (
    <div className="rounded-xl border border-border bg-secondary px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-checkout-soft text-[11px] text-checkout-soft-foreground">{nextPairFree ? "🎁" : "🎉"}</span>
        <p className="min-w-0 flex-1 text-[12px] font-bold leading-tight">
          {nextPairFree ? (
            <>Add 1 more pair — it&apos;s <span className="rounded-full bg-checkout-soft px-1.5 py-px text-[10px] font-extrabold text-checkout-soft-foreground">FREE</span></>
          ) : (
            "Free pair unlocked! Buy 1 Get 1 Free applied."
          )}
        </p>
        <span className="shrink-0 rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold tabular-nums text-background" data-no-translate>{timer}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-checkout-soft transition-all duration-500" style={{ width: nextPairFree ? "50%" : "100%" }} />
      </div>
      <p className="mt-1.5 text-[10px] text-muted-foreground">Offer reserved for you — complete checkout before the timer ends.</p>
    </div>
  );
};

/** Other Cloud colours only — the free (or next) pair, added straight from the cart. */
const CloudUpsells = ({ nextPairFree }: { nextPairFree: boolean }) => {
  const add = useCloudMaxCart((s) => s.add);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  return (
    <div>
      <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider">
        {nextPairFree ? "Choose your FREE pair" : "Add another pair"}
      </p>
      <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CLOUDMAX_COLOR_MEDIA.map((c) => {
          const size = sizes[c.id] ?? "UK 8";
          return (
            <div key={c.id} className="w-[132px] shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-card">
              <div className="relative aspect-square bg-secondary">
                <img src={c.images[0]} alt={`${c.model} ${c.name}`} loading="lazy" className="h-full w-full object-contain p-2" />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-checkout-soft px-1.5 py-0.5 text-[9px] font-extrabold text-checkout-soft-foreground">
                  {nextPairFree ? "FREE" : "1+1 FREE"}
                </span>
              </div>
              <div className="space-y-1.5 p-2">
                <p className="truncate text-[11px] font-bold leading-tight" data-no-translate>{c.model} · {c.name}</p>
                <p className="text-[11px] font-extrabold" data-no-translate>
                  {nextPairFree ? <><span className="mr-1 text-muted-foreground line-through">{fmtGbp(CLOUDMAX_BOGO_PRICE)}</span>£0</> : fmtGbp(CLOUDMAX_BOGO_PRICE)}
                </p>
                <select
                  aria-label={`Size for ${c.name}`}
                  value={size}
                  onChange={(e) => setSizes((p) => ({ ...p, [c.id]: e.target.value }))}
                  className="h-8 w-full rounded-lg border border-border bg-background px-2 text-[11px] font-semibold"
                >
                  {CLOUDMAX_UK_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => add(c.id, size)}
                  className="flex h-8 w-full items-center justify-center gap-1 rounded-lg bg-foreground text-[11px] font-bold text-background"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CloudMaxCartDrawer = () => {
  const { lines, isOpen, setOpen, setQuantity, remove, add } = useCloudMaxCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const totals = cloudMaxCartTotals(lines.reduce((n, l) => n + l.quantity, 0));

  useEffect(() => { if (!isOpen) { setError(""); setLoading(false); } }, [isOpen]);

  const changeSize = (color: string, from: string, to: string, quantity: number) => {
    if (from === to) return;
    remove(color, from);
    add(color, to, quantity);
  };

  const checkout = async () => {
    setLoading(true);
    setError("");
    try {
      navigateSameTab(await createCloudMaxCheckout(cloudMaxCartPairs(lines)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to open checkout. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-4 py-3 text-left">
          <SheetTitle className="flex items-center gap-2 text-base font-extrabold">
            <ShoppingBag className="h-5 w-5" /> Your Cart ({totals.pairs})
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
          <RewardBar pairs={totals.pairs} />

          {lines.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-bold">Your cart is empty</p>
              <p className="mt-1 text-xs text-muted-foreground">Buy 1 Get 1 Free — add your first pair.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {lines.map((l, idx) => {
                const c = cloudMaxColorMedia(l.color);
                const start = lines.slice(0, idx).reduce((n, x) => n + x.quantity, 0);
                let paidUnits = 0;
                for (let u = 0; u < l.quantity; u++) if ((start + u) % 2 === 0) paidUnits++;
                const linePrice = CLOUDMAX_BOGO_PRICE * paidUnits;
                return (
                  <li key={`${l.color}-${l.size}`} className="flex gap-3 rounded-xl border border-border p-2">
                    <img src={c.images[0]} alt={`${c.model} ${c.name}`} className="h-20 w-20 shrink-0 rounded-lg bg-secondary object-contain p-1" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-bold leading-tight" data-no-translate>{c.model} · {c.name}</p>
                        <button type="button" onClick={() => remove(l.color, l.size)} aria-label="Remove" className="text-muted-foreground"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <select
                        aria-label="Size"
                        value={l.size}
                        onChange={(e) => changeSize(l.color, l.size, e.target.value, l.quantity)}
                        className="h-8 rounded-lg border border-border bg-background px-2 text-[12px] font-semibold"
                      >
                        {CLOUDMAX_UK_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-border">
                          <button type="button" aria-label="Decrease" onClick={() => setQuantity(l.color, l.size, l.quantity - 1)} className="flex h-7 w-7 items-center justify-center"><Minus className="h-3 w-3" /></button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">{l.quantity}</span>
                          <button type="button" aria-label="Increase" onClick={() => setQuantity(l.color, l.size, l.quantity + 1)} className="flex h-7 w-7 items-center justify-center"><Plus className="h-3 w-3" /></button>
                        </div>
                        <span className="text-right text-[13px] font-extrabold" data-no-translate>
                          {linePrice < CLOUDMAX_BOGO_PRICE * l.quantity && <span className="mr-1 text-[11px] font-semibold text-muted-foreground line-through">{fmtGbp(CLOUDMAX_BOGO_PRICE * l.quantity)}</span>}
                          <span className={linePrice === 0 ? "text-checkout-soft" : undefined}>{fmtGbp(linePrice)}</span>
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <CloudUpsells nextPairFree={totals.pairs === 0 ? false : totals.nextPairFree} />
        </div>

        {lines.length > 0 && (
          <div className="space-y-2 border-t border-border px-4 pb-4 pt-3">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtotal</span><span data-no-translate>{fmtGbp(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-xs font-bold text-checkout-soft">
                <span className="flex items-center gap-1"><Gift className="h-3.5 w-3.5" /> Buy 1 Get 1 Free</span>
                <span data-no-translate>−{fmtGbp(totals.discount)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold">Total</span>
              <span className="text-xl font-extrabold" data-no-translate>{fmtGbp(totals.total)}</span>
            </div>
            <ProductPurchaseButton
              onClick={checkout}
              disabled={loading}
              className="flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-bold"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Zap className="h-4 w-4" /> Checkout · <span data-no-translate>{fmtGbp(totals.total)}</span></>}
            </ProductPurchaseButton>
            {error && <p role="status" className="text-center text-xs font-semibold text-destructive">{error}</p>}
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="h-3 w-3" /> Secure checkout in GBP · UK delivery
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
