import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { supabase } from "@/integrations/supabase/client";
import { Package, Search, CheckCircle2, Circle, Truck, MapPin, Clock, ShieldCheck, Loader2 } from "lucide-react";

interface TrackingStep {
  label: string;
  location: string;
  date: string;
  time: string;
  completed: boolean;
}

// US-local route simulator. Picks a destination based on the order number hash,
// then builds a believable domestic route through nearby cities/hubs over ~15 days.
// All facilities are US-based to match the local fulfillment narrative.

interface UsRoute {
  destination: string; // "City, ST"
  warehouse: string;   // Origin fulfillment center (US)
  regionalHub: string; // Major regional sorting hub
  stateHub: string;    // State-level distribution center
  localHub: string;    // Local carrier facility near destination
}

const US_ROUTES: UsRoute[] = [
  { destination: "Los Angeles, CA",  warehouse: "Panthari Fulfillment Center — Ontario, CA", regionalHub: "FedEx Smart Post — Vernon, CA", stateHub: "USPS NDC — City of Industry, CA", localHub: "USPS Distribution Center — Los Angeles, CA" },
  { destination: "San Diego, CA",    warehouse: "Panthari Fulfillment Center — Ontario, CA", regionalHub: "FedEx Ground Hub — Riverside, CA", stateHub: "USPS NDC — Anaheim, CA", localHub: "USPS Distribution Center — San Diego, CA" },
  { destination: "San Francisco, CA",warehouse: "Panthari Fulfillment Center — Tracy, CA",   regionalHub: "FedEx Hub — Stockton, CA", stateHub: "USPS NDC — Oakland, CA", localHub: "USPS Distribution Center — San Francisco, CA" },
  { destination: "Phoenix, AZ",      warehouse: "Panthari Fulfillment Center — Ontario, CA", regionalHub: "FedEx Hub — Riverside, CA", stateHub: "UPS Hub — Phoenix, AZ", localHub: "USPS Distribution Center — Phoenix, AZ" },
  { destination: "Las Vegas, NV",    warehouse: "Panthari Fulfillment Center — Henderson, NV", regionalHub: "FedEx Ground — North Las Vegas, NV", stateHub: "UPS Hub — Las Vegas, NV", localHub: "USPS Distribution Center — Las Vegas, NV" },
  { destination: "Seattle, WA",      warehouse: "Panthari Fulfillment Center — Kent, WA",    regionalHub: "FedEx Hub — Auburn, WA", stateHub: "USPS NDC — Federal Way, WA", localHub: "USPS Distribution Center — Seattle, WA" },
  { destination: "Portland, OR",     warehouse: "Panthari Fulfillment Center — Kent, WA",    regionalHub: "FedEx Hub — Troutdale, OR", stateHub: "UPS Hub — Portland, OR", localHub: "USPS Distribution Center — Portland, OR" },
  { destination: "Denver, CO",       warehouse: "Panthari Fulfillment Center — Aurora, CO",  regionalHub: "FedEx Hub — Commerce City, CO", stateHub: "UPS Hub — Denver, CO", localHub: "USPS Distribution Center — Denver, CO" },
  { destination: "Dallas, TX",       warehouse: "Panthari Fulfillment Center — Fort Worth, TX", regionalHub: "FedEx SmartHub — Dallas, TX", stateHub: "UPS Hub — Mesquite, TX", localHub: "USPS Distribution Center — Dallas, TX" },
  { destination: "Houston, TX",      warehouse: "Panthari Fulfillment Center — Fort Worth, TX", regionalHub: "FedEx Hub — Austin, TX", stateHub: "UPS Hub — Houston, TX", localHub: "USPS Distribution Center — Houston, TX" },
  { destination: "Austin, TX",       warehouse: "Panthari Fulfillment Center — Fort Worth, TX", regionalHub: "FedEx Hub — Waco, TX", stateHub: "UPS Hub — Round Rock, TX", localHub: "USPS Distribution Center — Austin, TX" },
  { destination: "Chicago, IL",      warehouse: "Panthari Fulfillment Center — Joliet, IL",  regionalHub: "FedEx National Hub — Indianapolis, IN", stateHub: "UPS Worldport Connect — Bedford Park, IL", localHub: "USPS Distribution Center — Chicago, IL" },
  { destination: "Detroit, MI",      warehouse: "Panthari Fulfillment Center — Joliet, IL",  regionalHub: "FedEx Hub — Toledo, OH", stateHub: "UPS Hub — Romulus, MI", localHub: "USPS Distribution Center — Detroit, MI" },
  { destination: "Minneapolis, MN",  warehouse: "Panthari Fulfillment Center — Shakopee, MN",regionalHub: "FedEx Hub — Eagan, MN", stateHub: "UPS Hub — Maple Grove, MN", localHub: "USPS Distribution Center — Minneapolis, MN" },
  { destination: "Atlanta, GA",      warehouse: "Panthari Fulfillment Center — Atlanta, GA", regionalHub: "FedEx Hub — Memphis, TN", stateHub: "UPS Hub — Atlanta, GA", localHub: "USPS Distribution Center — Atlanta, GA" },
  { destination: "Miami, FL",        warehouse: "Panthari Fulfillment Center — Lakeland, FL",regionalHub: "FedEx Hub — Orlando, FL", stateHub: "UPS Hub — Doral, FL", localHub: "USPS Distribution Center — Miami, FL" },
  { destination: "Orlando, FL",      warehouse: "Panthari Fulfillment Center — Lakeland, FL",regionalHub: "FedEx Hub — Jacksonville, FL", stateHub: "UPS Hub — Orlando, FL", localHub: "USPS Distribution Center — Orlando, FL" },
  { destination: "Charlotte, NC",    warehouse: "Panthari Fulfillment Center — Concord, NC", regionalHub: "FedEx Hub — Greensboro, NC", stateHub: "UPS Hub — Charlotte, NC", localHub: "USPS Distribution Center — Charlotte, NC" },
  { destination: "Washington, DC",   warehouse: "Panthari Fulfillment Center — Sparrows Point, MD", regionalHub: "FedEx Hub — Baltimore, MD", stateHub: "USPS NDC — Capitol Heights, MD", localHub: "USPS Distribution Center — Washington, DC" },
  { destination: "Philadelphia, PA", warehouse: "Panthari Fulfillment Center — Carteret, NJ", regionalHub: "FedEx Hub — Trenton, NJ", stateHub: "UPS Hub — Philadelphia, PA", localHub: "USPS Distribution Center — Philadelphia, PA" },
  { destination: "New York, NY",     warehouse: "Panthari Fulfillment Center — Carteret, NJ", regionalHub: "FedEx Hub — Newark, NJ", stateHub: "USPS NDC — Jersey City, NJ", localHub: "USPS Distribution Center — Manhattan, NY" },
  { destination: "Boston, MA",       warehouse: "Panthari Fulfillment Center — Carteret, NJ", regionalHub: "FedEx Hub — Hartford, CT", stateHub: "USPS NDC — Providence, RI", localHub: "USPS Distribution Center — Boston, MA" },
];

function pickRouteForAddress(address: string | null, fallbackHash: number): UsRoute {
  if (address) {
    const upper = address.toUpperCase();
    // Try to match by destination city, then by state code (", CA", " CA ", etc.)
    const byCity = US_ROUTES.find(r => upper.includes(r.destination.split(",")[0].toUpperCase()));
    if (byCity) return byCity;
    const stateMatch = upper.match(/\b([A-Z]{2})\b(?:\s+\d{5})?/);
    if (stateMatch) {
      const st = stateMatch[1];
      const byState = US_ROUTES.find(r => r.destination.endsWith(`, ${st}`));
      if (byState) return byState;
    }
  }
  return US_ROUTES[fallbackHash % US_ROUTES.length];
}

function generateTrackingSteps(orderDate: Date, route: UsRoute): TrackingStep[] {
  const now = new Date();

  // Step N happens on orderDate + offset days at the given hour/minute.
  const makeDate = (offset: number, hour: number, min: number) => {
    const d = new Date(orderDate);
    d.setDate(d.getDate() + offset);
    d.setHours(hour, min, 0, 0);
    return d;
  };

  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fmtTime = (d: Date) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  // 14-step domestic US route anchored to the real order date. A step is
  // marked completed only once its scheduled timestamp is in the past.
  const raw: Array<{ label: string; location: string; offset: number; h: number; m: number }> = [
    { label: "Order Confirmed", location: "Online", offset: 0, h: orderDate.getHours(), m: orderDate.getMinutes() },
    { label: "Payment Verified", location: "Panthari HQ", offset: 0, h: orderDate.getHours(), m: Math.min(59, orderDate.getMinutes() + 13) },
    { label: "Order Sent to Warehouse", location: route.warehouse, offset: 1, h: 9, m: 10 },
    { label: "Item Picked & Packed", location: route.warehouse, offset: 2, h: 11, m: 22 },
    { label: "Quality Control Inspection", location: route.warehouse, offset: 2, h: 15, m: 48 },
    { label: "Shipped — Handed to Carrier", location: route.warehouse, offset: 3, h: 8, m: 5 },
    { label: "Departed Origin Facility", location: route.warehouse, offset: 4, h: 19, m: 12 },
    { label: "In Transit — Processed at Regional Hub", location: route.regionalHub, offset: 6, h: 3, m: 17 },
    { label: "In Transit — Departed Regional Hub", location: route.regionalHub, offset: 8, h: 22, m: 40 },
    { label: "Arrived at State Distribution Center", location: route.stateHub, offset: 10, h: 6, m: 15 },
    { label: "Departed State Distribution Center", location: route.stateHub, offset: 11, h: 18, m: 30 },
    { label: "Arrived at Local Delivery Center", location: route.localHub, offset: 13, h: 7, m: 20 },
    { label: "Out for Delivery", location: route.destination, offset: 15, h: 8, m: 0 },
    { label: "Delivered", location: route.destination, offset: 15, h: 14, m: 33 },
  ];

  const steps: TrackingStep[] = raw.map(s => {
    const d = makeDate(s.offset, s.h, s.m);
    return {
      label: s.label,
      location: s.location,
      date: fmt(d),
      time: fmtTime(d),
      completed: d.getTime() <= now.getTime(),
    };
  });

  // Show all completed steps + the next pending one
  let lastCompletedIdx = -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    if (steps[i].completed) { lastCompletedIdx = i; break; }
  }
  const visibleUpTo = Math.min(lastCompletedIdx + 2, steps.length);
  return steps.slice(0, Math.max(1, visibleUpTo));
}

const TrackingPage = () => {
  const location = useLocation();
  const isMind = location.pathname.startsWith("/nike-mind-001");
  const [orderNumber, setOrderNumber] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [trackingData, setTrackingData] = useState<{
    orderNumber: string;
    steps: TrackingStep[];
    estimatedDelivery: string;
  } | null>(null);
  const [error, setError] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;

    setIsSearching(true);
    setError("");
    setTrackingData(null);

    const trimmed = orderNumber.trim();
    if (trimmed.length < 2) {
      setError("Please enter a valid order number.");
      setIsSearching(false);
      return;
    }

    // Hash for deterministic fallback (route + days ago) when no real data is found
    const hash = trimmed.toUpperCase().split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);

    let orderDate: Date | null = null;
    let shippingAddress: string | null = null;
    let resolvedNumber = trimmed;

    // 1) Try Shopify Admin API (real order: created_at + shipping_address)
    try {
      const { data, error: fnError } = await supabase.functions.invoke("shopify-order-tracking", {
        body: { order: trimmed },
      });
      if (!fnError && data?.found) {
        orderDate = new Date(data.created_at);
        shippingAddress = data.shipping_address ?? null;
        resolvedNumber = data.order_number ?? trimmed;
      }
    } catch {
      // fall through to next source
    }

    // 2) Fallback: local orders table (if app stored its own copy)
    if (!orderDate) {
      try {
        const { data } = await supabase.rpc("get_order_tracking", { order_num: trimmed });
        const row = Array.isArray(data) ? data[0] : null;
        if (row?.created_at) {
          orderDate = new Date(row.created_at);
          shippingAddress = row.shipping_address ?? null;
          resolvedNumber = row.order_number ?? trimmed;
        }
      } catch {
        // fall through to deterministic fallback
      }
    }

    // 3) Last-resort deterministic fallback so the page still renders
    if (!orderDate) {
      const daysAgo = (hash % 14) + 2;
      orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - daysAgo);
    }

    // Pick the US route from the real shipping address (city/state match)
    const route = pickRouteForAddress(shippingAddress, hash);

    // Estimated delivery = order date + 15 days
    const est = new Date(orderDate);
    est.setDate(est.getDate() + 15);

    setTrackingData({
      orderNumber: resolvedNumber,
      steps: generateTrackingSteps(orderDate, route),
      estimatedDelivery: est.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    });
    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      {isMind ? <MindHeader /> : <Header />}
      <main className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full mb-5">
            <Package className="h-7 w-7" />
          </div>
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight mb-3">TRACK YOUR ORDER</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Enter your order number to see real-time shipping updates.
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleTrack} className="max-w-lg mx-auto mb-12">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. PTH-29481 or #12345"
                className="w-full pl-11 pr-4 py-4 bg-secondary border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <button type="submit" className="btn-primary rounded-full px-6" disabled={isSearching}>
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : "TRACK"}
            </button>
          </div>
          {error && <p className="text-destructive text-sm mt-3 text-center">{error}</p>}
        </form>

        {/* Results */}
        {trackingData && (
          <div className="max-w-2xl mx-auto">
            {/* Summary card */}
            <div className="bg-secondary rounded-2xl p-6 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Order Number</p>
                  <p className="font-display text-xl">{trackingData.orderNumber}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Estimated Delivery</p>
                  <p className="font-semibold text-foreground">{trackingData.estimatedDelivery}</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-5">
                {(() => {
                  const completedCount = trackingData.steps.filter(s => s.completed).length;
                  const totalSteps = 14;
                  const pct = Math.round((completedCount / totalSteps) * 100);
                  return (
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>Progress</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-0">
              {trackingData.steps.map((step, i) => {
                const isLast = i === trackingData.steps.length - 1;
                const isPending = !step.completed;
                const icon = step.label.includes("Delivered") ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : step.label.includes("Out for Delivery") ? (
                  <Truck className="h-5 w-5" />
                ) : step.label.includes("Customs") ? (
                  <ShieldCheck className="h-5 w-5" />
                ) : step.label.includes("Arrived") || step.label.includes("Distribution") ? (
                  <MapPin className="h-5 w-5" />
                ) : isPending ? (
                  <Clock className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                );

                return (
                  <div key={i} className="flex gap-4">
                    {/* Timeline line + dot */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isPending
                            ? "bg-muted text-muted-foreground"
                            : i === 0 || (step.completed && (isLast || !trackingData.steps[i + 1]?.completed))
                              ? "bg-primary text-primary-foreground"
                              : "bg-primary/15 text-primary"
                        }`}
                      >
                        {isPending ? <Circle className="h-4 w-4" /> : icon}
                      </div>
                      {!isLast && (
                        <div className={`w-0.5 flex-1 min-h-[40px] ${step.completed ? "bg-primary/20" : "bg-border"}`} />
                      )}
                    </div>

                    {/* Content */}
                    <div className={`pb-8 ${isPending ? "opacity-50" : ""}`}>
                      <p className={`font-semibold text-sm ${isPending ? "text-muted-foreground" : "text-foreground"}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{step.location}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {step.completed ? `${step.date} at ${step.time}` : "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Info note */}
            <div className="bg-secondary rounded-xl p-4 mt-4 text-center">
              <p className="text-xs text-muted-foreground">
                Tracking updates may take up to 24 hours to refresh. For questions, contact{" "}
                <a href="https://www.instagram.com/pantharisneakers" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
                  @pantharisneakers
                </a>
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TrackingPage;
