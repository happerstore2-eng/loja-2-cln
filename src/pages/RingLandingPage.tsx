import { useState, useEffect } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, Gift, ChevronDown } from "lucide-react";
import ringHero from "@/assets/ring/ring-hero-1.jpg";
import ringDetail from "@/assets/ring/ring-detail-1.jpg";
import ringLifestyle from "@/assets/ring/ring-lifestyle-1.jpg";
import ringBogo from "@/assets/ring/ring-bogo.jpg";

const images = [ringHero, ringDetail, ringLifestyle, ringBogo];

const sizes = ["5", "6", "7", "8", "9", "10", "11"];

const reviews = [
  { name: "Sarah M.", rating: 5, text: "Absolutely stunning. The quilted pattern catches light beautifully. My friends think it cost thousands!", date: "2 days ago" },
  { name: "Jessica L.", rating: 5, text: "The BOGO deal was unreal. Kept one and gifted the other — both look incredible. Premium quality.", date: "5 days ago" },
  { name: "Emily R.", rating: 5, text: "I've worn high-end jewelry my whole life. This ring rivals pieces 10x the price. The 18K white gold is flawless.", date: "1 week ago" },
  { name: "Amanda K.", rating: 5, text: "Got compliments within minutes of putting it on. The quilted motif is so elegant and unique.", date: "1 week ago" },
  { name: "Rachel W.", rating: 5, text: "Fast shipping, beautiful packaging, and the ring itself is breathtaking. Already ordered another style!", date: "2 weeks ago" },
];

const faqs = [
  { q: "Is this real 18K white gold?", a: "Yes. Every Panthari Quilted Luxe Ring is crafted from genuine 18K white gold with a rhodium finish for lasting brilliance." },
  { q: "How does the Buy 1 Get 1 Free work?", a: "Simply select your size and add to cart. Your second ring (same or different size) will be added automatically at checkout — completely free." },
  { q: "What if it doesn't fit?", a: "We offer free 30-day returns and exchanges. If the size isn't right, we'll swap it at no cost." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery takes 5-7 business days. Express shipping is available at checkout." },
  { q: "Is the $3,000 compare price real?", a: "The $3,000 reflects comparable quilted 18K white gold rings from luxury maisons. We cut out middlemen and retail markup to offer the same quality at a fraction of the price." },
];

const CountdownTimer = () => {
  const [time, setTime] = useState({ hours: 11, minutes: 47, seconds: 33 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-2 justify-center">
      {[
        { label: "HRS", value: pad(time.hours) },
        { label: "MIN", value: pad(time.minutes) },
        { label: "SEC", value: pad(time.seconds) },
      ].map((t, i) => (
        <div key={i} className="flex flex-col items-center">
          <span className="bg-foreground text-background font-display text-2xl sm:text-3xl px-3 py-1.5 rounded-lg min-w-[56px] text-center">
            {t.value}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-muted-foreground mt-1">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const RingLandingPage = () => {
  const [selectedSize, setSelectedSize] = useState("7");
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky top bar */}
      <div className="bg-foreground text-background text-center py-2.5 text-xs font-bold tracking-widest uppercase sticky top-0 z-50">
        🔥 TODAY ONLY — Buy 1 Get 1 FREE + 95% OFF — Offer Ends At Midnight
      </div>

      {/* Header */}
      <header className="border-b border-border py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <a href="/" className="font-display text-2xl tracking-tight">PANTHARI</a>
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">Fine Jewelry Collection</span>
        </div>
      </header>

      {/* Hero Product Section */}
      <section className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-secondary rounded-2xl overflow-hidden">
              <img
                src={images[selectedImage]}
                alt="Panthari Quilted Luxe Ring"
                className="w-full h-full object-cover"
                width={1024}
                height={1024}
              />
            </div>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === i ? "border-foreground" : "border-transparent hover:border-muted-foreground/30"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" width={256} height={256} />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 font-semibold">Panthari Fine Jewelry</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-3">
                QUILTED LUXE RING
              </h1>
              <p className="text-muted-foreground text-sm">Quilted motif · Small version · 18K White Gold</p>
            </div>

            {/* Price */}
            <div className="bg-secondary rounded-2xl p-6 space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl">$149</span>
                <span className="text-muted-foreground line-through text-lg">$3,000</span>
                <span className="bg-destructive text-destructive-foreground text-xs font-bold px-2.5 py-1 rounded-full">95% OFF</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Gift className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-emerald-600">BUY 1 GET 1 FREE — Second ring ships with your order</span>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">You save $2,851 · Today only</p>
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Offer expires in
              </p>
              <CountdownTimer />
            </div>

            {/* Size Selector */}
            <div>
              <p className="text-xs uppercase tracking-widest font-bold mb-3">Select Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 rounded-xl border-2 text-sm font-semibold transition-all ${
                      selectedSize === size
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button className="w-full bg-foreground text-background py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
              ADD TO CART — $149 (+ Free Ring)
            </button>

            <p className="text-center text-[10px] text-muted-foreground uppercase tracking-wider">
              ⚡ 2,847 people are viewing this right now · 127 sold in the last hour
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: ShieldCheck, label: "Lifetime Warranty" },
                { icon: Truck, label: "Free Shipping" },
                { icon: RotateCcw, label: "30-Day Returns" },
              ].map((badge, i) => (
                <div key={i} className="text-center p-3 bg-secondary rounded-xl">
                  <badge.icon className="w-5 h-5 mx-auto mb-1.5" />
                  <p className="text-[10px] uppercase tracking-wider font-semibold">{badge.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BOGO Banner */}
      <section className="bg-foreground text-background py-12 lg:py-20">
        <div className="container mx-auto px-4 text-center space-y-6">
          <p className="text-[10px] uppercase tracking-[0.3em] font-semibold opacity-60">Limited Time Offer</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-6xl tracking-tight">
            BUY ONE, GET ONE FREE
          </h2>
          <p className="max-w-lg mx-auto text-sm opacity-70 leading-relaxed">
            For a limited time, every Quilted Luxe Ring comes with a complimentary second ring.
            Gift it, stack it, or keep it as a spare. This offer won't last.
          </p>
          <img
            src={ringBogo}
            alt="Buy One Get One Free"
            className="max-w-2xl mx-auto w-full rounded-2xl mt-8"
            loading="lazy"
            width={1920}
            height={800}
          />
        </div>
      </section>

      {/* Product Details */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <img
            src={ringDetail}
            alt="Ring Detail"
            className="rounded-2xl w-full"
            loading="lazy"
            width={1024}
            height={1024}
          />
          <div className="space-y-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-semibold">Craftsmanship</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">THE QUILTED MOTIF</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Inspired by the iconic quilted patterns of haute couture, the Panthari Quilted Luxe Ring
              features a meticulously hand-finished diamond pattern etched into solid 18K white gold.
              Each facet catches and reflects light, creating a mesmerizing play of brilliance that
              elevates any outfit.
            </p>
            <ul className="space-y-3">
              {[
                "Solid 18K White Gold (750/1000 purity)",
                "Hand-polished quilted motif engraving",
                "Rhodium-plated for lasting shine",
                "Hypoallergenic & nickel-free",
                "Comes in luxury presentation box",
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span className="w-1.5 h-1.5 bg-foreground rounded-full shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Social Proof / Reviews */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-foreground text-foreground" />
              ))}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight mb-2">4,892 FIVE-STAR REVIEWS</h2>
            <p className="text-muted-foreground text-sm">Trusted by thousands of jewelry lovers worldwide</p>
          </div>
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
            {reviews.map((review, i) => (
              <div key={i} className="bg-background rounded-2xl p-5 space-y-3">
                <div className="flex gap-0.5">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-foreground text-foreground" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed">"{review.text}"</p>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-wider">
                  <span className="font-bold">{review.name}</span>
                  <span>{review.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lifestyle Image + CTA */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 order-2 md:order-1">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-semibold">Luxury Made Accessible</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">
              WHY PAY $3,000 WHEN YOU CAN HAVE IT FOR $149?
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Traditional luxury brands charge thousands for the name on the box.
              At Panthari, we believe fine jewelry should be accessible without compromising quality.
              Same 18K gold. Same master craftsmanship. A fraction of the price.
            </p>
            <div className="bg-secondary rounded-2xl p-6">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="font-semibold">Luxury Brand</span>
                <span className="line-through text-muted-foreground">$3,000+</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold">Panthari</span>
                <span className="font-display text-2xl">$149</span>
              </div>
              <div className="w-full h-px bg-border my-3" />
              <p className="text-[10px] uppercase tracking-wider text-green-600 font-bold">+ Buy 1 Get 1 Free today</p>
            </div>
            <button className="w-full bg-foreground text-background py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
              CLAIM YOUR 95% DISCOUNT NOW
            </button>
          </div>
          <img
            src={ringLifestyle}
            alt="Quilted Luxe Ring in box"
            className="rounded-2xl w-full order-1 md:order-2"
            loading="lazy"
            width={1024}
            height={1024}
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight text-center mb-10">FREQUENTLY ASKED</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-background rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 pt-0">
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-16 lg:py-24">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] font-semibold opacity-60">Don't miss out</p>
          <h2 className="font-display text-3xl sm:text-5xl tracking-tight">
            $149 + FREE RING
          </h2>
          <p className="text-sm opacity-70 leading-relaxed">
            This exclusive Buy 1 Get 1 Free offer ends tonight at midnight. Once the timer hits zero,
            the price goes back to $3,000. Secure your pair now.
          </p>
          <CountdownTimer />
          <button className="bg-background text-foreground py-4 px-12 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
            SHOP NOW — 95% OFF
          </button>
          <p className="text-[10px] opacity-40 uppercase tracking-wider">
            Free shipping · 30-day returns · Lifetime warranty
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background border-t border-white/10 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="font-display text-lg tracking-tight mb-2">PANTHARI</p>
          <p className="text-[10px] uppercase tracking-widest opacity-40">
            © 2026 Panthari Fine Jewelry. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default RingLandingPage;
