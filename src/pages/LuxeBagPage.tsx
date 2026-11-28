import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { PhotoReviewsSection } from "@/components/PhotoReviewsSection";
import { LocalShippingLabel, useFreeShippingLabel } from "@/components/LocalShippingLabel";
import { Link } from "react-router-dom";
import { Check, ShieldCheck, Truck, CreditCard, Star, Lock, ChevronDown, Clock, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackInitiateCheckout, trackPurchase } from "@/lib/fbPixel";
import { toast } from "sonner";

import mainImg from "@/assets/luxe-bag/main.jpg";
import detailImg from "@/assets/luxe-bag/detail.jpg";
import lifestyleImg from "@/assets/luxe-bag/lifestyle.jpg";

const PRICE = 249;
const COMPARE_AT_PRICE = 129.0;
const formatUSD = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const GALLERY = [mainImg, detailImg, lifestyleImg];
const COLORS = [
  { id: "white", label: "Ivory White" },
  { id: "black", label: "Classic Black" },
  { id: "beige", label: "Warm Beige" },
];

const FAQS = [
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery arrives in 5–8 business days with free tracking." },
  { q: "Is shipping really free?", a: "Yes. Every order ships free — no minimums, no hidden fees at checkout." },
  { q: "Can I return the bag?", a: "Absolutely. You have 30 days from delivery for a full refund or exchange, no questions asked." },
  { q: "What material is used?", a: "Premium vegan leather with a soft, structured feel. Water-resistant and easy to clean with a damp cloth." },
  { q: "Is my payment secure?", a: "Yes. Checkout is protected with SSL encryption. We never store your card details." },
];

const REVIEWS = [
  { name: "Emily R.", city: "Verified Buyer", text: "Beautiful bag. Fits my laptop, wallet, and everyday essentials. Better than I expected for the price." },
  { name: "Sophia M.", city: "Verified Buyer", text: "The finish looks premium and the strap is very comfortable. Got compliments the first day I wore it." },
  { name: "Isabella G.", city: "Verified Buyer", text: "Arrived in a week, perfectly packaged. Exactly like the pictures — clean and minimalist." },
  { name: "Chloe D.", city: "Verified Buyer", text: "I love the neutral color. Goes with every outfit, and the inside pockets are super practical." },
  { name: "Ava L.", city: "Verified Buyer", text: "Great quality for the money. Feels sturdy but light. Would buy again in another color." },
  { name: "Mia P.", city: "Verified Buyer", text: "Really elegant. The gold hardware is a nice touch. 100% recommend it." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-semibold">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const CountdownTimer = () => {
  const getTimeLeft = () => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const diff = end.getTime() - now.getTime();
    return { h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) };
  };
  const [t, setT] = useState(getTimeLeft());
  useEffect(() => {
    const i = setInterval(() => setT(getTimeLeft()), 1000);
    return () => clearInterval(i);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-full border border-red-200">
      <Clock className="w-3 h-3" />
      <span className="text-[11px] font-bold tabular-nums tracking-tight">
        Sale ends in: {pad(t.h)}:{pad(t.m)}:{pad(t.s)}
      </span>
    </div>
  );
};

const LuxeBagPage = () => {
  const freeShipping = useFreeShippingLabel();
  const [imgIdx, setImgIdx] = useState(0);
  const [color, setColor] = useState<string>("white");
  const [qty, setQty] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    country: "United States", state: "", city: "", address: "", zip: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const total = PRICE * qty;

  const openOrder = () => setModalOpen(true);

  useEffect(() => {
    if (!modalOpen) return;
    trackInitiateCheckout({ value: total, currency: "USD", numItems: qty, contentIds: [`luxe-bag-${color}`] });
  }, [modalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const req = ["firstName", "lastName", "email", "phone", "country", "city", "address"];
    for (const k of req) {
      if (!(form as any)[k]) { toast.error("Please fill in all required fields"); return; }
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-luxe-bag-order", {
        body: { ...form, color, quantity: qty, unitPrice: PRICE },
      });
      if (error || (data && (data as any).error)) throw new Error(error?.message || (data as any).error || "Error");
      const orderId = (data as any)?.orderId;
      trackPurchase({ value: total, currency: "USD", numItems: qty, contentIds: [`luxe-bag-${color}`], contentName: "Luxe Shoulder Bag", orderId });
      setDone(true);
      setModalOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("We couldn't place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center bg-card border border-border rounded-2xl p-8 shadow-lg">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-600 text-white flex items-center justify-center mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">Order confirmed!</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Thank you, {form.firstName}. A confirmation with tracking details will arrive at <strong>{form.email}</strong> shortly.
          </p>
          <p className="mt-4 text-base font-semibold">Order total: {formatUSD(total)}</p>
          <p className="mt-2 text-sm text-green-700 font-semibold flex items-center justify-center gap-1">
            <Clock className="w-4 h-4" /> Delivered in 5–8 business days
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Minimal white-label header */}
      <div className="relative z-40">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto px-4 lg:px-8 h-14 flex items-center justify-between">
          <Link to="#" className="bg-[#049006] text-white hover:bg-[#037504] font-display font-bold tracking-tight text-lg">LUXE&nbsp;BAG</Link>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout
          </div>
        </div>
      </header>

      <div className="bg-black text-white text-[11px] sm:text-xs text-center py-2 tracking-[0.15em] uppercase font-semibold">
        ✨ {freeShipping} · 30-Day Returns · Limited Stock
      </div>
      </div>

      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-12">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden">
            <img src={GALLERY[imgIdx]} alt="Luxe Shoulder Bag" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {GALLERY.map((src, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square rounded-lg overflow-hidden border-2 ${imgIdx === i ? "border-foreground" : "border-transparent"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">New Season · Essentials</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl mt-2 leading-tight">Luxe Shoulder Bag</h1>
          <p className="text-sm text-muted-foreground mt-1">Minimalist silhouette · Everyday elegance</p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}</div>
            <span className="text-sm font-bold">4.9</span>
            <a href="#reviews" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              1,284 verified reviews
            </a>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-3xl sm:text-4xl font-bold text-green-600">{formatUSD(PRICE)}</span>
            <span className="text-lg text-muted-foreground line-through">{formatUSD(COMPARE_AT_PRICE)}</span>
            <span className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
              -{Math.round(((COMPARE_AT_PRICE - PRICE) / COMPARE_AT_PRICE) * 100)}% OFF
            </span>
            <CountdownTimer />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Color</span>
              <span className="text-[10px] text-muted-foreground">{COLORS.find(c => c.id === color)?.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {COLORS.map((c) => (
                <button key={c.id} onClick={() => setColor(c.id)}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition ${color === c.id ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground"}`}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(Math.min(10, qty + 1))} className="w-9 h-9">+</button>
            </div>
          </div>

          <ProductPurchaseButton showBenefits onClick={openOrder}
            className=" mt-6 w-full py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg">
            <CreditCard className="w-4 h-4" /> Buy Now — {formatUSD(total)}
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> 256-bit SSL secure checkout
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <ul className="space-y-1.5 text-foreground/80">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Premium vegan leather — soft & water-resistant</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Structured silhouette holds shape all day</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Adjustable strap & interior zipper pocket</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Gold-tone hardware for a refined finish</li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center"><Truck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p></div>
            <div className="text-center"><RefreshCw className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">30-Day Returns</p></div>
            <div className="text-center"><ShieldCheck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Secure Payment</p></div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-20 bg-neutral-100">
        <div className="container mx-auto px-4 max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="rounded-3xl overflow-hidden bg-background">
            <img src={lifestyleImg} alt="Bag on the go" className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Timeless Style</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">The one bag that goes everywhere</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Designed to move from the office to dinner without missing a beat. Roomy enough for your daily essentials, refined enough to elevate any outfit.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Fits phone, wallet, keys, sunglasses & a small tablet","Reinforced base for lasting shape","Soft-touch lining protects your belongings","Lightweight — under 1 lb"].map((f) => (
                <li key={f} className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> <span>{f}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-secondary/40 rounded-3xl p-6 sm:p-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Why shop with us</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">100% risk-free purchase</h2>
            <div className="grid sm:grid-cols-3 gap-4 mt-6 text-left">
              <div className="bg-background rounded-2xl p-5">
                <Truck className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Free local shipping</p>
                <p className="text-xs text-muted-foreground mt-1">Tracked delivery in 5–8 business days. No surprises at checkout.</p>
              </div>
              <div className="bg-background rounded-2xl p-5">
                <RefreshCw className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">30-day returns</p>
                <p className="text-xs text-muted-foreground mt-1">Not what you expected? Send it back within 30 days for a full refund.</p>
              </div>
              <div className="bg-background rounded-2xl p-5">
                <ShieldCheck className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Secure checkout</p>
                <p className="text-xs text-muted-foreground mt-1">Your data is protected with 256-bit SSL encryption. We never store your card.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="py-10 lg:py-14 bg-neutral-100">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonials</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">What our customers say</h2>
            <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />)}</div>
              <span className="text-lg font-bold">4.9</span>
              <span className="text-sm text-muted-foreground">/ 5 · based on 1,284 verified reviews</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl p-4 border border-border">
                <div className="flex mb-1">{[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}</div>
                <p className="text-sm text-foreground/85">"{r.text}"</p>
                <p className="text-xs text-muted-foreground mt-2 font-semibold">{r.name} · {r.city}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Questions</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Frequently asked</h2>
          </div>
          <div>
            {FAQS.map((f, i) => <FAQItem key={i} {...f} />)}
          </div>
        </div>
      </section>

      <section className="py-10 bg-foreground text-background">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h3 className="font-display font-bold text-2xl sm:text-3xl">Get yours before it sells out</h3>
          <p className="mt-2 text-sm opacity-80">Limited stock at this price. Free shipping & 30-day returns.</p>
          <ProductPurchaseButton onClick={openOrder}
            className="mt-5 inline-flex items-center gap-2 bg-background text-foreground py-3.5 px-8 rounded-full uppercase tracking-[0.18em] text-sm font-bold hover:opacity-90 transition">
            <CreditCard className="w-4 h-4" /> Order Now — {formatUSD(PRICE)}
          </ProductPurchaseButton>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/policies/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <span>·</span>
            <Link to="/policies/terms" className="hover:text-foreground">Terms of Service</Link>
            <span>·</span>
            <Link to="/policies/shipping" className="hover:text-foreground">Shipping</Link>
            <span>·</span>
            <Link to="/policies/returns" className="hover:text-foreground">Returns & Refunds</Link>
            <span>·</span>
            <a href="mailto:contact@storepanthari.com" className="hover:text-foreground">Contact</a>
          </div>
          <p className="mt-3">© {new Date().getFullYear()} Luxe Bag. All rights reserved.</p>
        </div>
      </footer>

      {/* Order modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-background rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[95vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-xl">Complete your order</h3>
                  <p className="text-xs text-muted-foreground mt-1">Luxe Shoulder Bag · {COLORS.find(c => c.id === color)?.label} · Qty {qty}</p>
                </div>
                <button onClick={() => setModalOpen(false)} className="text-muted-foreground text-2xl leading-none">×</button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input required placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                  <input required placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                </div>
                <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="State / Region" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                  <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                </div>
                <input required placeholder="Street address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />
                <input placeholder="ZIP / Postal code" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm" />

                <div className="bg-secondary/40 rounded-lg p-3 text-sm flex justify-between font-semibold">
                  <span>Total ({qty} item{qty > 1 ? "s" : ""})</span>
                  <span>{formatUSD(total)}</span>
                </div>

                <button disabled={submitting} type="submit"
                  className="w-full bg-foreground text-background py-3.5 rounded-full uppercase tracking-[0.15em] text-sm font-bold disabled:opacity-60">
                  {submitting ? "Processing..." : "Place Order"}
                </button>
                <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3" /> Your information is encrypted and secure
                </p>
              </form>
            </div>
          </div>
        </div>
      )}
      <PhotoReviewsSection productKey="luxe-bag" />
    </div>
  );
};

export default LuxeBagPage;
