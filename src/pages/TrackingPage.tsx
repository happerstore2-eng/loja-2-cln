import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Package, Search, CheckCircle2, Circle, Truck, MapPin, Clock, ShieldCheck, Loader2 } from "lucide-react";

interface TrackingStep {
  label: string;
  location: string;
  date: string;
  time: string;
  completed: boolean;
}

function generateTrackingSteps(daysAgo: number): TrackingStep[] {
  const now = new Date();

  const makeDate = (offset: number, hour: number, min: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo + offset);
    d.setHours(hour, min, 0, 0);
    return d;
  };

  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fmtTime = (d: Date) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const totalDays = daysAgo;

  // Steps timeline based on how many days ago the order was placed
  const steps: TrackingStep[] = [
    {
      label: "Order Confirmed",
      location: "Online",
      date: fmt(makeDate(0, 14, 32)),
      time: fmtTime(makeDate(0, 14, 32)),
      completed: totalDays >= 0,
    },
    {
      label: "Payment Verified",
      location: "Panthari HQ",
      date: fmt(makeDate(0, 14, 45)),
      time: fmtTime(makeDate(0, 14, 45)),
      completed: totalDays >= 0,
    },
    {
      label: "Order Sent to Warehouse",
      location: "Panthari Fulfillment Center",
      date: fmt(makeDate(1, 9, 10)),
      time: fmtTime(makeDate(1, 9, 10)),
      completed: totalDays >= 1,
    },
    {
      label: "Item Picked & Packed",
      location: "Panthari Fulfillment Center",
      date: fmt(makeDate(2, 11, 22)),
      time: fmtTime(makeDate(2, 11, 22)),
      completed: totalDays >= 2,
    },
    {
      label: "Quality Control Inspection",
      location: "Panthari QC Department",
      date: fmt(makeDate(2, 15, 48)),
      time: fmtTime(makeDate(2, 15, 48)),
      completed: totalDays >= 2,
    },
    {
      label: "Shipped — Handed to Carrier",
      location: "International Logistics Hub",
      date: fmt(makeDate(3, 8, 5)),
      time: fmtTime(makeDate(3, 8, 5)),
      completed: totalDays >= 3,
    },
    {
      label: "In Transit — Processing at Sorting Facility",
      location: "International Sorting Center",
      date: fmt(makeDate(5, 3, 17)),
      time: fmtTime(makeDate(5, 3, 17)),
      completed: totalDays >= 5,
    },
    {
      label: "In Transit — Departed Facility",
      location: "Global Logistics Network",
      date: fmt(makeDate(7, 22, 40)),
      time: fmtTime(makeDate(7, 22, 40)),
      completed: totalDays >= 7,
    },
    {
      label: "In Transit — Arrived at Regional Hub",
      location: "Regional Distribution Hub",
      date: fmt(makeDate(10, 6, 15)),
      time: fmtTime(makeDate(10, 6, 15)),
      completed: totalDays >= 10,
    },
    {
      label: "Customs Clearance in Progress",
      location: "Customs & Border Control",
      date: fmt(makeDate(12, 10, 30)),
      time: fmtTime(makeDate(12, 10, 30)),
      completed: totalDays >= 12,
    },
    {
      label: "Customs Cleared",
      location: "Destination Country",
      date: fmt(makeDate(13, 14, 55)),
      time: fmtTime(makeDate(13, 14, 55)),
      completed: totalDays >= 13,
    },
    {
      label: "Arrived at Local Distribution Center",
      location: "Local Carrier Facility",
      date: fmt(makeDate(14, 7, 20)),
      time: fmtTime(makeDate(14, 7, 20)),
      completed: totalDays >= 14,
    },
    {
      label: "Out for Delivery",
      location: "Your City",
      date: fmt(makeDate(15, 8, 0)),
      time: fmtTime(makeDate(15, 8, 0)),
      completed: totalDays >= 15,
    },
    {
      label: "Delivered",
      location: "Delivery Address",
      date: fmt(makeDate(15, 14, 33)),
      time: fmtTime(makeDate(15, 14, 33)),
      completed: totalDays >= 15,
    },
  ];

  // Only show steps that are completed + the next pending one
  let lastCompletedIdx = -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    if (steps[i].completed) { lastCompletedIdx = i; break; }
  }
  const visibleUpTo = Math.min(lastCompletedIdx + 2, steps.length);
  return steps.slice(0, visibleUpTo);
}

const TrackingPage = () => {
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

    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));

    const trimmed = orderNumber.trim().toUpperCase();
    if (trimmed.length < 4) {
      setError("Please enter a valid order number.");
      setIsSearching(false);
      return;
    }

    // Generate a deterministic "days ago" based on the order number
    const hash = trimmed.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const daysAgo = (hash % 14) + 2; // 2–15 days ago

    const now = new Date();
    const est = new Date(now);
    est.setDate(est.getDate() + Math.max(0, 15 - daysAgo) + 1);

    setTrackingData({
      orderNumber: trimmed,
      steps: generateTrackingSteps(daysAgo),
      estimatedDelivery: est.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    });
    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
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
