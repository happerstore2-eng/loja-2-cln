import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Package, Search, ExternalLink, ShieldCheck, Truck, Globe2 } from "lucide-react";

const TRACK_URL = (num: string) => `https://t.17track.net/en#nums=${encodeURIComponent(num)}`;

const TrackingPage = () => {
  const location = useLocation();
  const isMind = location.pathname.startsWith("/nike-mind-001");
  const [params, setParams] = useSearchParams();
  const initial = params.get("nums") || params.get("number") || "";
  const [number, setNumber] = useState(initial);
  const [active, setActive] = useState(initial.trim());
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    document.title = "Track Your Order — Panthari";
  }, []);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = number.trim();
    if (!v) return;
    setActive(v);
    setParams({ nums: v });
    // Reload iframe with new tracking number
    if (iframeRef.current) {
      iframeRef.current.src = TRACK_URL(v);
    }
  };

  const openExternal = () => {
    const v = active || number.trim();
    if (!v) return;
    window.open(TRACK_URL(v), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AnnouncementBar />
      {isMind ? <MindHeader /> : <Header />}

      <main className="flex-1 px-4 py-10 md:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
              <Package className="w-3.5 h-3.5" /> Order Tracking
            </div>
            <h1 className="font-display text-3xl md:text-5xl tracking-tight mb-3">TRACK YOUR ORDER</h1>
            <p className="text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
              Enter your tracking number to see live updates powered by 17TRACK — the global standard for parcel tracking across 2,000+ carriers worldwide.
            </p>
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
                placeholder="Enter tracking number (e.g. LP00123456789CN)"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-foreground/20"
                autoComplete="off"
              />
            </div>
            <button
              type="submit"
              className="bg-foreground text-background px-6 py-3 rounded-xl text-xs uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition"
            >
              Track
            </button>
          </form>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Globe2, t: "2,000+ Carriers" },
              { icon: Truck, t: "Real-time Updates" },
              { icon: ShieldCheck, t: "Trusted Worldwide" },
            ].map(({ icon: Icon, t }) => (
              <div key={t} className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{t}</span>
              </div>
            ))}
          </div>

          {active ? (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Tracking: <span className="text-foreground font-semibold normal-case tracking-normal">{active}</span>
                </p>
                <button
                  onClick={openExternal}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                >
                  Open on 17TRACK <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden border border-border bg-card">
                <iframe
                  ref={iframeRef}
                  key={active}
                  title="17TRACK"
                  src={TRACK_URL(active)}
                  className="w-full"
                  style={{ height: "720px", border: 0 }}
                  loading="lazy"
                />
              </div>

              <p className="mt-3 text-[11px] text-muted-foreground text-center">
                If the tracker doesn't load above, tap <button onClick={openExternal} className="underline">Open on 17TRACK</button> to view your shipment in a new tab.
              </p>
            </div>
          ) : (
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
