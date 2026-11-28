import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect } from "react";
import { useGeoCountry } from "@/hooks/useGeoCountry";
import { formatTierDisplay } from "@/lib/geoPriceTiers";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Sparkles, Zap, Package, Award, Timer } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LowStockBadge } from "@/components/LowStockBadge";

import productBox from "@/assets/qimgo/product-box.png";
import productSplash from "@/assets/qimgo/product-splash.png";
import hero1 from "@/assets/qimgo/hero-1.jpg";
import hero3 from "@/assets/qimgo/hero-3.jpg";
import hero4 from "@/assets/qimgo/hero-4.jpg";
import modelFemale from "@/assets/qimgo/model-female.png";
import modelMale from "@/assets/qimgo/model-male.png";
import beforeAfter1 from "@/assets/qimgo/before-after-1.png";
import beforeAfter2 from "@/assets/qimgo/before-after-2.png";
import beforeAfter3 from "@/assets/qimgo/before-after-3.png";
import beforeAfter4 from "@/assets/qimgo/before-after-4.png";
import beforeAfter5 from "@/assets/qimgo/before-after-5.png";
import cartProduct from "@/assets/qimgo/cart-product.png";

const BRAND = "KIRARI";

const PRODUCT = {
  handle: "kirari-whitening-strips",
  title: `${BRAND} Purple Whitening Strips`,
  price: 59,
  compareAt: 118,
  images: [productBox, hero1, productSplash, hero3, hero4, modelFemale, modelMale],
  variants: [
    { id: "kirari-14strips", title: "14 Strips (7 Sessions)", strips: 14, price: 59, compareAt: 118, savings: 0, checkoutVariantId: 43206583615578 },
    { id: "kirari-28strips", title: "28 Strips (14 Sessions)", strips: 28, price: 89, compareAt: 236, savings: 29, checkoutVariantId: 43206583648346 },
    { id: "kirari-42strips", title: "42 Strips (21 Sessions) ★ Best Seller", strips: 42, price: 99, compareAt: 354, savings: 78, checkoutVariantId: 43206583681114 },
  ],
};

const useCountdown = () => {
  const [time, setTime] = useState({ h: 2, m: 47, s: 33 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 2, m: 47, s: 33 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-350 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`${title} - ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronRight className="w-4 h-4" />
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/75 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
        {images.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-foreground scale-110" : "bg-foreground/25"}`} />
        ))}
      </div>
    </div>
  );
};

const StarRow = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
    <span className="text-sm text-muted-foreground font-medium">{rating} ({count})</span>
  </div>
);

const KirariPage = () => {
  const [selectedVariant, setSelectedVariant] = useState("kirari-14strips");
  const [loading, setLoading] = useState(false);
  const country = useGeoCountry();
  const money = (amount: number, base = amount) => formatTierDisplay(amount, country, base) ?? `$${amount}`;
  const addItem = useCartStore((s) => s.addItem);
  const countdown = useCountdown();

  const selectedProduct = PRODUCT.variants.find(v => v.id === selectedVariant)!;
  const discount = Math.round(((selectedProduct.compareAt - selectedProduct.price) / selectedProduct.compareAt) * 100);

  const handleAddToCart = async () => {
    if (!selectedVariant || !selectedProduct) return;
    setLoading(true);
    const shopifyFormat = {
      node: {
        id: `gid://external/${PRODUCT.handle}`,
        title: PRODUCT.title, description: "", handle: PRODUCT.handle,
        vendor: BRAND, productType: "Whitening", tags: ["kirari", "whitening"],
        priceRange: { minVariantPrice: { amount: String(selectedProduct.price), currencyCode: "USD" } },
        images: { edges: [{ node: { url: cartProduct, altText: PRODUCT.title } }] },
        variants: { edges: PRODUCT.variants.map(v => ({ node: { id: `gid://shopify/ProductVariant/${v.id}`, title: v.title, price: { amount: String(v.price), currencyCode: "USD" }, compareAtPrice: { amount: String(v.compareAt), currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Pack", value: v.title }] } })) },
        options: [{ name: "Pack", values: PRODUCT.variants.map(v => v.title) }],
      },
    };
    await addItem({
      product: shopifyFormat, variantId: `gid://shopify/ProductVariant/${selectedProduct.id}`,
      checkoutVariantId: `gid://shopify/ProductVariant/${selectedProduct.checkoutVariantId}`,
      variantTitle: selectedProduct.title, price: { amount: String(selectedProduct.price), currencyCode: "USD" },
      quantity: 1, selectedOptions: [{ name: "Pack", value: selectedProduct.title }], isExternalProduct: true,
    });
    // toast removed: ("Added to cart", { description: `${BRAND}`, position: "top-center" });
    setLoading(false);
  };

  const reviews = [
    { name: "Mia T.", text: "After just one week, my friends asked if I got my teeth whitened! Coffee stains were my biggest concern but they're visibly lighter now. Truly amazing.", date: "March 2026", verified: true, image: beforeAfter1 },
    { name: "Kevin S.", text: "Smoker stains were my issue — after 2 weeks, huge improvement. Zero pain. Wish I'd started sooner. The 42-strip pack was the right call.", date: "February 2026", verified: true, image: beforeAfter2 },
    { name: "Ashley M.", text: "Love that it's peroxide-free. I have sensitive teeth and felt zero discomfort. Just 30 minutes and done. It's part of my daily routine now.", date: "March 2026", verified: true, image: beforeAfter3 },
    { name: "Daniel K.", text: "Got the 42-strip pack — totally worth it. Saw results after the first pack, even whiter by the second. Great value. Already recommended to friends.", date: "January 2026", verified: true, image: beforeAfter4 },
    { name: "Sakura H.", text: "Used these before my wedding. The photos turned out incredible! Guests complimented my smile all night. So glad I started in time.", date: "February 2026", verified: true, image: beforeAfter5 },
    { name: "Ryan W.", text: "The purple color correction is fascinating. You can see the yellowing neutralize on contact. Science is cool.", date: "March 2026", verified: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        {/* Urgency banner */}
        <div className="bg-purple-600 text-white text-center py-2.5 px-4">
          <p className="text-xs font-bold flex items-center justify-center gap-2">
            <Timer className="w-3.5 h-3.5" />
            <span>Sale ends in: {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
            <span className="mx-1">·</span>
            <span>Up to 72% OFF</span>
          </p>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {/* Hero Product */}
          <div className="mt-5 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
                <ProductImageCarousel images={PRODUCT.images} title={PRODUCT.title} />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <div>
                  <p className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em] mb-1">{BRAND}</p>
                  <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">
                    Purple Instant<br />Whitening Strips
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">PAP + Color Correction · 42 Strips</p>
                </div>

                <StarRow rating="4.9" count="3,847 reviews" />

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{money(selectedProduct.price)}</span>
                  <span className="text-base text-muted-foreground line-through">{money(selectedProduct.compareAt, selectedProduct.price)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                {selectedProduct.savings > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Bundle & save {money(selectedProduct.savings, selectedProduct.price)}!
                  </div>
                )}

                {/* Trust badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { icon: <Truck className="w-3 h-3" />, text: "Free Shipping" },
                    { icon: <Clock className="w-3 h-3" />, text: "Results in 30 min" },
                    { icon: <ShieldCheck className="w-3 h-3" />, text: "Peroxide-Free" },
                    { icon: <Award className="w-3 h-3" />, text: "30-Day Guarantee" },
                  ].map((b, i) => (
                    <span key={i} className="flex items-center gap-1 bg-secondary px-2.5 py-1.5 rounded-full font-medium">{b.icon} {b.text}</span>
                  ))}
                </div>

                {/* Variant selection */}
                <div className="space-y-2.5 mt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block">Select Your Pack</label>
                  {PRODUCT.variants.map((v) => {
                    const vDiscount = Math.round(((v.compareAt - v.price) / v.compareAt) * 100);
                    const isBest = v.id === "kirari-42strips";
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v.id)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all text-left relative overflow-hidden ${
                          selectedVariant === v.id
                            ? "border-purple-600 bg-purple-50 shadow-[0_0_0_1px_rgba(147,51,234,0.3)]"
                            : "border-border hover:border-purple-300"
                        }`}
                      >
                        {isBest && (
                          <span className="absolute top-0 right-0 bg-purple-600 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-bl-xl">Best Seller</span>
                        )}
                        <div>
                          <p className="text-sm font-bold">{v.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{vDiscount}% OFF{v.savings > 0 ? ` · Save ${money(v.savings, v.price)}` : ""}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-extrabold">{money(v.price)}</p>
                          <p className="text-[11px] text-muted-foreground line-through">{money(v.compareAt, v.price)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <ProductPurchaseButton showBenefits
                  onClick={handleAddToCart}
                  disabled={!selectedVariant || loading}
                  className=" w-full h-[56px] rounded-2xl font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(147,51,234,0.3)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(147,51,234,0.25)]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Zap className="w-4 h-4" />
                      Add to Cart
                    </>
                  )}
                </ProductPurchaseButton>

                <LowStockBadge seed1={42} seed2={7} />

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-2 border-t border-border">
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Fast Shipping</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Next-Day Delivery</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Money-Back Guarantee</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social proof bar */}
          <div className="flex items-center justify-center gap-6 py-5 border-y border-border text-center">
            {[
              { num: "50,000+", label: "Units Sold" },
              { num: "4.9★", label: "Avg Rating" },
              { num: "98%", label: "Satisfaction" },
              { num: "#1", label: "Best Seller" },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-lg font-extrabold">{s.num}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Science section */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">THE SCIENCE</span>
              <h2 className="text-2xl font-extrabold mt-1">Why Does It Work?</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                A unique dual-action formula combining two technologies. No peroxide, no LED devices needed.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: "💜", title: "Purple Color Correction", desc: "Based on color theory, the purple formula visually neutralizes yellow tones on contact. Same principle as purple shampoo used by stylists on blonde hair.", color: "bg-purple-50" },
                { icon: "🔬", title: "PAP Whitening", desc: "While the surface purple works, PAP (Phthalimidoperoxycaproic Acid) oxidizes deep stain compounds from within. A dual approach to discoloration.", color: "bg-blue-50" },
                { icon: "📦", title: "42 Strips / 21 Sessions", desc: "One pack gives you 21 full sessions — enough for a complete course plus maintenance. Just 30 minutes a day for your brightest smile.", color: "bg-green-50" },
              ].map((s, i) => (
                <div key={i} className={`${s.color} rounded-3xl p-6 text-center`}>
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <h3 className="font-bold text-base mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How to use */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">HOW TO USE</span>
              <h2 className="text-2xl font-extrabold mt-1">3 Simple Steps</h2>
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              {[
                { step: "01", title: "Apply", desc: "Place strips on your teeth", icon: "✋" },
                { step: "02", title: "Wait 30 min", desc: "Go about your day", icon: "⏱️" },
                { step: "03", title: "Remove", desc: "Peel off and rinse", icon: "✨" },
              ].map((s, i) => (
                <div key={i} className="text-center bg-secondary rounded-2xl p-4">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center mx-auto mb-2 text-xs font-bold">{s.step}</div>
                  <p className="font-bold text-sm mb-1">{s.title}</p>
                  <p className="text-[11px] text-muted-foreground leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Model strip */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              <div className="rounded-3xl overflow-hidden">
                <img src={modelFemale} alt="Model using strips" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden">
                <img src={modelMale} alt="Model using strips" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">{BRAND} vs Others</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-600 text-white">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">{BRAND}</th>
                    <th className="p-3 font-bold text-xs text-white/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Peroxide-Free", true, false],
                    ["Purple Color Correction", true, false],
                    ["PAP Formula", true, false],
                    ["Results in 30 min", true, false],
                    ["Enamel Safe", true, "△"],
                    ["42 Strips Included", true, "14~"],
                    ["Price", `From ${money(59)}`, "$80+"],
                  ].map(([label, us, them], i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-secondary/50" : ""}>
                      <td className="p-3 text-xs font-medium">{label as string}</td>
                      <td className="p-3 text-center">
                        {us === true ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <span className="text-xs font-bold">{us as string}</span>}
                      </td>
                      <td className="p-3 text-center text-muted-foreground">
                        {them === false ? <span className="text-red-400 text-xs">✕</span> : <span className="text-xs">{them as string}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Reviews */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">REVIEWS</span>
              <h2 className="text-2xl font-extrabold mt-1">What Our Customers Say</h2>
              <div className="flex justify-center mt-2"><StarRow rating="4.9" count="3,847 reviews" /></div>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden">
                  {r.image && (
                    <img src={r.image} alt={`${r.name} before & after`} className="w-full h-32 object-cover" loading="lazy" />
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-0.5 mb-2">
                      {[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                    </div>
                    <p className="text-[13px] leading-relaxed mb-3">{r.text}</p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-bold">{r.name}</span>
                      <span>{r.date}</span>
                    </div>
                    {r.verified && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <Check className="w-3 h-3 text-green-500" />
                        <span className="text-[10px] text-muted-foreground">Verified Purchase</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">FAQ</span>
              <h2 className="text-2xl font-extrabold mt-1">Frequently Asked Questions</h2>
            </div>
            <div className="max-w-lg mx-auto space-y-3">
              {[
                { q: "Is it safe for sensitive teeth?", a: "Yes. Our peroxide-free PAP formula is specifically designed for sensitive teeth. No pain, no discomfort." },
                { q: "How quickly will I see results?", a: "Most customers notice a difference after the very first use. For optimal results, we recommend consistent use for 2–3 weeks." },
                { q: "How often should I use them?", a: "Daily for the first 2 weeks, then 2–3 times per week for maintenance." },
                { q: "How long does each session take?", a: "Just 30 minutes. Apply the strips and go about your day — scroll your phone, cook, or relax." },
                { q: "Is there a money-back guarantee?", a: "Absolutely. We offer a 30-day money-back guarantee. If you're not satisfied, we'll refund you in full." },
              ].map((faq, i) => (
                <details key={i} className="group border border-border rounded-2xl overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                    {faq.q}
                    <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0" />
                  </summary>
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="py-10 border-t border-border text-center">
            <div className="bg-purple-50 rounded-3xl p-8 max-w-md mx-auto">
              <Package className="w-10 h-10 text-purple-600 mx-auto mb-3" />
              <h2 className="text-xl font-extrabold mb-1">Start Your Whitening Journey</h2>
              <p className="text-sm text-muted-foreground mb-4">Free Shipping · Fast Delivery · 30-Day Guarantee</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-purple-600 text-white font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:bg-purple-700 hover:shadow-[0_22px_45px_rgba(147,51,234,0.3)] transition-all shadow-[0_16px_35px_rgba(147,51,234,0.25)] gap-2"
              >
                <Zap className="w-4 h-4" />
                Shop Now
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default KirariPage;
