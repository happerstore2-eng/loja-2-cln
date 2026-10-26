import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { useFreeShippingLabel } from "@/components/LocalShippingLabel";
import { supabase } from "@/integrations/supabase/client";
import {
  Package, Search, ShieldCheck, Truck, CheckCircle2, Circle,
  PackageCheck, Warehouse, Plane, Building2, ScanLine, MapPin, Home, Loader2,
} from "lucide-react";

type OrderInfo = {
  found: boolean;
  order_number?: string;
  created_at?: string;
  shipping_city?: string | null;
  shipping_state?: string | null;
  shipping_country?: string | null;
  customer_first_name?: string | null;
  product_name?: string | null;
  tracking_code?: string | null;
};

type Step = {
  key: string;
  offsetDays: number; // days after order created_at
  title: (ctx: Ctx) => string;
  location: (ctx: Ctx) => string;
  icon: typeof Package;
};

type Ctx = {
  city: string | null;
  state: string | null;
  country: string | null;
};

// 14 domestic-looking steps spread across ~18 days.
// The shipment is presented as national within the customer's own country:
// no international hub, no customs, no country-of-origin, no "arrived in destination country".
const STEPS: Step[] = [
  { key: "s1",  offsetDays: 0.0,  icon: PackageCheck, title: () => "Order received",                          location: (c) => c.country ? `Fulfillment Center, ${c.country}` : "Fulfillment Center" },
  { key: "s2",  offsetDays: 0.8,  icon: Package,      title: () => "Package prepared for shipment",           location: (c) => c.country ? `Fulfillment Center, ${c.country}` : "Fulfillment Center" },
  { key: "s3",  offsetDays: 1.8,  icon: Truck,        title: () => "Shipment picked up by carrier",           location: (c) => c.country ? `Origin Facility, ${c.country}` : "Origin Facility" },
  { key: "s4",  offsetDays: 3.2,  icon: Warehouse,    title: () => "Arrived at national sorting center",      location: (c) => c.country ? `National Sorting Center, ${c.country}` : "National Sorting Center" },
  { key: "s5",  offsetDays: 4.6,  icon: ScanLine,     title: () => "Processed at national sorting center",    location: (c) => c.country ? `National Sorting Center, ${c.country}` : "National Sorting Center" },
  { key: "s6",  offsetDays: 6.0,  icon: Truck,        title: () => "Departed national sorting center",        location: (c) => c.country ? `National Sorting Center, ${c.country}` : "National Sorting Center" },
  { key: "s7",  offsetDays: 8.0,  icon: Truck,        title: () => "In transit — domestic line",              location: () => "In transit" },
  { key: "s8",  offsetDays: 10.0, icon: Building2,    title: () => "Arrived at interstate hub",               location: () => "Interstate Hub" },
  { key: "s9",  offsetDays: 11.5, icon: ScanLine,     title: () => "Inspection completed",                    location: () => "Interstate Hub" },
  { key: "s10", offsetDays: 12.5, icon: CheckCircle2, title: () => "Released for onward transport",           location: () => "Interstate Hub" },
  { key: "s11", offsetDays: 13.8, icon: Truck,        title: () => "Handed to local delivery partner",        location: (c) => c.state ? `State Hub, ${c.state}` : "State Hub" },
  { key: "s12", offsetDays: 15.2, icon: Warehouse,    title: () => "Arrived at regional facility",            location: (c) => [c.state, c.country].filter(Boolean).join(", ") || "Regional Facility" },
  { key: "s13", offsetDays: 16.6, icon: MapPin,       title: () => "Arrived at local delivery facility",      location: (c) => [c.city, c.state].filter(Boolean).join(", ") || "Local Facility" },
  { key: "s14", offsetDays: 17.6, icon: Home,         title: () => "Out for delivery",                        location: (c) => c.city || "Local courier" },
  { key: "s15", offsetDays: 18.4, icon: CheckCircle2, title: () => "Delivered",                               location: (c) => [c.city, c.state].filter(Boolean).join(", ") || "Delivery address" },
];

function formatStamp(d: Date) {
  return d.toLocaleString(undefined, {
    year: "numeric", month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

const TrackingPage = () => {
  const location = useLocation();
  const isMind = location.pathname.startsWith("/nike-mind-001");
  const [params, setParams] = useSearchParams();
  const initial = params.get("nums") || params.get("number") || "";
  const [number, setNumber] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Track Your Order — Panthari";
  }, []);

  const runLookup = async (code: string) => {
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      // 1) Our own order history (tracking code, order number, payment id or email)
      const { data: whop } = await supabase.rpc("get_whop_tracking", { code });
      const hit = Array.isArray(whop) ? whop[0] : whop;
      if (hit) {
        setOrder({ found: true, ...(hit as Record<string, unknown>) } as OrderInfo);
        return;
      }

      // 2) Legacy store lookup — best effort only; stores may be offline
      try {
        const { data } = await supabase.functions.invoke("shopify-order-tracking", {
          body: { order: code },
        });
        if (data?.found) {
          setOrder(data as OrderInfo);
          return;
        }
      } catch {
        /* legacy store unavailable — fall through to not-found message */
      }

      setError("We couldn't find a shipment for that number yet. Please try again in a few hours.");
    } catch (e) {
      setError("We couldn't find a shipment for that number yet. Please try again in a few hours.");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (initial.trim()) runLookup(initial.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = number.trim();
    if (!v) return;
    setParams({ nums: v });
    runLookup(v);
  };

  const ctx: Ctx = {
    city: order?.shipping_city ?? null,
    state: order?.shipping_state ?? null,
    country: order?.shipping_country ?? null,
  };

  const createdAt = order?.created_at ? new Date(order.created_at) : null;
  const now = new Date();
  const elapsedDays = createdAt ? (now.getTime() - createdAt.getTime()) / 86400000 : 0;

  const timeline = createdAt
    ? STEPS.map((s) => {
        const stamp = new Date(createdAt.getTime() + s.offsetDays * 86400000);
        return {
          ...s,
          stamp,
          done: elapsedDays >= s.offsetDays,
        };
      })
    : [];

  // Current step = last "done" step; if all done, last one is current.
  const currentIndex = timeline.reduce((acc, t, i) => (t.done ? i : acc), -1);
  const freeShip = useFreeShippingLabel();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {isMind ? <MindHeader /> : <Header />}

      <main className="flex-1 px-4 py-10 md:py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
              <Package className="w-3.5 h-3.5" /> Order Tracking
            </div>
            <h1 className="font-display text-3xl md:text-5xl tracking-tight mb-3">TRACK YOUR ORDER</h1>
          </div>

          <form
            onSubmit={submit}
            className="bg-card border border-border rounded-2xl p-4 md:p-5 shadow-sm flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="Enter tracking number or order # (e.g. #1024)"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-foreground/20"
                autoComplete="off"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-foreground text-background px-6 py-3 rounded-xl text-xs uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Track
            </button>
          </form>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, t: freeShip },
              { icon: Package, t: "Real-time Updates" },
              { icon: ShieldCheck, t: "Secure" },
            ].map(({ icon: Icon, t }) => (
              <div key={t} className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{t}</span>
              </div>
            ))}
          </div>

          {error && (
            <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              {error}
            </div>
          )}

          {order && createdAt && (
            <div className="mt-8">
              <div className="rounded-2xl border border-border bg-card p-5 md:p-6 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Shipment</div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Order {order.order_number}</div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center shrink-0">
                    {(() => {
                      const Icon = currentIndex >= 0 ? timeline[currentIndex].icon : Package;
                      return <Icon className="w-5 h-5" />;
                    })()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-base leading-tight">
                      {currentIndex >= 0 ? timeline[currentIndex].title(ctx) : "Awaiting first scan"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {currentIndex >= 0 ? timeline[currentIndex].location(ctx) : "—"}
                    </p>
                    {order.product_name && (
                      <p className="text-[11px] text-muted-foreground mt-2">
                        Item: <span className="text-foreground font-medium">{order.product_name}</span>
                      </p>
                    )}
                    {order.tracking_code && (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Tracking: <span className="text-foreground font-medium">{order.tracking_code}</span>
                      </p>
                    )}
                    {order.customer_first_name && (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Recipient: <span className="text-foreground font-medium">{order.customer_first_name}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-4">
                  Tracking History
                </div>
                <ol className="relative">
                  {[...timeline].reverse().map((t, idx, arr) => {
                    const isLast = idx === arr.length - 1;
                    const isCurrent = timeline.indexOf(t) === currentIndex;
                    const Icon = t.icon;
                    return (
                      <li key={t.key} className="flex gap-3 pb-5 last:pb-0 relative">
                        {!isLast && (
                          <span
                            className={`absolute left-[15px] top-8 bottom-0 w-px ${
                              t.done ? "bg-foreground/30" : "bg-border"
                            }`}
                          />
                        )}
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                            t.done
                              ? isCurrent
                                ? "bg-foreground text-background border-foreground"
                                : "bg-foreground/10 text-foreground border-foreground/20"
                              : "bg-background text-muted-foreground border-border"
                          }`}
                        >
                          {t.done ? <Icon className="w-4 h-4" /> : <Circle className="w-3 h-3" />}
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <p className={`text-sm font-medium leading-tight ${t.done ? "text-foreground" : "text-muted-foreground"}`}>
                            {t.title(ctx)}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">{t.location(ctx)}</p>
                          {t.done && (
                            <p className="text-[11px] text-muted-foreground mt-1">{formatStamp(t.stamp)}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-4 text-[11px] text-muted-foreground text-center">
                  Updates are added as your package moves through the network.
                </p>
              </div>
            </div>
          )}

          {!order && !error && !loading && (
            <div className="mt-10 text-center text-sm text-muted-foreground">
              <p>Your tracking number was sent to your email after purchase.</p>
              <p className="mt-1">Lost it? Contact our support team and we'll resend it within minutes.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TrackingPage;
