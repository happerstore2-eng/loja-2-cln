import { useState } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, ShoppingBag, Check, Gift } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import bag1 from "@/assets/chanel25black/bag-1.png";
import bag2 from "@/assets/chanel25black/bag-2.png";
import bag3 from "@/assets/chanel25black/bag-3.png";
import bag4 from "@/assets/chanel25black/bag-4.png";
import earrings from "@/assets/chanel25black/earrings.png";
import review1 from "@/assets/chanel25black/review-1.png";
import review2 from "@/assets/chanel25black/review-2.png";
import review3 from "@/assets/chanel25black/review-3.png";
import review4 from "@/assets/chanel25black/review-4.png";
import review5 from "@/assets/chanel25black/review-5.png";
import review6 from "@/assets/chanel25black/review-6.png";
import review7 from "@/assets/chanel25black/review-7.png";
import review8 from "@/assets/chanel25black/review-8.png";
import review9 from "@/assets/chanel25black/review-9.png";
import review10 from "@/assets/chanel25black/review-10.png";

const IMAGES = [bag1, bag2, bag3, bag4];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "Absolutely in love with this mini. The leather feels incredibly soft and the gold chain is stunning —", highlight: "looks identical to the boutique piece." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "I was skeptical at first but the quality blew me away. The stitching is flawless and the CC closure is perfect —", highlight: "got so many compliments already." },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "The earrings were such a sweet surprise! They match the bag beautifully and the whole package felt luxurious —", highlight: "best online purchase this year." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was faster than expected and the packaging was gorgeous. The mini size is so practical for everyday —", highlight: "fits my phone, cards and lipstick." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Honestly cannot believe the price. The hardware is heavy, the lambskin is buttery and the white piping is so chic —", highlight: "feels like a real designer bag." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Wore it to brunch and three strangers asked where I got it. The proportions are perfect and the chain hangs beautifully —", highlight: "instant wardrobe favorite." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "I'm a longtime collector and this exceeded my expectations. The drawstring detail is so well executed —", highlight: "elegant beyond the price tag." },
  { name: "Amelia C.", time: "3 weeks ago", image: review8, text: "Bought one for my sister and one for me. We both adore them. The free earrings made the gift even more special —", highlight: "ordering a second color next." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The bag arrived perfectly wrapped and the dust bag is a beautiful touch. Compact but holds so much —", highlight: "my new everyday carry." },
  { name: "Ella S.", time: "1 month ago", image: review10, text: "Customer service was excellent and the bag is a true statement piece. Worth every single dollar —", highlight: "Panthari did not disappoint." },
];

const PRICE = 189;
const COMPARE_AT = 420;

const faqs = [
  { q: "What materials is the bag made of?", a: "Soft quilted lambskin leather with contrast white piping and polished gold-tone hardware. Fully lined interior." },
  { q: "What are the dimensions?", a: "Mini size: approximately 18 × 18 × 9 cm (7\" × 7\" × 3.5\"). Perfect for everyday essentials." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery 5–7 business days, with tracking included." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-5">
      <div className="flex justify-between items-center gap-4">
        <span className="font-medium">{q}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const Chanel25MiniPage = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);

  const handleBuy = () => {
    document.getElementById("buy-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <div className="bg-foreground text-background text-xs text-center py-2 tracking-widest uppercase">
        Free Worldwide Shipping · Limited Mini Edition
      </div>

      <Header />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-8 lg:py-14 grid lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini" className="w-full h-full object-contain p-4" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-secondary/30 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">CHANEL · Limited Mini Edition</p>
          <h1 className="font-serif text-3xl lg:text-5xl mt-3 leading-tight">Bolsa CHANEL 25 Mini</h1>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-foreground text-foreground" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">(2,847 reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mt-6">
            <span className="text-4xl font-semibold">${PRICE}</span>
            <span className="text-lg text-muted-foreground line-through">${COMPARE_AT}</span>
            <span className="text-xs font-bold uppercase bg-foreground text-background px-2 py-1 rounded">-55%</span>
          </div>

          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
            A miniature interpretation of the iconic quilted bucket silhouette, crafted in soft quilted lambskin
            with crisp white piping, a delicate drawstring CC closure and an interlaced gold-tone chain.
            A statement of timeless elegance — sized for the everyday.
          </p>

          {/* Features */}
          <ul className="space-y-2 mt-6 text-sm">
            {[
              "100% Quilted Lambskin Leather",
              "Polished Gold-Tone Hardware",
              "Adjustable Interlaced Chain Strap",
              "Signature CC Drawstring Closure",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="w-4 h-4" /> {f}
              </li>
            ))}
          </ul>

          {/* Quantity */}
          <div className="mt-8 flex items-center gap-4">
            <span className="text-sm uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10">−</button>
              <span className="w-10 text-center">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-10 h-10">+</button>
            </div>
          </div>

          {/* Free gift block */}
          <div className="mt-6 border-2 border-foreground rounded-2xl p-4 bg-foreground/5 flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="Free CHANEL CC Earrings" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
              </div>
              <p className="font-serif text-lg mt-1 leading-tight">CHANEL CC Crystal Earrings</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                A complimentary pair of signature CHANEL CC earrings — included free with every bag, today only.
              </p>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={handleBuy}
            className="mt-6 w-full bg-foreground text-background py-4 rounded-full uppercase tracking-[0.2em] text-sm font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" /> Buy Now — ${PRICE * qty}
          </button>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-border">
            <div className="text-center">
              <Truck className="w-5 h-5 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Free Shipping</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-5 h-5 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-5 h-5 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Secure Checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* Description block */}
      <section className="bg-secondary/40 py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h2 className="font-serif text-3xl lg:text-4xl mt-3">Crafted for the Everyday Icon</h2>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            Every CHANEL 25 Mini is meticulously assembled in soft lambskin and accented with hand-applied
            white piping. The drawstring opens to reveal a structured interior with a signature interlaced
            chain detail. Compact yet generous — designed to carry your daily essentials with quiet luxury.
          </p>
        </div>
      </section>

      {/* Lifestyle gallery */}
      <section className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-4">
          {[bag3, bag1, bag4].map((src, i) => (
            <div key={i} className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-contain p-4" />
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground text-center">Testimonials</p>
          <h2 className="font-serif text-3xl lg:text-4xl text-center mt-3">What Our Customers Say</h2>
          <p className="text-sm text-muted-foreground text-center mt-3 max-w-md mx-auto">
            Real experiences from women who chose the CHANEL 25 Mini through Panthari.
          </p>
          <div className="grid sm:grid-cols-2 gap-5 mt-10">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                <div className="p-6 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-bold">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{r.name}</p>
                        <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground font-medium">{r.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                  </p>
                </div>
                <div className="w-full aspect-[4/5] overflow-hidden bg-secondary/30">
                  <img
                    src={r.image}
                    alt={`${r.name} wearing the CHANEL 25 Mini`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 py-16 max-w-3xl">
        <h2 className="font-serif text-3xl lg:text-4xl text-center mb-8">Questions</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-16">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-2xl">
          <h2 className="font-serif text-3xl lg:text-4xl">Yours Today — ${PRICE}</h2>
          <p className="mt-3 text-sm opacity-80">Limited mini edition. Once stock is gone, it's gone.</p>
          <button
            onClick={handleBuy}
            className="mt-8 bg-background text-foreground px-10 py-4 rounded-full uppercase tracking-[0.2em] text-sm font-semibold hover:opacity-90 transition"
          >
            Buy Now
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Chanel25MiniPage;
