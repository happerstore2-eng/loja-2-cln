import { useState, useEffect, useRef } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Sparkles, Check } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import {
  trackViewContent,
  trackAddToCart,
  trackInitiateCheckout,
  trackAddPaymentInfo,
  trackPurchase,
} from "@/lib/fbPixel";

import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import img1 from "@/assets/dyson/dyson-244.png.asset.json";
import img2 from "@/assets/dyson/dyson-245.png.asset.json";
import img3 from "@/assets/dyson/dyson-246.png.asset.json";
import img4 from "@/assets/dyson/dyson-247.png.asset.json";
import imgKit from "@/assets/dyson/dyson-kit.png.asset.json";
import rev249 from "@/assets/dyson/dyson-rev-249.png.asset.json";
import rev250 from "@/assets/dyson/dyson-rev-250.png.asset.json";
import rev251 from "@/assets/dyson/dyson-rev-251.png.asset.json";

const GALLERY = [imgKit.url, img1.url, img2.url];

const PRICE = 1;
const COMPARE = 499;

const WHOP_PLAN_ID = "plan_an0fVPTi0y1nw";

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Ireland",
  "New Zealand",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Netherlands",
  "Portugal",
];

const US_STATES: { code: string; name: string; cities: string[] }[] = [
  { code: "AL", name: "Alabama", cities: ["Birmingham", "Montgomery", "Mobile", "Huntsville"] },
  { code: "AK", name: "Alaska", cities: ["Anchorage", "Fairbanks", "Juneau"] },
  { code: "AZ", name: "Arizona", cities: ["Phoenix", "Tucson", "Mesa", "Scottsdale"] },
  { code: "AR", name: "Arkansas", cities: ["Little Rock", "Fayetteville", "Fort Smith"] },
  { code: "CA", name: "California", cities: ["Los Angeles", "San Diego", "San Jose", "San Francisco", "Sacramento", "Fresno"] },
  { code: "CO", name: "Colorado", cities: ["Denver", "Colorado Springs", "Aurora", "Boulder"] },
  { code: "CT", name: "Connecticut", cities: ["Bridgeport", "New Haven", "Hartford", "Stamford"] },
  { code: "DE", name: "Delaware", cities: ["Wilmington", "Dover", "Newark"] },
  { code: "DC", name: "District of Columbia", cities: ["Washington"] },
  { code: "FL", name: "Florida", cities: ["Miami", "Orlando", "Tampa", "Jacksonville", "Fort Lauderdale"] },
  { code: "GA", name: "Georgia", cities: ["Atlanta", "Savannah", "Augusta", "Columbus"] },
  { code: "HI", name: "Hawaii", cities: ["Honolulu", "Hilo", "Kailua"] },
  { code: "ID", name: "Idaho", cities: ["Boise", "Meridian", "Idaho Falls"] },
  { code: "IL", name: "Illinois", cities: ["Chicago", "Aurora", "Naperville", "Springfield"] },
  { code: "IN", name: "Indiana", cities: ["Indianapolis", "Fort Wayne", "Evansville"] },
  { code: "IA", name: "Iowa", cities: ["Des Moines", "Cedar Rapids", "Davenport"] },
  { code: "KS", name: "Kansas", cities: ["Wichita", "Overland Park", "Topeka"] },
  { code: "KY", name: "Kentucky", cities: ["Louisville", "Lexington", "Bowling Green"] },
  { code: "LA", name: "Louisiana", cities: ["New Orleans", "Baton Rouge", "Shreveport"] },
  { code: "ME", name: "Maine", cities: ["Portland", "Lewiston", "Bangor"] },
  { code: "MD", name: "Maryland", cities: ["Baltimore", "Columbia", "Silver Spring", "Annapolis"] },
  { code: "MA", name: "Massachusetts", cities: ["Boston", "Worcester", "Springfield", "Cambridge"] },
  { code: "MI", name: "Michigan", cities: ["Detroit", "Grand Rapids", "Ann Arbor", "Lansing"] },
  { code: "MN", name: "Minnesota", cities: ["Minneapolis", "Saint Paul", "Rochester"] },
  { code: "MS", name: "Mississippi", cities: ["Jackson", "Gulfport", "Southaven"] },
  { code: "MO", name: "Missouri", cities: ["Kansas City", "St. Louis", "Springfield"] },
  { code: "MT", name: "Montana", cities: ["Billings", "Missoula", "Bozeman"] },
  { code: "NE", name: "Nebraska", cities: ["Omaha", "Lincoln", "Bellevue"] },
  { code: "NV", name: "Nevada", cities: ["Las Vegas", "Henderson", "Reno"] },
  { code: "NH", name: "New Hampshire", cities: ["Manchester", "Nashua", "Concord"] },
  { code: "NJ", name: "New Jersey", cities: ["Newark", "Jersey City", "Paterson", "Trenton"] },
  { code: "NM", name: "New Mexico", cities: ["Albuquerque", "Las Cruces", "Santa Fe", "Rio Rancho"] },
  { code: "NY", name: "New York", cities: ["New York City", "Brooklyn", "Buffalo", "Rochester", "Albany"] },
  { code: "NC", name: "North Carolina", cities: ["Charlotte", "Raleigh", "Greensboro", "Durham"] },
  { code: "ND", name: "North Dakota", cities: ["Fargo", "Bismarck", "Grand Forks"] },
  { code: "OH", name: "Ohio", cities: ["Columbus", "Cleveland", "Cincinnati", "Toledo"] },
  { code: "OK", name: "Oklahoma", cities: ["Oklahoma City", "Tulsa", "Norman"] },
  { code: "OR", name: "Oregon", cities: ["Portland", "Salem", "Eugene"] },
  { code: "PA", name: "Pennsylvania", cities: ["Philadelphia", "Pittsburgh", "Allentown"] },
  { code: "PR", name: "Puerto Rico", cities: ["San Juan", "Bayamón", "Ponce"] },
  { code: "RI", name: "Rhode Island", cities: ["Providence", "Warwick", "Cranston"] },
  { code: "SC", name: "South Carolina", cities: ["Charleston", "Columbia", "Greenville"] },
  { code: "SD", name: "South Dakota", cities: ["Sioux Falls", "Rapid City"] },
  { code: "TN", name: "Tennessee", cities: ["Nashville", "Memphis", "Knoxville", "Chattanooga"] },
  { code: "TX", name: "Texas", cities: ["Houston", "Dallas", "Austin", "San Antonio", "Fort Worth"] },
  { code: "UT", name: "Utah", cities: ["Salt Lake City", "Provo", "Ogden"] },
  { code: "VT", name: "Vermont", cities: ["Burlington", "Montpelier", "Rutland"] },
  { code: "VA", name: "Virginia", cities: ["Virginia Beach", "Richmond", "Norfolk", "Arlington"] },
  { code: "WA", name: "Washington", cities: ["Seattle", "Spokane", "Tacoma", "Bellevue"] },
  { code: "WV", name: "West Virginia", cities: ["Charleston", "Huntington", "Morgantown"] },
  { code: "WI", name: "Wisconsin", cities: ["Milwaukee", "Madison", "Green Bay"] },
  { code: "WY", name: "Wyoming", cities: ["Cheyenne", "Casper", "Laramie"] },
];

const CA_PROVINCES: { code: string; name: string; cities: string[] }[] = [
  { code: "AB", name: "Alberta", cities: ["Calgary", "Edmonton", "Red Deer"] },
  { code: "BC", name: "British Columbia", cities: ["Vancouver", "Victoria", "Surrey", "Kelowna"] },
  { code: "MB", name: "Manitoba", cities: ["Winnipeg", "Brandon"] },
  { code: "NB", name: "New Brunswick", cities: ["Moncton", "Saint John", "Fredericton"] },
  { code: "NL", name: "Newfoundland and Labrador", cities: ["St. John's", "Corner Brook"] },
  { code: "NS", name: "Nova Scotia", cities: ["Halifax", "Sydney", "Dartmouth"] },
  { code: "NT", name: "Northwest Territories", cities: ["Yellowknife"] },
  { code: "NU", name: "Nunavut", cities: ["Iqaluit"] },
  { code: "ON", name: "Ontario", cities: ["Toronto", "Ottawa", "Mississauga", "Hamilton", "London"] },
  { code: "PE", name: "Prince Edward Island", cities: ["Charlottetown", "Summerside"] },
  { code: "QC", name: "Quebec", cities: ["Montreal", "Quebec City", "Laval", "Gatineau"] },
  { code: "SK", name: "Saskatchewan", cities: ["Saskatoon", "Regina"] },
  { code: "YT", name: "Yukon", cities: ["Whitehorse"] },
];



const BUNDLES = [
  { qty: 1, label: "1 Unit", note: "Launch price", total: PRICE, badge: "" },
  { qty: 2, label: "2 Units", note: "30% OFF each", total: Math.round(PRICE * 2 * 0.7), badge: "MOST POPULAR" },
];

const BENEFITS = [
  {
    title: "Visibly whiter teeth",
    text: "The AI-guided brush head lifts coffee, tea and wine stains from enamel, fading yellowing week after week.",
  },
  {
    title: "AI plaque detection",
    text: "A built-in camera and sensor read every surface in real time and adjust power where plaque is hiding.",
  },
  {
    title: "Healthier gums",
    text: "Micro-jet water bursts flush between teeth and along the gumline, reducing bleeding and inflammation.",
  },
  {
    title: "Fresher breath all day",
    text: "Deep interdental cleaning removes the bacteria that ordinary brushes leave behind.",
  },
];

const REVIEWS = [
  {
    name: "Rachel P.",
    time: "2 days ago",
    photo: rev249.url,
    text: "My teeth look genuinely whiter after three weeks. The yellow film on my front teeth is gone and I stopped being shy about smiling in photos.",
  },
  {
    name: "Sophie L.",
    time: "5 days ago",
    photo: rev251.url,
    text: "The live view on the app is unreal. It showed me exactly where I was missing plaque every single day. My dentist noticed the difference at my last check-up.",
  },
  {
    name: "Megan T.",
    time: "1 week ago",
    photo: rev250.url,
    text: "My gums used to bleed every morning. Two weeks in, that stopped completely. Worth every penny at this launch price.",
  },
  {
    name: "Chris A.",
    time: "2 weeks ago",
    text: "I've used premium electric brushes before, nothing comes close. It feels like a professional cleaning at home, and breath stays fresh all day.",
  },
];

const FAQ = [
  {
    q: "How fast will I see whiter teeth?",
    a: "Most people notice less surface yellowing within 10 to 14 days of twice-daily use, with the clearest results at around four weeks.",
  },
  {
    q: "Is it safe for sensitive teeth and gums?",
    a: "Yes. Soft mode lowers intensity automatically and the AI stops you from over-brushing any area.",
  },
  {
    q: "What's in the box?",
    a: "The brush handle, brush head, charging dock and travel case, plus access to the companion app.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders ship within 24 hours with free tracked express delivery.",
  },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

export default function DysonToothbrushPage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
  });


  useEffect(() => {
    document.body.style.overflow = formOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [formOpen]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById("buy-section");
      if (el) setShowStickyCta(el.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bundle = BUNDLES.find((b) => b.qty === qty) ?? BUNDLES[0];
  const total = bundle.total;

  const states =
    form.country === "United States" ? US_STATES : form.country === "Canada" ? CA_PROVINCES : [];
  const cities = states.find((s) => s.code === form.state)?.cities ?? [];

  const orderRef = useRef(`DY-${Math.floor(1000 + Math.random() * 9000)}`).current;
  const deliveryRange = (() => {
    const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const a = new Date();
    a.setDate(a.getDate() + 3);
    const b = new Date();
    b.setDate(b.getDate() + 7);
    return `${fmt(a)} – ${fmt(b)}`;
  })();


  const checkout = () => {
    setError(null);
    setFormOpen(true);
    trackAddToCart({
      value: total,
      currency: "USD",
      contentName: "Dyson CameraJet",
      contentId: WHOP_PLAN_ID,
      quantity: qty,
    });
    trackInitiateCheckout({
      value: total,
      currency: "USD",
      numItems: qty,
      contentIds: [WHOP_PLAN_ID],
    });
  };


  const set = (k: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const createSession = async (payload: Record<string, unknown>) => {
    const { data, error: fnError } = await supabase.functions.invoke("whop-checkout", {
      body: { planId: WHOP_PLAN_ID, quantity: qty, ...payload },
    });
    if (fnError) throw fnError;
    if (!data?.sessionId) throw new Error("No checkout session returned");
    return data.sessionId as string;
  };

  // Open payment details immediately when the checkout opens
  useEffect(() => {
    if (!formOpen || sessionId) return;
    let cancelled = false;
    setLoading(true);
    createSession({})
      .then((id) => {
        if (!cancelled) setSessionId(id);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("We couldn't load the payment form. Please refresh and try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOpen]);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const id = await createSession({ ...form });
      setSessionId(id);
      setLoading(false);
      trackAddPaymentInfo({ value: total, currency: "USD", numItems: qty, contentIds: [WHOP_PLAN_ID] });
      setTimeout(() => {
        document.getElementById("whop-embed")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err) {
      console.error(err);
      setError("We couldn't start your checkout. Please check your details and try again.");
      setLoading(false);
    }
  };


  useEffect(() => {
    if (!sessionId) return;
    const id = "whop-checkout-loader";
    if (document.getElementById(id)) {
      (window as unknown as { wco?: { loadCheckouts?: () => void } }).wco?.loadCheckouts?.();
      return;
    }
    const s = document.createElement("script");
    s.id = id;
    s.async = true;
    s.src = "https://js.whop.com/static/checkout/loader.js";
    document.body.appendChild(s);
  }, [sessionId]);

  // ViewContent once per page visit
  useEffect(() => {
    trackViewContent({
      value: PRICE,
      currency: "USD",
      contentName: "Dyson CameraJet",
      contentId: WHOP_PLAN_ID,
    });
  }, []);

  // Purchase — fired when Whop reports the checkout as completed
  useEffect(() => {
    const purchased = { done: false };
    const onMessage = (ev: MessageEvent) => {
      if (typeof ev.origin === "string" && !ev.origin.includes("whop.com")) return;
      const raw = typeof ev.data === "string" ? ev.data : JSON.stringify(ev.data ?? "");
      if (!/complete|success|payment_succeeded|purchase/i.test(raw)) return;
      if (purchased.done) return;
      purchased.done = true;
      trackPurchase({
        value: total,
        currency: "USD",
        numItems: qty,
        contentIds: [WHOP_PLAN_ID],
        contentName: "Dyson CameraJet",
        orderId: sessionId ?? orderRef,
      });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [total, qty, sessionId, orderRef]);




  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader staticNav hideTopBar />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery carousel */}
        <div>
          <div
            ref={trackRef}
            className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-3 rounded-2xl no-scrollbar"
            onScroll={(e) => {
              const el = e.currentTarget;
              setActive(Math.round(el.scrollLeft / el.clientWidth));
            }}
          >
            {GALLERY.map((src, i) => (
              <div key={i} className="snap-center shrink-0 w-full aspect-square bg-neutral-100 rounded-2xl overflow-hidden">
                <img
                  src={src}
                  alt={`Dyson CameraJet view ${i + 1}`}
                  className="w-full h-full object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {GALLERY.map((src, i) => (
              <button
                key={i}
                onClick={() => {
                  setActive(i);
                  const el = trackRef.current;
                  if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
                }}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${
                  active === i ? "border-foreground" : "border-transparent"
                }`}
              >
                <img src={src} alt={`Dyson CameraJet thumbnail ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Dyson</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Dyson CameraJet</h1>

          <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">+2 Exclusive Gifts</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Dyson Whitening Toothpaste Spearmint — free</li>
              <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Dyson Cleansing Rinse Spearmint — free</li>
            </ul>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,184 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">${COMPARE}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">${PRICE}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {/* Bundle */}
          <div className="mt-6 space-y-3">
            <span className="text-xs uppercase tracking-wider">Choose your bundle</span>
            {BUNDLES.map((b) => (
              <button
                key={b.qty}
                onClick={() => setQty(b.qty)}
                className={`relative w-full text-left rounded-2xl border-2 px-4 py-3 transition ${
                  qty === b.qty ? "border-foreground bg-muted/40" : "border-border hover:border-foreground/40"
                }`}
              >
                {b.badge && (
                  <span className="absolute -top-2 right-3 bg-[#C6A15B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {b.badge} · SAVE 30%
                  </span>
                )}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{b.label}</p>
                    <p className="text-[11px] text-muted-foreground">{b.note} · +2 exclusive gifts included</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold">${b.total}</p>
                    {b.qty > 1 && (
                      <p className="text-[11px] text-muted-foreground line-through">${PRICE * b.qty}</p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>


          {/* CTA */}
          <button
            onClick={checkout}
            disabled={loading}
            className="bg-[#C6A15B] text-white hover:bg-[#b08e4c] disabled:opacity-70 mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Redirecting..." : `Secure Checkout — $${total}`}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">2-Year Warranty</p>
            </div>
          </div>
        </div>
      </section>

      {/* Launch notice */}
      <section className="py-10 lg:py-14">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Launch Release · Limited Units</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            This first production run is offered at a special launch price to introduce the CameraJet. Once the
            allocated units are sold, the price returns to ${COMPARE}.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-secondary/40 py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center leading-[1.05]">Say goodbye to yellow teeth</h2>
          <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto mt-10">
            {BENEFITS.map((b) => (
              <div key={b.title} className="bg-background rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="h-4 w-4" />
                  <h3 className="font-semibold text-sm uppercase tracking-[0.1em]">{b.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature */}
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-2 gap-10 items-center">
        <img src={img3.url} alt="Micro-jet cleaning technology" className="rounded-3xl w-full object-cover" loading="lazy" />
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Technology</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">A dentist-level clean, twice a day</h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mt-5">
            Ordinary brushes clean the surface. Micro-jet bursts of water reach between teeth and under the gumline where
            stains and bacteria build up — the exact places that make teeth look dull and yellow.
          </p>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mt-4">
            The onboard sensor tracks pressure, angle and coverage, so you never scrub too hard or miss a tooth again.
          </p>
          <div className="flex items-center gap-2 mt-6 text-xs text-muted-foreground">
            <Sparkles className="w-4 h-4" /> Visible whitening results in 14 days
          </div>
        </div>
      </section>

      {/* In use */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 lg:pb-16 grid lg:grid-cols-2 gap-10 items-center">
        <div className="order-2 lg:order-1">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Everyday Ritual</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Two minutes, morning and night</h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mt-5">
            The handle guides you through each quadrant and stops when your mouth is truly clean. No guesswork, no
            harsh scrubbing — just a brighter, smoother smile you can feel with your tongue.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Charges in under an hour, lasts weeks</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Travel case and dock included</li>
            <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Launch release · one single price</li>
          </ul>
        </div>
        <img src={img4.url} alt="Dyson CameraJet in daily use" className="order-1 lg:order-2 rounded-3xl w-full object-cover" loading="lazy" />
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 2,184 reviews</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 mt-10">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl overflow-hidden">
                {r.photo && (
                  <img
                    src={r.photo}
                    alt={`Customer photo from ${r.name}`}
                    loading="lazy"
                    className="w-full aspect-square object-cover"
                  />
                )}
                <div className="p-6">
                <div className="flex mb-3">
                  {[...Array(5)].map((_, s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{r.text}"</p>
                <p className="text-xs uppercase tracking-[0.15em] font-medium">
                  {r.name} <span className="text-muted-foreground normal-case tracking-normal">· {r.time}</span>
                </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-16 max-w-3xl">
        <h2 className="font-serif text-3xl sm:text-4xl text-center leading-[1.05] mb-8">Questions</h2>
        {FAQ.map((f) => (
          <FAQItem key={f.q} q={f.q} a={f.a} />
        ))}
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-4 lg:px-8 pb-16">
        <div className="bg-foreground text-background rounded-3xl p-10 text-center max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl sm:text-4xl mb-3 leading-[1.05]">Launch edition · One single price</h2>
          <p className="text-sm opacity-70 mb-6">
            One launch price of ${PRICE}, +2 exclusive gifts and free express shipping.
          </p>
          <button
            onClick={checkout}
            disabled={loading}
            className="bg-[#C6A15B] text-white uppercase tracking-[0.15em] font-semibold text-sm px-10 py-4 rounded-full hover:bg-[#b08e4c] transition-colors disabled:opacity-60"
          >
            {loading ? "Redirecting..." : `Claim mine — $${PRICE}`}
          </button>
        </div>
      </section>

      {/* Sticky CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">Dyson CameraJet · {bundle.label}</p>
            <p className="text-[11px] text-muted-foreground">
              <span className="line-through">${COMPARE}</span> ${PRICE}
            </p>
          </div>
          <button
            onClick={checkout}
            disabled={loading}
            className="bg-[#C6A15B] text-white rounded-full px-6 py-3 text-xs uppercase tracking-[0.15em] font-semibold disabled:opacity-60"
          >
            {loading ? "..." : `Buy — $${total}`}
          </button>
        </div>
      )}

      {/* Full-screen checkout */}
      {formOpen && (
        <div className="fixed inset-0 z-[100] bg-[#F7F2EA] text-foreground overflow-y-auto">
          <div className="sticky top-0 z-10 bg-[#F7F2EA]/95 backdrop-blur border-b border-black/10">
            <div className="max-w-xl mx-auto px-5 py-4 flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.25em] font-semibold">Secure Checkout · Order {orderRef}</p>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="text-xs uppercase tracking-wider text-muted-foreground"
              >
                Close
              </button>
            </div>
          </div>

          <div className="max-w-xl mx-auto px-5 py-6 space-y-6">
            <div className="space-y-6">

            {/* Order summary */}
            <div className="bg-white/70 border border-black/10 rounded-2xl p-5">
              <h2 className="text-2xl mb-5">Order summary</h2>
              <div className="flex gap-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                  <img src={GALLERY[0]} alt="Dyson CameraJet" className="w-full h-full object-cover" />
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#C6A15B] text-white text-[11px] flex items-center justify-center">
                    {qty}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between gap-3">
                    <p className="text-sm font-medium leading-snug">Dyson CameraJet AI Electric Toothbrush</p>
                    <p className="text-sm font-semibold whitespace-nowrap">${total}.00</p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{bundle.label}</p>
                  <p className="text-sm text-muted-foreground">${(total / qty).toFixed(2)} each</p>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-black/10">
                <p className="flex items-center gap-2 text-sm">
                  <Truck className="w-4 h-4" /> You've unlocked free shipping.
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-black/10 overflow-hidden">
                  <div className="h-full w-full bg-[#4A3728]" />
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-black/10 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${total}.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Free</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-black/10 flex justify-between items-center">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-xl font-bold">${total}.00</span>
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4" /> Tracked express delivery · 30-day returns
              </p>
            </div>

            {/* Delivery estimate */}
            <div className="bg-[#EFE6D8] rounded-2xl p-5 flex gap-3">
              <Truck className="w-5 h-5 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Estimated delivery: {deliveryRange}</p>
                <p className="text-sm text-muted-foreground">Order today · ships in 24h · 3–5 business days by tracked courier</p>
              </div>
            </div>
            </div>

            {/* Payment column */}
            <div className="space-y-5">
            <div>
              <h2 className="text-2xl">Payment · Order {orderRef}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your contact and shipping details below to continue to secure payment.
              </p>
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Your items are reserved while you complete this payment.
              </p>
            </div>


            <form onSubmit={submitOrder} className="bg-white rounded-2xl border border-black/10 p-5 space-y-5">
              <div>
                <p className="text-sm font-semibold mb-3">Contact</p>
                <div className="space-y-3">
                  <input required name="name" autoComplete="name" value={form.name} onChange={set("name")} placeholder="Full name" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                  <input required name="email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="johnappleseed@gmail.com" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-3">Shipping details</p>
                <div className="space-y-3">
                  <select
                    required
                    name="country"
                    autoComplete="country-name"
                    value={form.country}
                    onChange={(e) => setForm((f) => ({ ...f, country: e.target.value, state: "", city: "" }))}
                    className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input required name="address1" autoComplete="address-line1" value={form.address1} onChange={set("address1")} placeholder="Address" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                  <input name="address2" autoComplete="address-line2" value={form.address2} onChange={set("address2")} placeholder="Apartment, suite (optional)" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                  {states.length > 0 ? (
                    <select
                      required
                      name="state"
                      autoComplete="address-level1"
                      value={form.state}
                      onChange={(e) => setForm((f) => ({ ...f, state: e.target.value, city: "" }))}
                      className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]"
                    >
                      <option value="">Select state</option>
                      {states.map((s) => (
                        <option key={s.code} value={s.code}>{s.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input required name="state" autoComplete="address-level1" value={form.state} onChange={set("state")} placeholder="State / Region" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                  )}
                  {cities.length > 0 ? (
                    <select required name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]">
                      <option value="">Select city</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <input required name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} placeholder="City" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                  )}
                  <input required name="zip" autoComplete="postal-code" value={form.zip} onChange={set("zip")} placeholder="ZIP / Postal code" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-base h-[52px]" />
                </div>
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}

              {!sessionId && (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#C6A15B] text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  {loading ? "Processing..." : `Continue to payment — $${total}`}
                </button>
              )}

              {sessionId && (
                <div id="whop-embed" className="pt-2 border-t border-black/10">
                  <p className="text-sm font-semibold mb-3 mt-4">Payment details</p>
                  <div
                    key={sessionId}
                    data-whop-checkout-plan-id={WHOP_PLAN_ID}
                    data-whop-checkout-session={sessionId}
                    data-whop-checkout-theme="light"
                    data-whop-checkout-hide-price="false"
                    className="min-h-[600px]"
                  />

                </div>
              )}

              <p className="text-[11px] text-muted-foreground text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
              </p>
            </form>


            </div>
          </div>

        </div>
      )}


      <MaisonFooter staticNav />
    </div>
  );
}
