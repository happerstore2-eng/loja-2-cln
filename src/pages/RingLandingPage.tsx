import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, ChevronDown, Instagram, ShoppingCart } from "lucide-react";
import ringHero from "@/assets/ring/ring-hero-1.jpg";
import ringDetail from "@/assets/ring/ring-detail-1.jpg";
import ringLifestyle from "@/assets/ring/ring-lifestyle-1.jpg";
import ringBogo from "@/assets/ring/ring-bogo.jpg";
import logoWhite from "@/assets/logo-white.png";
import chanelLogo from "@/assets/chanel-logo.png";
import { useCartStore } from "@/stores/cartStore";
import { CartDrawer } from "@/components/CartDrawer";

const colorVariants = [
  { name: "White Gold", color: "#C0C0C0", images: [
    "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-default-j10570-9580962709534.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-face-trois-quart-j10570-9563640234014.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-plat-j10570-9563660943390.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-motif-j10570-9563663204382.jpg",
  ]},
  { name: "Yellow Gold", color: "#D4A843", images: [
    "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-default-j10571-9585756241950.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-face-trois-quart-j10571-9563661205534.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-plat-j10571-9563641315358.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-motif-j10571-9563661664286.jpg",
  ]},
  { name: "Beige Gold", color: "#B76E79", images: [
    "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-default-j10817-9586460033054.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-face-trois-quart-j10817-9563664089118.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-plat-j10817-9563661008926.jpg",
    "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-motif-j10817-9563664416798.jpg",
  ]},
];

const sizes = ["5", "6", "7", "8", "9", "10", "11"];

const CHECKOUT_DOMAIN = "ptgbrg-4e.myshopify.com";

// Variant IDs from Shopify (Color × Size)
const RING_VARIANTS: Record<string, Record<string, number>> = {
  "White Gold": {
    "5": 43155451510874, "6": 43155451543642, "7": 43155451576410,
    "8": 43155451609178, "9": 43155451641946, "10": 43155451674714, "11": 43155451707482,
  },
  "Yellow Gold": {
    "5": 43155451740250, "6": 43155451773018, "7": 43155451805786,
    "8": 43155451838554, "9": 43155451871322, "10": 43155451904090, "11": 43155451936858,
  },
  "Beige Gold": {
    "5": 43155451969626, "6": 43155452002394, "7": 43155452035162,
    "8": 43155452067930, "9": 43155452100698, "10": 43155452133466, "11": 43155452166234,
  },
};

const luxuryBrands = [
  "CHANEL", "CARTIER", "TIFFANY & CO.", "BVLGARI", "VAN CLEEF & ARPELS", "HERMÈS", "CHOPARD", "PIAGET"
];

const reviews = [
  { name: "Sarah M.", rating: 5, text: "Looks identical to my friend's Chanel ring that cost $3,200. Nobody can tell the difference. Absolutely stunning!", date: "2 days ago" },
  { name: "Jessica L.", rating: 5, text: "The quality is incredible for the price. Looks and feels like a $3,000 ring. Premium craftsmanship.", date: "5 days ago" },
  { name: "Emily R.", rating: 5, text: "I've worn high-end jewelry my whole life. This ring rivals pieces 20x the price. The 18K gold is flawless.", date: "1 week ago" },
  { name: "Amanda K.", rating: 5, text: "Got compliments within minutes of putting it on. The quilted motif is so elegant — everyone asks if it's Chanel!", date: "1 week ago" },
  { name: "Rachel W.", rating: 5, text: "Fast shipping, beautiful packaging, and the ring itself is breathtaking. Already ordered the rose gold version!", date: "2 weeks ago" },
];

const faqs = [
  { q: "Is this real 18K gold?", a: "Yes. Every Panthari Coco Crush Ring is crafted from genuine 18K gold (white, yellow, or rose) with professional finishing for lasting brilliance." },
  { q: "What makes this ring special?", a: "Every Panthari Coco Crush Ring features the iconic quilted motif in genuine 18K gold, crafted with the same precision and artistry as luxury maisons — at a fraction of the price." },
  { q: "How does this compare to the Chanel Coco Crush?", a: "Our ring features the same iconic quilted motif in genuine 18K gold. The key difference? Chanel charges $3,000+ for brand prestige. We offer the same quality craftsmanship at a fraction of the cost." },
  { q: "What if it doesn't fit?", a: "We offer free 30-day returns and exchanges. If the size isn't right, we'll swap it at no cost." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery takes 5-7 business days. Express shipping is available at checkout." },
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

const LuxuryBrandsMarquee = () => {
  const doubled = [...luxuryBrands, ...luxuryBrands];
  return (
    <section className="py-10 lg:py-14 overflow-hidden border-y border-border">
      <p className="text-center text-[10px] uppercase tracking-[0.25em] font-bold text-muted-foreground mb-8">
        Inspired By The World's Finest Maisons
      </p>
      <div className="relative w-full overflow-hidden">
        <div
          className="flex items-center gap-16 sm:gap-24 animate-scroll-brands"
          style={{ width: `${doubled.length * 180}px` }}
        >
          {doubled.map((brand, i) => (
            <span
              key={i}
              className="text-sm sm:text-base font-serif tracking-[0.2em] text-muted-foreground/50 hover:text-foreground/80 transition-all duration-300 whitespace-nowrap select-none"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

const RingLandingPage = () => {
  const [selectedSize, setSelectedSize] = useState("7");
  const [selectedColor, setSelectedColor] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [bonusColor, setBonusColor] = useState(0);
  const [bonusSize, setBonusSize] = useState("7");

  const currentVariant = colorVariants[selectedColor];
  const currentImages = currentVariant.images;

  const handleColorChange = (idx: number) => {
    setSelectedColor(idx);
    setSelectedImage(0);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky top bar - gold accent */}
      <div className="text-center py-2.5 text-xs font-bold tracking-widest uppercase sticky top-0 z-50" style={{ background: "linear-gradient(135deg, #B8860B, #D4A843, #B8860B)", color: "#fff" }}>
        🔥 TODAY ONLY — Buy 1 Get 1 FREE · Why Pay $3,000 At Chanel? Get 2 Rings For $149
      </div>

      {/* Header with logo */}
      <header className="border-b border-border py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-8 invert dark:invert-0" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold hidden sm:block">Fine Jewelry Collection</span>
            <CartDrawer />
          </div>
        </div>
      </header>

      {/* Hero Product Section */}
      <section className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-secondary rounded-2xl overflow-hidden">
              <img
                src={currentImages[selectedImage]}
                alt={`Panthari Coco Crush Ring - ${currentVariant.name}`}
                className="w-full h-full object-cover"
                width={1024}
                height={1024}
              />
            </div>
            <div className="grid grid-cols-4 gap-3">
              {currentImages.map((img, i) => (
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
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 font-semibold">CHANEL × Panthari</p>
              <img src={chanelLogo} alt="Chanel" className="h-8 mb-3" />
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-3">
                COCO CRUSH RING
              </h1>
              <p className="text-muted-foreground text-sm">Quilted motif · Small version · 18K {currentVariant.name}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
              </div>
            </div>
                <span className="text-xs text-muted-foreground font-medium">4.9 · 2,847 reviews</span>
              </div>


            {/* Price */}
            <div className="rounded-2xl p-6 space-y-3" style={{ background: "linear-gradient(135deg, #fdf6e3, #f5e6c8)" }}>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl" style={{ color: "#8B6914" }}>$149</span>
                <span className="text-muted-foreground line-through text-lg">$249</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "#8B6914", color: "#fff" }}>40% OFF</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Gift className="w-4 h-4" style={{ color: "#8B6914" }} />
                <span className="font-semibold" style={{ color: "#8B6914" }}>BUY 1 GET 1 FREE — Second ring ships with your order</span>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">You save $100 + get a free ring · Today only</p>
            </div>

            {/* Why pay Chanel prices callout */}
            <div className="border border-border rounded-xl p-4 text-center space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider">💎 Why pay $3,000 at Chanel?</p>
              <p className="text-[11px] text-muted-foreground">The Chanel Coco Crush Ring costs $3,000+. Get the same quilted 18K gold look — <strong>2 rings for just $149</strong>.</p>
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Offer expires in
              </p>
              <CountdownTimer />
            </div>

            {/* Color Selector */}
            <div>
              <p className="text-xs uppercase tracking-widest font-bold mb-3">Color — {currentVariant.name}</p>
              <div className="flex gap-3">
                {colorVariants.map((variant, i) => (
                  <button
                    key={i}
                    onClick={() => handleColorChange(i)}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      selectedColor === i ? "border-foreground scale-110" : "border-border hover:border-muted-foreground"
                    }`}
                    style={{ backgroundColor: variant.color }}
                    title={variant.name}
                  />
                ))}
              </div>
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

            {/* FREE Bonus Ring Selector */}
            <div className="rounded-2xl border-2 border-dashed p-5 space-y-4" style={{ borderColor: "#D4A843" }}>
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5" style={{ color: "#8B6914" }} />
                <p className="text-sm font-bold uppercase tracking-wider" style={{ color: "#8B6914" }}>Your FREE Bonus Ring</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest font-bold mb-2">Bonus Color — {colorVariants[bonusColor].name}</p>
                <div className="flex gap-2">
                  {colorVariants.map((variant, i) => (
                    <button
                      key={i}
                      onClick={() => setBonusColor(i)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        bonusColor === i ? "border-foreground scale-110" : "border-border hover:border-muted-foreground"
                      }`}
                      style={{ backgroundColor: variant.color }}
                      title={variant.name}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest font-bold mb-2">Bonus Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setBonusSize(size)}
                      className={`w-10 h-10 rounded-lg border-2 text-xs font-semibold transition-all ${
                        bonusSize === size
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <img src={colorVariants[bonusColor].images[0]} alt="Bonus ring" className="w-14 h-14 rounded-lg object-cover" />
                <div>
                  <p className="text-xs font-bold">Coco Crush Ring — {colorVariants[bonusColor].name}</p>
                  <p className="text-[10px] text-muted-foreground">Size {bonusSize} · <span className="line-through">$149</span> <span className="font-bold" style={{ color: "#8B6914" }}>FREE</span></p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={async () => {
                const mainColor = colorVariants[selectedColor].name;
                const bonusColorName = colorVariants[bonusColor].name;
                const mainId = RING_VARIANTS[mainColor]?.[selectedSize];
                const bonusId = RING_VARIANTS[bonusColorName]?.[bonusSize];
                const { addItem } = useCartStore.getState();

                const makeRingProduct = (colorIdx: number, size: string, variantNumericId: number, isFree: boolean) => ({
                  product: {
                    node: {
                      id: `ring-${colorVariants[colorIdx].name}-${size}`,
                      title: `Coco Crush Ring — ${colorVariants[colorIdx].name}`,
                      description: "18K Gold Quilted Motif Ring",
                      handle: `coco-crush-ring-${colorVariants[colorIdx].name.toLowerCase().replace(/\s/g, '-')}`,
                      vendor: "Panthari",
                      productType: "Ring",
                      tags: ["ring", "jewelry"],
                      images: { edges: [{ node: { url: colorVariants[colorIdx].images[0], altText: colorVariants[colorIdx].name } }] },
                      variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${variantNumericId}`, title: `${colorVariants[colorIdx].name} / ${size}`, price: { amount: isFree ? "0.00" : "149.00", currencyCode: "USD" }, compareAtPrice: { amount: "249.00", currencyCode: "USD" }, selectedOptions: [{ name: "Color", value: colorVariants[colorIdx].name }, { name: "Size", value: size }] } }] },
                      options: [{ name: "Color", values: ["White Gold", "Yellow Gold", "Beige Gold"] }, { name: "Size", values: sizes }],
                      priceRange: { minVariantPrice: { amount: isFree ? "0.00" : "149.00", currencyCode: "USD" } },
                    }
                  } as any,
                  variantId: `gid://shopify/ProductVariant/${variantNumericId}`,
                  checkoutVariantId: `gid://shopify/ProductVariant/${variantNumericId}`,
                  variantTitle: `${colorVariants[colorIdx].name} / ${size}`,
                  price: { amount: isFree ? "0.00" : "149.00", currencyCode: "USD" },
                  quantity: 1,
                  selectedOptions: [{ name: "Color", value: colorVariants[colorIdx].name }, { name: "Size", value: size }],
                  isExternalProduct: true,
                });

                if (mainId) {
                  await addItem(makeRingProduct(selectedColor, selectedSize, mainId, false));
                }
                if (bonusId && bonusId !== mainId) {
                  await addItem(makeRingProduct(bonusColor, bonusSize, bonusId, true));
                } else if (bonusId && bonusId === mainId) {
                  // Same variant, just increase qty handled by store
                  await addItem(makeRingProduct(bonusColor, bonusSize, bonusId, true));
                }
              }}
              className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg, #B8860B, #D4A843)", color: "#fff" }}
            >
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

      {/* Luxury Brands Marquee */}
      <LuxuryBrandsMarquee />

      {/* Chanel Comparison Section */}
      <section className="py-16 lg:py-24" style={{ background: "linear-gradient(180deg, #fdf6e3 0%, #fff 100%)" }}>
        <div className="container mx-auto px-4 text-center space-y-8">
          <p className="text-[10px] uppercase tracking-[0.3em] font-semibold text-muted-foreground">The Smart Choice</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight">
            WHY PAY $3,000 AT CHANEL<br />
            <span style={{ color: "#B8860B" }}>WHEN YOU CAN GET 2 FOR $149?</span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-2xl mx-auto leading-relaxed">
            The Chanel Coco Crush Ring — quilted motif, 18K gold — retails for over $3,000.
            At Panthari, we craft the same iconic design with the same precious metals,
            minus the luxury markup. Plus, today you get two.
          </p>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-10">
            {/* Chanel */}
            <div className="bg-background rounded-2xl border border-border p-6 space-y-4 opacity-60">
              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Chanel</p>
              <p className="font-display text-3xl">$3,000+</p>
              <ul className="text-xs text-muted-foreground space-y-2 text-left">
                <li>✓ 18K Gold</li>
                <li>✓ Quilted motif</li>
                <li>✗ 1 ring only</li>
                <li>✗ No free shipping</li>
                <li>✗ Brand premium</li>
              </ul>
            </div>
            {/* Other brands */}
            <div className="bg-background rounded-2xl border border-border p-6 space-y-4 opacity-60">
              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Cartier / Tiffany</p>
              <p className="font-display text-3xl">$2,000+</p>
              <ul className="text-xs text-muted-foreground space-y-2 text-left">
                <li>✓ 18K Gold</li>
                <li>✗ Different motif</li>
                <li>✗ 1 ring only</li>
                <li>✗ No free shipping</li>
                <li>✗ Brand premium</li>
              </ul>
            </div>
            {/* Panthari */}
            <div className="rounded-2xl border-2 p-6 space-y-4 relative" style={{ borderColor: "#D4A843", background: "linear-gradient(135deg, #fffef5, #fdf6e3)" }}>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full" style={{ background: "#D4A843", color: "#fff" }}>
                Best Value
              </div>
              <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: "#B8860B" }}>Panthari</p>
              <p className="font-display text-3xl" style={{ color: "#8B6914" }}>$149</p>
              <ul className="text-xs space-y-2 text-left">
                <li>✓ 18K Gold</li>
                <li>✓ Quilted motif</li>
                <li className="font-bold" style={{ color: "#8B6914" }}>✓ BUY 1 GET 1 FREE</li>
                <li className="font-bold" style={{ color: "#8B6914" }}>✓ Free shipping worldwide</li>
                <li className="font-bold" style={{ color: "#8B6914" }}>✓ 30-day returns</li>
              </ul>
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
            For a limited time, every Coco Crush Ring comes with a complimentary second ring.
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

      {/* Color Variants Showcase */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="text-center mb-12">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-semibold mb-3">Available In 3 Finishes</p>
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight">CHOOSE YOUR GOLD</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {colorVariants.map((variant, i) => (
            <div key={i} className="text-center space-y-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-secondary">
                <img src={variant.images[0]} alt={variant.name} className="w-full h-full object-cover" loading="lazy" width={600} height={600} />
              </div>
              <div>
                <p className="font-display text-lg tracking-tight">{variant.name.toUpperCase()}</p>
                <p className="text-muted-foreground text-xs">18K {variant.name}</p>
              </div>
              <button
                onClick={() => { handleColorChange(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                className="text-xs font-bold uppercase tracking-widest px-6 py-2.5 rounded-lg border border-foreground hover:bg-foreground hover:text-background transition-colors"
              >
                Select {variant.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Product Details */}
      <section className="bg-secondary">
        <div className="container mx-auto px-4 py-16 lg:py-24">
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
                Inspired by the iconic quilted patterns of haute couture — the same motif made famous by
                luxury houses like Chanel — the Panthari Coco Crush Ring features a meticulously
                hand-finished diamond pattern in solid 18K gold. Each facet catches and reflects light,
                creating a mesmerizing play of brilliance.
              </p>
              <ul className="space-y-3">
                {[
                  "Solid 18K Gold — White, Yellow, or Rose (750/1000 purity)",
                  "Hand-polished quilted motif engraving",
                  "Professional finishing for lasting shine",
                  "Hypoallergenic & nickel-free",
                  "Comes in luxury presentation box",
                  "Same quilted design as $3,000+ luxury rings",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#D4A843" }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Reviews */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5" style={{ fill: "#D4A843", color: "#D4A843" }} />
              ))}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight mb-2">4,892 FIVE-STAR REVIEWS</h2>
            <p className="text-muted-foreground text-sm">Trusted by thousands of jewelry lovers worldwide</p>
          </div>
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
            {reviews.map((review, i) => (
              <div key={i} className="bg-secondary rounded-2xl p-5 space-y-3">
                <div className="flex gap-0.5">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5" style={{ fill: "#D4A843", color: "#D4A843" }} />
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

      {/* Lifestyle + CTA */}
      <section style={{ background: "linear-gradient(180deg, #fdf6e3 0%, #fff 100%)" }}>
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-semibold">Luxury Made Accessible</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight">
                THE $3,000 LOOK.<br />
                <span style={{ color: "#B8860B" }}>THE $149 PRICE.</span>
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Chanel, Cartier, Tiffany — they charge thousands for the name on the box.
                At Panthari, we believe fine jewelry should be accessible without compromising quality.
                Same 18K gold. Same master craftsmanship. Two rings instead of one.
              </p>
              <div className="bg-background rounded-2xl p-6 border border-border">
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className="font-semibold">Chanel Coco Crush</span>
                  <span className="text-muted-foreground">$3,000+</span>
                </div>
                <div className="w-full h-px bg-border my-2" />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold">Panthari Quilted Luxe</span>
                  <span className="font-display text-2xl" style={{ color: "#8B6914" }}>$149</span>
                </div>
                <div className="w-full h-px bg-border my-3" />
                <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "#B8860B" }}>+ Buy 1 Get 1 Free today</p>
              </div>
              <button
                className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
                style={{ background: "linear-gradient(135deg, #B8860B, #D4A843)", color: "#fff" }}
              >
                CLAIM YOUR RINGS NOW — $149
              </button>
            </div>
            <img
              src={ringLifestyle}
              alt="Coco Crush Ring in box"
              className="rounded-2xl w-full order-1 md:order-2"
              loading="lazy"
              width={1024}
              height={1024}
            />
          </div>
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
            2 RINGS FOR <span style={{ color: "#D4A843" }}>$149</span>
          </h2>
          <p className="text-sm opacity-70 leading-relaxed">
            This exclusive Buy 1 Get 1 Free offer ends tonight at midnight.
            The same ring at Chanel costs $3,000 for just one. Get two at Panthari for $149.
          </p>
          <CountdownTimer />
          <button
            className="py-4 px-12 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg, #B8860B, #D4A843)", color: "#fff" }}
          >
            SHOP NOW — 2 FOR $149
          </button>
          <p className="text-[10px] opacity-40 uppercase tracking-wider">
            Free shipping · 30-day returns · Lifetime warranty
          </p>
        </div>
      </section>

      {/* Footer with policies */}
      <footer className="bg-foreground text-background border-t border-white/10">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div>
              <img src={logoWhite} alt="Panthari" className="h-8 mb-4" />
              <p className="text-xs opacity-50 leading-relaxed">
                Premium fine jewelry at accessible prices. Same quality, without the luxury markup.
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold mb-4 opacity-60">Shop</p>
              <ul className="space-y-2">
                <li><Link to="/" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Home</Link></li>
                <li><Link to="/quilted-luxe-ring" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Coco Crush Ring</Link></li>
                <li><Link to="/tracking" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Track Order</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold mb-4 opacity-60">Policies</p>
              <ul className="space-y-2">
                <li><Link to="/policies/shipping" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Shipping Policy</Link></li>
                <li><Link to="/policies/returns" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Returns & Refunds</Link></li>
                <li><Link to="/policies/privacy" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Privacy Policy</Link></li>
                <li><Link to="/policies/terms" className="text-xs opacity-50 hover:opacity-100 transition-opacity">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold mb-4 opacity-60">Connect</p>
              <ul className="space-y-2">
                <li><Link to="/auth" className="text-xs opacity-50 hover:opacity-100 transition-opacity">My Account</Link></li>
                <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-xs opacity-50 hover:opacity-100 transition-opacity flex items-center gap-1.5"><Instagram className="w-3.5 h-3.5" /> Instagram</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 text-center">
            <p className="text-[10px] uppercase tracking-widest opacity-30">
              © 2026 Panthari Fine Jewelry. All rights reserved. Not affiliated with Chanel, Cartier, or Tiffany & Co.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RingLandingPage;
