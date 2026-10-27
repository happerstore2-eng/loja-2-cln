import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, ShoppingBag, Check, Lock, Sparkles, Package, Zap, Wind } from "lucide-react";
import { Header } from "@/components/Header";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cartStore";
import type { ShopifyProduct } from "@/lib/shopify";

import { Footer } from "@/components/Footer";
import vomero1 from "@/assets/vomero/vomero-1.png";
import vomero2 from "@/assets/vomero/vomero-2.png";
import vomero3 from "@/assets/vomero/vomero-3.png";
import vomero4 from "@/assets/vomero/vomero-4.png";
import vomero5 from "@/assets/vomero/vomero-5.png";
import vomeroLife1 from "@/assets/vomero/vomero-life-1.png";
import vomeroLife2 from "@/assets/vomero/vomero-life-2.png";
import vomeroLife3 from "@/assets/vomero/vomero-life-3.png";
import vomeroLife4 from "@/assets/vomero/vomero-life-4.png";
import ugc1 from "@/assets/vomero/ugc-1.png";
import ugc2 from "@/assets/vomero/ugc-2.png";
import ugc3 from "@/assets/vomero/ugc-3.png";
import ugc4 from "@/assets/vomero/ugc-4.png";
import ugc5 from "@/assets/vomero/ugc-5.png";
import ugc6 from "@/assets/vomero/ugc-6.png";
import ugc7 from "@/assets/vomero/ugc-7.png";

const IMAGES = [vomero5, vomero1, vomero2, vomero3, vomero4];
const UGC_IMAGES = [ugc1, ugc2, ugc3, ugc4, ugc5, ugc6, ugc7];
const PRICE = 180;
const COMPARE_AT = 320;
const SIZE_VARIANTS: Record<string, string> = {
  "US 7": "47986142150914",
  "US 7.5": "47986142183682",
  "US 8": "47986142216450",
  "US 8.5": "47986142249218",
  "US 9": "47986142281986",
  "US 9.5": "47986142314754",
  "US 10": "47986142347522",
  "US 10.5": "47986142380290",
  "US 11": "47986142413058",
  "US 11.5": "47986142445826",
  "US 12": "47986142478594",
  "US 13": "47986142511362",
};
const SIZES = Object.keys(SIZE_VARIANTS);

const STORY_BLOCKS = [
  {
    image: vomeroLife4,
    eyebrow: "Premium Air Cushion",
    title: "The orange Zoom that everyone notices",
    text: "Dual visible Air Zoom unit wrapped in cream foam. The signature orange capsule isn't just visual — it returns energy on every stride, so long walks feel like floating.",
  },
  {
    image: vomeroLife1,
    eyebrow: "Built for the Streets",
    title: "All-day comfort, zero compromise",
    text: "Whether you're commuting, training, or running errands, the ZoomX midsole keeps your feet fresh from sunrise to last call. Lightweight, plush, and built to last.",
  },
  {
    image: vomeroLife2,
    eyebrow: "Engineered Mesh Upper",
    title: "Breathable from the first step",
    text: "Sculpted knit mesh wraps your foot in a glove-like fit. Cool airflow, structured support, and a premium hand-feel that holds up wear after wear.",
  },
  {
    image: vomeroLife3,
    eyebrow: "Cream / Total Orange",
    title: "Effortless to style, easy to love",
    text: "A clean cream silhouette with hits of total orange. Pair with shorts, denim, or joggers — this is the lifestyle sneaker that does everything, looking sharp doing it.",
  },
];

const REVIEWS = [
  { name: "Marcus J.", time: "3 days ago", text: "Most comfortable pair I've ever worn — the ZoomX cushion is", highlight: "like walking on clouds.", photo: ugc1 },
  { name: "Priya S.", time: "1 week ago", text: "Wore them all day in the city, zero fatigue. The Air Zoom unit really delivers —", highlight: "worth every dollar.", photo: ugc2 },
  { name: "Daniel R.", time: "2 weeks ago", text: "Premium build, perfect cream color. Compliments everywhere I go —", highlight: "instant rotation favorite.", photo: ugc4 },
  { name: "Lina K.", time: "3 weeks ago", text: "Light, breathable mesh and the bounce is unreal —", highlight: "best running shoe I've owned.", photo: ugc5 },
  { name: "Tomás A.", time: "1 month ago", text: "Sleek silhouette, true to size, and the orange Air sole pops perfectly —", highlight: "10/10 recommend.", photo: ugc6 },
];

const faqs = [
  { q: "What size should I order?", a: "Runs true to size. If you're between sizes, we recommend going up half a size for the most comfortable fit." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 7–12 business days, with full tracking." },
  { q: "Is the cushioning really that responsive?", a: "Yes — the dual Air Zoom units paired with ZoomX foam deliver elite-level energy return, ideal for runners and all-day wear." },
  { q: "What is your return policy?", a: "Free 30-day returns. If they don't fit perfectly, send them back for a full refund — no questions asked." },
  { q: "Are they good for running?", a: "Engineered for max-cushion daily training and recovery runs. Also exceptional for walking, gym, and lifestyle wear." },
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

const VomeroPage = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const setIsOpen = useCartStore((s) => s.setIsOpen);

  const handleBuy = async () => {
    if (!size) {
      const el = document.getElementById("size-picker");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.classList.add("ring-2", "ring-orange-500", "rounded-2xl");
      setTimeout(() => el?.classList.remove("ring-2", "ring-orange-500", "rounded-2xl"), 1500);
      return;
    }
    const variantId = SIZE_VARIANTS[size];
    const sizeKey = size.replace(/^US\s*/i, '');
    const product: ShopifyProduct = {
      node: {
        id: `vomero-premium-${sizeKey}`,
        title: "Nike Vomero Premium",
        description: "Cream / Total Orange · ZoomX + Air",
        handle: "vomero-premium",
        vendor: "PANTHARI",
        productType: "Running Shoes",
        tags: ["vomero", "running"],
        images: { edges: [{ node: { url: IMAGES[1], altText: "Nike Vomero Premium" } }] },
        variants: { edges: [] },
        options: [{ name: "Size", values: [size] }],
        priceRange: { minVariantPrice: { amount: String(PRICE), currencyCode: "USD" } },
      },
    } as any;

    const normalizedSize = size.replace(/^US\s*/i, '').trim();
    await addItem({
      product,
      variantId: `gid://shopify/ProductVariant/${variantId}`,
      variantTitle: normalizedSize,
      price: { amount: String(PRICE), currencyCode: "USD" },
      quantity: qty,
      selectedOptions: [{ name: "Size", value: normalizedSize }],
    });
    setIsOpen(true);
    // toast removed: ("Added to cart!", { description: `Nike Vomero Premium · ${size}`, position: "top-center" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      <div className="bg-foreground text-background text-[10px] sm:text-xs text-center py-2 tracking-[0.2em] uppercase">
        Free Local Shipping · 30-Day Returns
      </div>

      <Header />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Nike Vomero Premium Sneaker" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-secondary/30 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">New Drop · Max Cushion</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl mt-2 leading-tight font-bold">Nike Vomero Premium</h1>
          <p className="text-sm text-muted-foreground mt-1">Cream / Total Orange · ZoomX + Air</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-foreground text-foreground" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">1,284 reviews</span>
          </div>

          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-3xl sm:text-4xl font-semibold">${PRICE}</span>
            <span className="text-base text-muted-foreground line-through">${COMPARE_AT}</span>
            <span className="text-[10px] uppercase tracking-wider bg-orange-500 text-white px-2 py-0.5 rounded-full font-bold">44% OFF</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Tax included · Free local shipping</p>

          <ul className="space-y-1.5 mt-5 text-sm">
            {[
              "Dual Air Zoom + ZoomX cushioning",
              "Breathable engineered mesh upper",
              "Plush foam tongue & collar",
              "Durable rubber outsole with traction pods",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" /> {f}
              </li>
            ))}
          </ul>

          {/* Size picker */}
          <div id="size-picker" className="mt-6 p-3 transition">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Select Size</span>
              <span className="text-[10px] text-muted-foreground">US sizing</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`py-2 rounded-lg text-xs font-semibold border transition ${
                    size === s
                      ? "bg-foreground text-background border-foreground"
                      : "bg-background border-border hover:border-foreground"
                  }`}
                >
                  {s.replace("US ", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 px-3">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            className=" mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_rgba(22,163,74,0.5)]"
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>
          <TrustpilotStrip />

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Free Shipping</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Quality Guaranteed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tech specs */}
      <section className="bg-secondary/40 py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Technology</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mt-2">Engineered for Maximum Comfort</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 text-left">
            {[
              { icon: Zap, label: "ZoomX Foam", v: "Elite energy return" },
              { icon: Sparkles, label: "Dual Air Zoom", v: "Responsive cushioning" },
              { icon: Wind, label: "Mesh Upper", v: "Cool & breathable" },
              { icon: Package, label: "Daily Trainer", v: "Run & lifestyle" },
            ].map((s) => (
              <div key={s.label} className="bg-background rounded-xl p-4">
                <s.icon className="w-5 h-5 mb-2 text-green-600" />
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <p className="text-sm font-semibold mt-0.5">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story blocks — alternating image + copy */}
      <section className="py-10 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center mb-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mt-2">Built different. Worn everywhere.</h2>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Every detail of the Nike Vomero Premium was engineered to deliver max comfort and unmistakable style. Here's what makes them special.
          </p>
        </div>

        <div className="container mx-auto px-4 lg:px-8 max-w-5xl space-y-10 lg:space-y-20">
          {STORY_BLOCKS.map((block, i) => (
            <div
              key={i}
              className={`grid lg:grid-cols-2 gap-6 lg:gap-12 items-center ${
                i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="aspect-square sm:aspect-[4/5] rounded-2xl overflow-hidden bg-secondary/30">
                <img src={block.image} alt={block.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div className="px-1">
                <p className="text-[10px] uppercase tracking-[0.3em] text-orange-500 font-semibold">{block.eyebrow}</p>
                <h3 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mt-2 leading-tight">
                  {block.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{block.text}</p>
                <div className="mt-4 flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 bg-secondary/60 rounded-full px-3 py-1">
                    <Check className="w-3 h-3 text-green-600" /> Premium quality
                  </span>
                  <span className="inline-flex items-center gap-1 bg-secondary/60 rounded-full px-3 py-1">
                    <Check className="w-3 h-3 text-green-600" /> True to size
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="container mx-auto px-4 lg:px-8 max-w-5xl mt-10 text-center">
          <ProductPurchaseButton
            onClick={handleBuy}
            className="inline-flex items-center gap-2 bg-green-600 text-white px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs font-semibold hover:bg-green-700 transition"
          >
            <ShoppingBag className="w-4 h-4" /> Get Yours
          </ProductPurchaseButton>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonials</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mt-2">Loved by Runners & Creatives</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,284 reviews</span>
            </div>
          </div>

          {/* UGC photo grid */}
          <div className="mt-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mb-3">From real customers</p>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {UGC_IMAGES.map((src, i) => (
                <div key={i} className="aspect-square rounded-lg overflow-hidden bg-secondary/30">
                  <img src={src} alt={`Customer photo ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 mt-6">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border p-4">
                <div className="flex items-start gap-3">
                  <img src={r.photo} alt={`${r.name}'s pair`} className="w-16 h-16 rounded-xl object-cover shrink-0" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">{r.name}</p>
                      <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                    </div>
                    <p className="text-amber-500 text-xs tracking-tight mt-0.5">★★★★★ <span className="text-[10px] text-muted-foreground ml-1">Verified buyer</span></p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                      "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: <FreeLocalShipping />, d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Don't love them? Send them back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every pair inspected before shipping." },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center mb-4">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Drop</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mt-2">Yours Today</h2>
          <p className="mt-2 text-sm opacity-80">Free local shipping, ships in 24 hours.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            className=" mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </ProductPurchaseButton>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Secure encrypted checkout
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default VomeroPage;
