import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { useEffect, useRef, useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { PreBlackFridayHero } from "@/components/PreBlackFridayHero";
import { fetchAdminProductsAll, type AdminProduct } from "@/lib/adminProducts";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Star, ChevronLeft, ChevronRight, Truck, ShieldCheck, RotateCcw, Sparkles, ShoppingBag, Lock, Gift, Loader2 } from "lucide-react";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { type LuxuryProductKey } from "@/lib/luxuryCheckout";
import { DEFAULT_BAG_IMAGE_CLASS, CHANEL_ZOOM, LV_BOULOGNE_ZOOM, COACH_ZOOM, BAG_SURFACE, BAG_IMAGE_BLEND, applyAdminOverrides, homeVisibleAdminProducts } from "@/lib/luxuryBagsCatalog";
import { homeBagCardImage } from "@/lib/catalogImages";
import { findPublishedProduct } from "@/lib/publishedProduct";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryBrandsMarquee } from "@/components/LuxuryBrandsMarquee";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";




import hero from "@/assets/luxe-bag/hero-editorial.jpg";
import bagBlack from "@/assets/luxe-bag/bag-black.jpg";
import bagTan from "@/assets/luxe-bag/bag-tan.jpg";
import bagIvory from "@/assets/luxe-bag/bag-ivory.jpg";
import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";
import ugc1 from "@/assets/luxe-bag/ugc-1.jpg";
import ugc2 from "@/assets/luxe-bag/ugc-2.jpg";
import ugc3 from "@/assets/luxe-bag/ugc-3.jpg";
import ugc4 from "@/assets/luxe-bag/ugc-4.jpg";
import ugc5 from "@/assets/luxe-bag/ugc-5.jpg";
import ugc6 from "@/assets/luxe-bag/ugc-6.jpg";
import chanelBag from "@/assets/chanel25black/image-223.png.asset.json";
import chanelWhiteBag from "@/assets/chanel25white/bag-main.png.asset.json";
import chanelSilverBag from "@/assets/chanel25silver/bag-main.png.asset.json";
import chanelBurgundyBag from "@/assets/chanel25burgundy/bag-main.png.asset.json";
import chanelKitBag from "@/assets/chanel25black/bag-hero-new.png.asset.json";

import lvBag from "@/assets/lv-neverfull/bag-main.png.asset.json";
import lvNoirBag from "@/assets/lv-neverfull-noir/bag-main.png.asset.json";
import coachBag from "@/assets/coach-tabby/bag-main-grey.jpg";
import tabby26Main from "@/assets/coach-tabby-26/img-266.png.asset.json";
import lvBoulogneBag from "@/assets/lv-boulogne/bag-main.png.asset.json";
import trustpilotBanner from "@/assets/trustpilot-panthari.png.asset.json";
import bannerGift from "@/assets/panthari-banners/banner-gift.png.asset.json";
import bannerIconic from "@/assets/panthari-banners/banner-iconic.png.asset.json";
import yslHero from "@/assets/ysl-heels-bag/hero.png.asset.json";


/* ============================ CATEGORY TILES ============================ */
const CATEGORIES: { name: string; productName: string; image: string; href: string; key: LuxuryProductKey; price: number; compare: number }[] = [
  { name: "Handbags", productName: "Chanel 25 Mini", image: chanelBag.url, href: "/ch-25-cart", key: "chanel-25-mini-kit", price: 349, compare: 6900 },
  { name: "Totes", productName: "Louis Vuitton Neverfull GM · Beige", image: lvBag.url, href: "/lv-nf-gm", key: "lv-neverfull-gm", price: 330, compare: 1100 },
  { name: "Shoulder", productName: "Louis Vuitton Monogram Boulogne", image: lvBoulogneBag.url, href: "/lv-blg", key: "lv-boulogne", price: 310, compare: 1875 },
  { name: "Clutches", productName: "Chanel 25 Mini", image: bagBlack, href: "/ch-25-cart", key: "chanel-25-mini-kit", price: 349, compare: 6900 },

];

/* ============================ FEATURED BAGS ============================ */
const BAGS: { name: string; brand: string; tag: string; price: number; compare: number; image: string; href: string; key: LuxuryProductKey; contain?: boolean; imageClass?: string }[] = [
  { name: "Chanel 25 Mini - Black", brand: "Chanel", tag: "New In", price: 349, compare: 6900, image: chanelBag.url, href: "/ch-25-cart", key: "chanel-25-mini-kit", contain: true, imageClass: CHANEL_ZOOM },
  { name: "Chanel 25 Mini · White", brand: "Chanel", tag: "New In", price: 349, compare: 6900, image: chanelWhiteBag.url, href: "/ch-25-wht", key: "chanel-25-mini-white-kit", contain: true, imageClass: CHANEL_ZOOM },
  { name: "Chanel 25 Mini · Silver", brand: "Chanel", tag: "New In", price: 349, compare: 6900, image: chanelSilverBag.url, href: "/ch-25-slv", key: "chanel-25-mini-silver-kit", contain: true, imageClass: CHANEL_ZOOM },
  { name: "Chanel 25 Mini · Burgundy", brand: "Chanel", tag: "New In", price: 349, compare: 6900, image: chanelBurgundyBag.url, href: "/ch-25-brg", key: "chanel-25-mini-burgundy-kit", contain: true, imageClass: CHANEL_ZOOM },
  { name: "Louis Vuitton Neverfull GM · Beige", brand: "Louis Vuitton", tag: "New In", price: 330, compare: 1100, image: lvBag.url, href: "/lv-nf-gm", key: "lv-neverfull-gm", contain: true },
  { name: "Louis Vuitton Neverfull MM · Noir Empreinte", brand: "Louis Vuitton", tag: "New In", price: 400, compare: 3800, image: lvNoirBag.url, href: "/lv-nf-nr", key: "lv-neverfull-noir", contain: true },
  { name: "Louis Vuitton Monogram Boulogne", brand: "Louis Vuitton", tag: "New In", price: 310, compare: 1875, image: lvBoulogneBag.url, href: "/lv-blg", key: "lv-boulogne", contain: true, imageClass: LV_BOULOGNE_ZOOM },
  { name: "Coach Tabby Shoulder 20", brand: "Coach", tag: "Bestseller", price: 155, compare: 349, image: coachBag, href: "/co-tb-20", key: "coach-tabby-20", contain: true, imageClass: COACH_ZOOM },
  { name: "Coach Tabby 26 + Cherry Keychain Gift", brand: "Coach", tag: "New In", price: 340, compare: 690, image: tabby26Main.url, href: "/w/sh-26-brn", key: "coach-tabby-26-brown" as LuxuryProductKey, contain: true },
];

/* ============================ SECURE CHECKOUT BUTTON ============================ */
const CheckoutButton = ({
  productKey,
  href,
  className = "",
  label = "Secure Checkout",
}: {
  productKey: LuxuryProductKey;
  href?: string;
  className?: string;
  label?: string;
}) => {
  const navigate = useNavigate();
  const target = href ?? "/";
  void productKey;
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(target);
  };
  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 bg-[#049006] text-white text-[10px] uppercase tracking-[0.25em] px-4 py-3 hover:bg-[#037504] transition ${className}`}
    >
      <Lock className="w-3.5 h-3.5" />
      {label}
    </button>
  );
};

/* ============================ ADD TO CART BUTTON ============================ */
const AddToCartButton = ({
  bag,
  className = "",
}: {
  bag: { key: LuxuryProductKey; name: string; image: string; price: number; compare: number };
  className?: string;
}) => {
  const addItem = useLuxuryCart((s) => s.addItem);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({
          key: bag.key,
          name: bag.name,
          image: bag.image,
          price: bag.price,
          compare: bag.compare,
        });
      }}
      className={`inline-flex items-center justify-center gap-2 bg-black text-white text-[10px] uppercase tracking-[0.25em] px-4 py-3 hover:bg-neutral-800 transition ${className}`}
    >
      <ShoppingBag className="w-3.5 h-3.5" />
      Add to Cart
    </button>
  );
};



/* ============================ UGC TESTIMONIAL CAROUSEL ============================ */
const UGC = [
  { img: ugc1, name: "Emily R.", city: "Verified Buyer", text: "The finish is impeccable. Better than bags I've paid ten times more for." },
  { img: ugc2, name: "Sophia M.", city: "Verified Buyer", text: "I take mine everywhere. It has aged so gracefully." },
  { img: ugc3, name: "Isabella G.", city: "Verified Buyer", text: "Elegant, understated, and beautifully made. Obsessed." },
  { img: ugc4, name: "Chloe D.", city: "Verified Buyer", text: "Perfect proportions, gorgeous leather. Feels like a real investment piece." },
  { img: ugc5, name: "Ava L.", city: "Verified Buyer", text: "Wore my clutch to a wedding — I got compliments all night." },
  { img: ugc6, name: "Mia P.", city: "Verified Buyer", text: "The tote fits everything and still looks refined at the office." },
];

const UgcCarousel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div
        ref={ref}
        className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-6 lg:-mx-10 px-6 lg:px-10 pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {UGC.map((u, i) => (
          <figure
            key={i}
            className="snap-start shrink-0 w-[75%] sm:w-[45%] md:w-[32%] lg:w-[24%] bg-neutral-100"
          >
            <div className="aspect-[4/5] overflow-hidden">
              <img src={u.img} alt={u.name} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <figcaption className="p-4">
              <div className="flex mb-2">{[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-black text-black" />)}</div>
              <p className="text-xs leading-relaxed mb-3">"{u.text}"</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">{u.name} · {u.city}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-6">
        <button onClick={() => scroll(-1)} className="w-10 h-10 border border-black flex items-center justify-center hover:bg-black hover:text-white transition" aria-label="Previous"><ChevronLeft className="w-4 h-4" /></button>
        <button onClick={() => scroll(1)} className="w-10 h-10 border border-black flex items-center justify-center hover:bg-black hover:text-white transition" aria-label="Next"><ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

/* ============================ SERVICE PROMISES ============================ */
const PROMISES = [
  { icon: Truck, title: "Complimentary Shipping", text: <FreeLocalShipping /> },
  { icon: RotateCcw, title: "30-Day Returns", text: "Free returns and exchanges, no questions asked." },
  { icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout with trusted providers." },
  { icon: Sparkles, title: "Crafted With Care", text: "Made by hand in our European atelier." },
];

/* ============================ EDIT PILLARS ============================ */
const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one bag that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

/* ============================ INDEX ============================ */
const Index = () => {
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);
  const [adminBags, setAdminBags] = useState<AdminProduct[]>([]);
  useEffect(() => {
    fetchAdminProductsAll().then(setAdminBags);
  }, []);
  const mergedBags = [
    ...homeVisibleAdminProducts(adminBags, BAGS)
      .map((p) => {
        const card = homeBagCardImage(p);
        return {
          name: p.title,
          brand: p.vendor || "Panthari",
          tag: "New In",
          price: p.price,
          compare: p.compare_at ?? p.price,
          image: card.src,
          fixedImage: card.fixed,
          href: `/s/${p.handle}`,
          key: `admin:${p.handle}` as LuxuryProductKey,
          contain: true,
          imageClass: undefined as string | undefined,
        };
      }),
    ...applyAdminOverrides(BAGS.filter((b) => !/kit/i.test(b.name)), adminBags).map((b) => ({ ...b, fixedImage: false })),
  ]
    .map((b) => ({ ...b }))
    .filter((b, i, arr) => {
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      return arr.findIndex((o) => norm(o.name) === norm(b.name)) === i;
    })
    .sort((a, b) =>
      (a.brand || "").localeCompare(b.brand || "", undefined, { sensitivity: "base" }) ||
      (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" })
    );
  const chanelKit = findPublishedProduct(adminBags, "chanel-25-mini-kit");
  const chanelKitPrice = chanelKit?.price ?? 349;
  const chanelKitCompare = chanelKit?.compare_at ?? 6900;
  const tabbyGift = findPublishedProduct(adminBags, "coach-tabby-26-brown");
  const tabbyGiftPrice = tabbyGift?.price ?? 340;
  const tabbyGiftCompare = tabbyGift?.compare_at ?? 690;

  const hGreen = "#1a2e1e";
  const hGold = "#c9a96e";
  const hGoldFaint = "#c9a96e22";

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: hGreen }}>
      <MaisonHeader />

      <main>
        {/* HERO — editorial full-width banner */}
        <section className="relative overflow-hidden" style={{ backgroundColor: hGreen }}>
          <div className="container mx-auto px-6 lg:px-10 pt-16 pb-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{ color: hGold }}>
                  New Season · Luxury Edit
                </p>
                <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-tight mb-6" style={{ color: "#fff" }}>
                  The World's<br />
                  <em className="not-italic" style={{ color: hGold }}>Finest</em><br />
                  Collection.
                </h1>
                <p className="text-sm leading-relaxed mb-8 max-w-md" style={{ color: "rgba(255,255,255,0.65)" }}>
                  Discover the most coveted pieces from the world's leading luxury houses — curated for the discerning few.
                </p>
                <Link
                  to="/bags"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] border px-8 py-3.5 hover:opacity-80 transition"
                  style={{ borderColor: hGold, color: hGold }}
                >
                  Shop the Edit <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {/* Category tiles on the right */}
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.name}
                    to={cat.href}
                    className="group relative aspect-[3/4] overflow-hidden rounded-sm"
                    style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-[9px] uppercase tracking-[0.2em] mb-0.5" style={{ color: hGold }}>{cat.name}</p>
                      <p className="text-xs font-medium text-white leading-tight">{cat.productName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {/* gold divider */}
          <div className="container mx-auto px-6 lg:px-10">
            <div className="h-px" style={{ backgroundColor: hGold, opacity: 0.2 }} />
          </div>
        </section>


        {/* PROMO BAR */}
        <section style={{ backgroundColor: hGold }}>
          <div className="container mx-auto px-6 lg:px-10 py-2.5 flex items-center justify-center text-center">
            <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-black font-medium">
              <Gift className="w-3.5 h-3.5" strokeWidth={1.5} /> Complimentary Gift With Every Second Purchase
            </span>
          </div>
        </section>


        {/* FEATURED BAGS — Harrods editorial grid */}
        <section id="featured" className="container mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] mb-3" style={{ color: hGold }}>The Curated Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl text-white">Discover the collection.</h2>
            </div>
            <Link to="/bags" className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:opacity-60" style={{ color: hGold }}>
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 items-stretch">
            {mergedBags.map((b) => (
              <div key={b.name} className="group flex flex-col h-full" data-fixed-home-image={b.fixedImage ? "true" : undefined}>
                <Link to={b.href} className="flex flex-col flex-1">
                  <div className="aspect-square overflow-hidden mb-4 relative flex items-center justify-center rounded-sm" style={{ backgroundColor: "rgba(255,255,255,0.04)" }}>
                    <img src={b.image} alt={b.name} className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} ${b.fixedImage ? "" : "group-hover:scale-105"} transition-transform duration-500`} loading="lazy" />
                  </div>
                  <p className="text-[9px] uppercase tracking-[0.25em] mb-1" style={{ color: hGold, opacity: 0.8 }}>{b.brand}</p>
                  <h3 className="font-serif text-sm lg:text-base tracking-tight mb-1 flex-1 text-white">{b.name}</h3>
                  <div className="flex items-center gap-2 text-sm mb-3">
                    <span className="font-medium text-white">{formatProductMarketPrice(b.key, b.price, currency)}</span>
                    <span className="line-through text-xs" style={{ color: "rgba(201,169,110,0.5)" }}>{fmt(b.compare)}</span>
                  </div>
                </Link>
                <AddToCartButton bag={b} className="w-full mt-auto" />
              </div>
            ))}
          </div>
        </section>


        {/* gold divider */}
        <div className="container mx-auto px-6 lg:px-10">
          <div className="h-px" style={{ backgroundColor: hGold, opacity: 0.15 }} />
        </div>

        {/* KIT OFFER — CHANEL 25 MINI + EARRINGS — Harrods editorial style */}
        <section id="kit-offer" className="container mx-auto px-6 lg:px-10 py-16">
          <div className="grid md:grid-cols-2 gap-0 items-stretch overflow-hidden rounded-sm border" style={{ borderColor: hGoldFaint }}>
            <div className="aspect-square md:aspect-auto flex items-center justify-center p-10" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
              <img
                src={chanelKitBag.url}
                alt="Chanel 25 Mini with free crystal earrings kit"
                loading="lazy"
                className={`w-full h-full object-contain ${BAG_IMAGE_BLEND}`}
              />
            </div>
            <div className="p-8 md:p-14 flex flex-col justify-center" style={{ borderLeft: `1px solid ${hGoldFaint}` }}>
              <p className="text-[9px] uppercase tracking-[0.3em] mb-4" style={{ color: hGold }}>Gift Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight mb-4 text-white">
                Chanel 25 Mini<br />+ Crystal Earrings
              </h2>
              <p className="text-sm mb-6 max-w-md leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
                Our most requested piece, delivered with a pair of crystal earrings as an exclusive gift — included at no extra cost.
              </p>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-2xl font-medium text-white">{formatProductMarketPrice("chanel-25-mini-kit", chanelKitPrice, currency)}</span>
                <span className="line-through text-sm" style={{ color: "rgba(201,169,110,0.5)" }}>{fmt(chanelKitCompare)}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <AddToCartButton
                  bag={{ key: "chanel-25-mini-kit" as LuxuryProductKey, name: chanelKit?.title || "Chanel 25 Mini · Black + Earrings (Kit)", image: chanelKit?.images?.[0] || chanelKitBag.url, price: chanelKitPrice, compare: chanelKitCompare }}
                  className="sm:w-auto px-8"
                />
                <Link
                  to="/ch-25-cart"
                  className="inline-flex items-center justify-center gap-2 border text-[10px] uppercase tracking-[0.25em] px-8 py-3 hover:opacity-80 transition"
                  style={{ borderColor: hGold, color: hGold }}
                >
                  View Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-6 lg:mt-8 grid md:grid-cols-2 gap-0 items-stretch overflow-hidden rounded-sm border" style={{ borderColor: hGoldFaint }}>
            <div className="p-8 md:p-14 flex flex-col justify-center md:order-1 order-2" style={{ borderRight: `1px solid ${hGoldFaint}` }}>
              <p className="text-[9px] uppercase tracking-[0.3em] mb-4" style={{ color: hGold }}>Gift Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight mb-4 text-white">
                Coach Tabby 26<br />+ Cherry Keychain Gift
              </h2>
              <p className="text-sm mb-6 max-w-md leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
                Taupe-brown pebbled leather with a sculpted turn-lock closure, delivered with an exclusive cherry leather keychain as a gift.
              </p>
              <div className="flex items-center gap-3 mb-8">
                <span className="text-2xl font-medium text-white">{formatProductMarketPrice("coach-tabby-26-brown", tabbyGiftPrice, currency)}</span>
                <span className="line-through text-sm" style={{ color: "rgba(201,169,110,0.5)" }}>{fmt(tabbyGiftCompare)}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/w/sh-26-brn"
                  className="inline-flex items-center justify-center gap-2 text-black text-[10px] uppercase tracking-[0.25em] px-8 py-3 hover:opacity-80 transition"
                  style={{ backgroundColor: hGold }}
                >
                  Secure Checkout
                </Link>
                <Link
                  to="/w/sh-26-brn"
                  className="inline-flex items-center justify-center gap-2 border text-[10px] uppercase tracking-[0.25em] px-8 py-3 hover:opacity-80 transition"
                  style={{ borderColor: hGold, color: hGold }}
                >
                  View Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="aspect-square md:aspect-auto flex items-center justify-center p-10 md:order-2 order-1" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>
              <img
                src={tabby26Main.url}
                alt="Coach Tabby 26 with free cherry keychain gift"
                loading="lazy"
                className={`w-full h-full object-contain ${BAG_IMAGE_BLEND}`}
              />
            </div>
          </div>
        </section>

        {/* THREE PILLARS — Harrods editorial */}
        <section style={{ borderTop: `1px solid ${hGoldFaint}`, borderBottom: `1px solid ${hGoldFaint}` }}>
          <div className="container mx-auto px-6 lg:px-10 py-16">
            <div className="grid md:grid-cols-3 gap-10 md:gap-16">
              {EDIT.map((e) => (
                <div key={e.title}>
                  <div className="w-8 h-px mb-5" style={{ backgroundColor: hGold }} />
                  <h3 className="font-serif text-xl mb-3 tracking-tight text-white">{e.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>{e.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA — Harrods dark green */}
        <section>
          <div className="container mx-auto px-6 lg:px-10 py-24 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{ color: hGold, opacity: 0.8 }}>Harrods</p>
            <h2 className="font-serif text-4xl lg:text-6xl mb-5 text-white">Find your everyday icon.</h2>
            <p className="text-sm max-w-md mx-auto mb-9" style={{ color: "rgba(255,255,255,0.6)" }}>Complimentary shipping and 30-day returns on every order.</p>
            <Link
              to="/bags"
              className="inline-flex items-center gap-2 text-black text-[11px] uppercase tracking-[0.3em] px-9 py-4 hover:opacity-90 transition"
              style={{ backgroundColor: hGold }}
            >
              Shop All Bags <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <LuxuryInstagramSection />
      <MaisonFooter />
</div>
  );
};

export default Index;
