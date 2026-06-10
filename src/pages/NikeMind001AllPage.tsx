import { useState, useEffect, useMemo, useRef } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, ChevronLeft, ChevronRight, Zap, Package, Timer, ChevronRight as ChevronR } from "lucide-react";
import { toast } from "sonner";
import { buildCheckoutPermalink, getRotatedMndVariantId, getMainCheckoutVariantId } from "@/lib/checkoutMapping";
import { externalProducts } from "@/data/externalProducts";
import { Footer } from "@/components/Footer";
import testimonialPerson from "@/assets/mnd001/testimonial-person.jpg";
import chuntaReview1 from "@/assets/chunta-review1.png";
import chuntaReview2 from "@/assets/chunta-review2.png";
import chuntaReview3 from "@/assets/chunta-review3.png";
import chuntaReview4 from "@/assets/chunta-review4.png";
import chuntaReview5 from "@/assets/chunta-review5.png";
import chuntaReview6 from "@/assets/chunta-review6.png";

/* ── Nike-style Swoosh logo (inline SVG) ── */
const Swoosh = ({ className = "h-6 w-auto" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 192 72" fill="currentColor" aria-hidden="true">
    <path d="M180.5 14.6c-3.7 9.9-12.8 20.8-25.3 28.9C140 53.7 122 60 105.8 60c-12.8 0-22.4-4-27.4-11.5-3-4.4-4.1-9.4-3.4-15 .6-4.7 2.4-9.5 5.4-14.3-2.2 2.6-4.3 5.6-6 8.7-3.4 6-5 11.7-4.7 17 .2 4.1 1.7 7.7 4.5 10.7 5.4 5.8 14.5 8.8 25.7 8.8 17.6 0 39-7.4 56-19.4 13.3-9.4 22.7-21 24.6-30.4z"/>
  </svg>
);

const SIZES = ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13"];

const COLORWAYS = externalProducts.map((p) => ({
  id: p.handle,
  name: p.title.replace(/^Mind 001\s*/i, ""),
  image: p.images[0],
  images: p.images,
  handle: p.handle,
}));

const BUNDLES = [
  { id: "1x", qty: 1, price: 119, compareAt: 287, label: "1 Pair", tag: null },
  { id: "2x", qty: 2, price: 199, compareAt: 574, label: "2 Pairs", tag: "Most Popular" },
  { id: "3x", qty: 3, price: 269, compareAt: 861, label: "3 Pairs", tag: "Best Value" },
];

interface UnitSelection { color: string; size: string; }

/* ── Countdown ── */
const useCountdown = () => {
  const [t, setT] = useState({ h: 3, m: 14, s: 52 });
  useEffect(() => {
    const id = setInterval(() => {
      setT((p) => {
        let { h, m, s } = p; s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 3, m: 14, s: 52 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
};

/* ── Hero carousel ── */
const HeroCarousel = ({ images, activeIndex }: { images: string[]; activeIndex?: number }) => {
  const [current, setCurrent] = useState(0);
  useEffect(() => { if (typeof activeIndex === "number") setCurrent(activeIndex); }, [activeIndex]);
  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));
  return (
    <div className="relative w-full h-full group bg-[#f5f5f5]">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`Nike Mind 001 — view ${i + 1}`} className="w-full h-full object-contain flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronR className="w-5 h-5" />
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-white/85 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
        {images.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-black scale-110" : "bg-black/25"}`} />
        ))}
      </div>
    </div>
  );
};

/* ── Size dropdown ── */
const SizeDropdown = ({ sizes, selected, onChange }: { sizes: string[]; selected: string; onChange: (s: string) => void }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between px-4 py-3 rounded-full border-2 border-black bg-white text-sm font-bold hover:bg-black hover:text-white transition-all">
        <span>Size: <span className="font-extrabold">{selected}</span></span>
        <ChevronR className={`w-4 h-4 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-30 left-0 right-0 mt-2 rounded-2xl border-2 border-black bg-white shadow-xl p-2 grid grid-cols-4 gap-2 max-h-64 overflow-auto">
          {sizes.map((s) => (
            <button key={s} type="button" onClick={() => { onChange(s); setOpen(false); }}
              className={`px-2 py-2.5 rounded-full border text-xs font-semibold transition-all ${selected === s ? "border-black bg-black text-white" : "border-gray-300 bg-white hover:border-black"}`}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Per-unit selector for bundles ── */
const UnitSelector = ({ unitIndex, selection, onChange }: { unitIndex: number; selection: UnitSelection; onChange: (s: UnitSelection) => void }) => {
  const color = COLORWAYS.find((c) => c.id === selection.color)!;
  return (
    <div className="bg-[#f5f5f5] border border-gray-200 rounded-2xl p-3 space-y-3">
      <p className="text-xs font-bold uppercase tracking-wide">Pair {unitIndex + 1}: <span className="text-gray-600 font-medium normal-case tracking-normal">{color.name} · {selection.size}</span></p>
      <div className="grid grid-cols-6 gap-1.5">
        {COLORWAYS.map((c) => (
          <button key={c.id} onClick={() => onChange({ ...selection, color: c.id })}
            className={`aspect-square rounded-xl overflow-hidden border-2 transition-all bg-white ${selection.color === c.id ? "border-black shadow-md" : "border-transparent hover:border-black/30"}`}
            aria-label={c.name}>
            <img src={c.image} alt={c.name} className="w-full h-full object-contain" />
          </button>
        ))}
      </div>
      <SizeDropdown sizes={SIZES} selected={selection.size} onChange={(s) => onChange({ ...selection, size: s })} />
    </div>
  );
};

const StarRow = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-orange-500 text-orange-500" />)}</div>
    <span className="text-sm text-gray-600 font-medium">{rating} ({count})</span>
  </div>
);

const NikeMind001AllPage = () => {
  const [selectedColor, setSelectedColor] = useState(COLORWAYS[0].id);
  const [colorPicked, setColorPicked] = useState(false);
  const [selectedSize, setSelectedSize] = useState("US 9");
  const [selectedBundle, setSelectedBundle] = useState("1x");
  const [loading, setLoading] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [unitSelections, setUnitSelections] = useState<UnitSelection[]>([
    { color: COLORWAYS[0].id, size: "US 9" },
    { color: COLORWAYS[1]?.id || COLORWAYS[0].id, size: "US 9" },
    { color: COLORWAYS[2]?.id || COLORWAYS[0].id, size: "US 9" },
  ]);

  const countdown = useCountdown();
  const bundle = BUNDLES.find((b) => b.id === selectedBundle)!;
  const color = COLORWAYS.find((c) => c.id === selectedColor)!;
  const discount = Math.round(((bundle.compareAt - bundle.price) / bundle.compareAt) * 100);

  useEffect(() => {
    setUnitSelections((prev) => {
      const next = [...prev];
      next[0] = { color: selectedColor, size: selectedSize };
      return next;
    });
  }, [selectedColor, selectedSize]);

  useEffect(() => {
    const onScroll = () => setShowScrollBtn(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const heroImages = useMemo(() => color.images, [color]);

  const handleBuyNow = async () => {
    setLoading(true);
    try {
      const items: Array<{ checkoutVariantId: string; quantity: number; handle: string; isExternalProduct?: boolean }> = [];
      for (let i = 0; i < bundle.qty; i++) {
        const u = unitSelections[i];
        const handle = u.color;
        const sizeNorm = u.size.replace(/^US\s*/i, "").trim();
        const rotated = getRotatedMndVariantId(handle, sizeNorm);
        const variantId = rotated
          ? `gid://shopify/ProductVariant/${rotated}`
          : getMainCheckoutVariantId(handle, sizeNorm);
        if (!variantId) {
          toast.error("Variant not available. Pick another size or color.");
          setLoading(false);
          return;
        }
        items.push({ checkoutVariantId: variantId, quantity: 1, handle, isExternalProduct: true });
      }
      let url = buildCheckoutPermalink(items);
      if (bundle.qty >= 2) {
        url += (url.includes("?") ? "&" : "?") + `discount=${bundle.qty}OFF`;
      }
      window.location.href = url;
    } catch (e) {
      console.error("[mnd-001-all:buyNow] failed", e);
      toast.error("Checkout failed. Please try again.");
      setLoading(false);
    }
  };

  const reviews = [
    { name: "Marcus J.", text: "Best sneakers I've ever owned. The cushioning is unreal — I wear them every single day to the gym and around the city.", date: "March 2026", image: chuntaReview1 },
    { name: "Elena R.", text: "I bought the Geode Teal and they sold out the next week. So glad I got them — comfort is on another level, looks even better in person.", date: "April 2026", image: chuntaReview2 },
    { name: "Jessica K.", text: "Got the 3-pack for me, my brother, and my dad. Everyone is obsessed. The Solar Red is FIRE in person.", date: "March 2026", image: chuntaReview3 },
    { name: "Sarah L.", text: "Walked all day at Disney without a single sore step. Worth every penny — I'm coming back for the White colorway next.", date: "February 2026", image: chuntaReview4 },
    { name: "Tyler P.", text: "Unboxing felt premium. The build quality justifies the price 10x over. Cleanest pair of sneakers in my rotation.", date: "May 2026", image: chuntaReview5 },
    { name: "Marco D.", text: "Wore them straight out the box for a full day in NYC. Zero break-in needed. New daily driver.", date: "May 2026", image: chuntaReview6 },
    { name: "James W.", text: "These look unreal with denim. The Black Chrome is exactly what I was looking for — premium look, daily comfort.", date: "April 2026" },
    { name: "Aisha B.", text: "Was about to pay $250 for another brand. So happy I tried these instead. Comfort beats anything I've owned.", date: "March 2026" },
    { name: "David T.", text: "Working 14-hour shifts on my feet. The Mind 001 saved my knees. Already ordered my third pair.", date: "May 2026" },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Top urgency strip */}
      <div className="bg-black text-white text-center py-2.5 px-4">
        <p className="text-xs font-bold flex items-center justify-center gap-2">
          <Timer className="w-3.5 h-3.5" />
          <span>Flash Drop ends in {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
          <span className="mx-1">·</span>
          <span>Up to {discount}% OFF</span>
        </p>
      </div>

      {/* Minimal Nike-style header (no cart) */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto h-14 px-4 lg:px-8 flex items-center justify-between">
          <Swoosh className="h-6 w-auto text-black" />
          <nav className="hidden sm:flex items-center gap-7 text-[13px] font-medium">
            <a href="#shop" className="hover:text-orange-600">Shop</a>
            <a href="#reviews" className="hover:text-orange-600">Reviews</a>
            <a href="#faq" className="hover:text-orange-600">FAQ</a>
          </nav>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em]">NIKE MIND 001</span>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 lg:px-8">
        {/* Hero / product */}
        <section id="shop" className="pt-5 pb-8 grid md:grid-cols-2 gap-6">
          <div className="aspect-square rounded-3xl overflow-hidden bg-[#f5f5f5]">
            <HeroCarousel images={heroImages} />
          </div>

          <div className="flex flex-col gap-4 py-1">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Swoosh className="h-4 w-auto text-black" />
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gray-600">Just In · Lifestyle</span>
              </div>
              <h1 className="text-[28px] sm:text-[36px] font-extrabold leading-[1.05] tracking-tight">Nike Mind 001</h1>
              <p className="text-sm text-gray-600 mt-1.5">Nike Mind 001 · Premium Sculpted Cushioning · Daily Wear</p>
            </div>

            <button type="button" onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })} className="text-left">
              <StarRow rating="4.9" count="3,128 reviews" />
            </button>

            <div className="flex items-baseline gap-3">
              <span className="text-[36px] font-extrabold leading-none">${bundle.price}</span>
              <span className="text-base text-gray-500 line-through">${bundle.compareAt}</span>
              <span className="bg-orange-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
            </div>

            {/* Colorway picker */}
            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-extrabold tracking-[0.2em] uppercase block">Colorway — {color.name}</label>
              <div className="grid grid-cols-6 gap-2">
                {COLORWAYS.map((c) => (
                  <button key={c.id}
                    onClick={() => { setSelectedColor(c.id); setColorPicked(true); }}
                    className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all bg-[#f5f5f5] ${selectedColor === c.id ? "border-black shadow-lg scale-[1.04]" : "border-gray-200 hover:border-black/40"}`}
                    aria-label={c.name}>
                    <img src={c.image} alt={c.name} className="w-full h-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>

            {/* Bundle pricing */}
            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-extrabold tracking-[0.2em] uppercase block">Choose your bundle</label>
              <div className="grid grid-cols-3 gap-2">
                {BUNDLES.map((b) => {
                  const active = selectedBundle === b.id;
                  const perPair = Math.round(b.price / b.qty);
                  return (
                    <button key={b.id} onClick={() => setSelectedBundle(b.id)}
                      className={`relative text-left rounded-2xl border-2 p-3 transition-all ${active ? "border-black bg-black text-white shadow-md" : "border-gray-200 bg-white hover:border-black/50"}`}>
                      {b.tag && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-orange-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase whitespace-nowrap">{b.tag}</span>
                      )}
                      <p className="text-[11px] font-extrabold uppercase tracking-wide">{b.label}</p>
                      <p className="text-xl font-extrabold mt-0.5">${b.price}</p>
                      <p className={`text-[10px] line-through ${active ? "text-white/60" : "text-gray-500"}`}>${b.compareAt}</p>
                      <p className={`text-[9px] mt-0.5 ${active ? "text-white/80" : "text-gray-500"}`}>${perPair}/pair</p>
                    </button>
                  );
                })}
              </div>
              {bundle.qty >= 2 && (
                <p className="text-[11px] text-orange-700 font-bold flex items-center gap-1.5 mt-1">
                  <Check className="w-3.5 h-3.5" /> Code <span className="bg-orange-100 px-1.5 py-0.5 rounded font-extrabold">{bundle.qty}OFF</span> auto-applied at checkout
                </p>
              )}
            </div>

            {/* Per-pair selector */}
            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-extrabold tracking-[0.2em] uppercase block">
                {bundle.qty === 1 ? "Pick your size" : `Customize your ${bundle.qty} pairs`}
              </label>
              {bundle.qty === 1 ? (
                <SizeDropdown sizes={SIZES} selected={selectedSize} onChange={setSelectedSize} />
              ) : (
                <div className="space-y-2">
                  {Array.from({ length: bundle.qty }).map((_, idx) => (
                    <UnitSelector key={idx} unitIndex={idx} selection={unitSelections[idx]}
                      onChange={(s) => {
                        setUnitSelections((prev) => {
                          const next = [...prev];
                          next[idx] = s;
                          if (idx === 0) { setSelectedColor(s.color); setSelectedSize(s.size); setColorPicked(true); }
                          return next;
                        });
                      }} />
                  ))}
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="pt-3 border-t border-gray-200 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-500 line-through">${bundle.compareAt}</span>
                  <span className="text-2xl font-extrabold">${bundle.price}</span>
                </div>
              </div>
              <button onClick={handleBuyNow} disabled={loading}
                className="w-full h-[58px] rounded-full bg-black text-white font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_18px_38px_rgba(0,0,0,0.25)]">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (<><Zap className="w-4 h-4" /> Buy Now — Secure Checkout</>)}
              </button>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-600 pt-1">
                <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Free Shipping</span>
                <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> 30-Day Returns</span>
                <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-green-600" /> 100% Authentic</span>
              </div>
            </div>
          </div>
        </section>

        {/* Brand strip */}
        <section className="py-5 border-y border-gray-200 flex items-center justify-center gap-10 text-black/70">
          <Swoosh className="h-5 w-auto" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.3em]">Just Do It</span>
          <Swoosh className="h-5 w-auto" />
          <span className="hidden sm:inline text-[11px] font-extrabold uppercase tracking-[0.3em]">Air Cushioned</span>
          <Swoosh className="h-5 w-auto" />
        </section>

        {/* Feature blocks */}
        <section className="py-12 grid sm:grid-cols-3 gap-5">
          {[
            { title: "Sculpted Cushioning", text: "Multi-density foam pods absorb impact at every step for cloud-like comfort." },
            { title: "Breathable Mesh Upper", text: "Engineered knit keeps your foot cool and locked in — even on long days." },
            { title: "Daily-Driver Build", text: "Reinforced toe and grippy outsole built for city streets and beyond." },
          ].map((f, i) => (
            <div key={i} className="rounded-3xl border border-gray-200 bg-[#fafafa] p-6">
              <Swoosh className="h-5 w-auto text-orange-600 mb-3" />
              <h3 className="text-lg font-extrabold mb-1">{f.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </section>

        {/* Real customer hero */}
        <section className="py-10 border-t border-gray-200">
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="rounded-3xl overflow-hidden aspect-square bg-[#f5f5f5]">
              <img src={testimonialPerson} alt="Customer wearing Nike Mind 001" width={1024} height={1024} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="px-2">
              <Swoosh className="h-5 w-auto text-orange-600 mb-3" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-gray-600">Real Customer</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2 leading-[1.05]">"Most comfortable pair I've ever worn."</h2>
              <p className="text-[15px] text-gray-700 mt-4 leading-relaxed">
                "I bought a pair on a whim and now I own three. The Mind 001 is the only sneaker I want on my feet — work, gym, weekends. Period."
              </p>
              <p className="text-sm font-bold mt-4">— Daniel R., Los Angeles · Verified Buyer</p>
              <div className="flex items-center gap-1 mt-1.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-orange-500 text-orange-500" />)}
              </div>
            </div>
          </div>
        </section>

        {/* Reviews grid */}
        <section id="reviews" className="py-12 border-t border-gray-200 scroll-mt-20">
          <div className="text-center mb-7">
            <Swoosh className="h-5 w-auto text-orange-600 mx-auto mb-2" />
            <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-gray-600">Customer Reviews</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-1">3,128 Five-Star Stories</h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-orange-500 text-orange-500" />)}</div>
              <span className="text-sm text-gray-600 font-medium">4.9 / 5 average</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {reviews.map((r, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-3xl overflow-hidden">
                {r.image && (
                  <img src={r.image} alt={`Review by ${r.name}`} className="w-full aspect-square object-cover" loading="lazy" />
                )}
                <div className="p-5">
                  <div className="flex items-center gap-0.5 mb-2">
                    {[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />)}
                  </div>
                  <p className="text-[13px] leading-relaxed mb-3">{r.text}</p>
                  <div className="flex items-center justify-between text-[11px] text-gray-600">
                    <span className="font-bold">{r.name}</span>
                    <span>{r.date}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Check className="w-3 h-3 text-green-600" />
                    <span className="text-[10px] text-gray-500">Verified Purchase</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-12 border-t border-gray-200">
          <div className="text-center mb-6">
            <Swoosh className="h-5 w-auto text-orange-600 mx-auto mb-2" />
            <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-gray-600">FAQ</span>
            <h2 className="text-3xl font-extrabold mt-1">Frequently Asked</h2>
          </div>
          <div className="max-w-lg mx-auto space-y-3">
            {[
              { q: "Is the Nike Mind 001 true to size?", a: "Yes — the Mind 001 fits true to size. We recommend ordering your regular US sneaker size." },
              { q: "How long does shipping take?", a: "Free standard shipping arrives in 5–9 business days. Express options are available at checkout." },
              { q: "Can I return them if they don't fit?", a: "Absolutely. We offer 30-day free returns on unworn pairs — no questions asked." },
              { q: "Do the discount codes apply automatically?", a: "Yes. Bundle codes 2OFF and 3OFF are auto-applied at checkout when you pick the 2-pair or 3-pair bundle." },
              { q: "Are they good for daily wear?", a: "The Mind 001 is designed for everyday comfort — gym, errands, travel, work. Cloud cushioning that lasts all day." },
            ].map((faq, i) => (
              <details key={i} className="group border border-gray-200 rounded-2xl overflow-hidden">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                  {faq.q}
                  <ChevronR className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0" />
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{faq.a}</div>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-12 border-t border-gray-200 text-center">
          <div className="bg-black text-white rounded-[32px] p-10 max-w-xl mx-auto relative overflow-hidden">
            <Swoosh className="h-7 w-auto text-white mx-auto mb-4" />
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">Step Into the Mind 001.</h2>
            <p className="text-sm text-white/70 mb-5">Free Shipping · 30-Day Returns · 100% Authentic</p>
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex h-[54px] px-10 rounded-full bg-white text-black font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 transition-all gap-2">
              <Zap className="w-4 h-4" /> Shop the Drop
            </button>
          </div>
        </section>
      </main>

      <Footer />

      {/* Floating CTA */}
      {showScrollBtn && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 h-[52px] px-8 rounded-full bg-black text-white font-bold text-sm tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.35)] flex items-center gap-2">
          Shop Now
          <ChevronR className="w-4 h-4 rotate-[-90deg]" />
        </button>
      )}
    </div>
  );
};

export default NikeMind001AllPage;
