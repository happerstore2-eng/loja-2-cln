import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { useEffect, useRef, useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { PreBlackFridayHero } from "@/components/PreBlackFridayHero";
import { fetchAdminProductsAll, type AdminProduct } from "@/lib/adminProducts";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, RotateCcw, Sparkles, ShoppingBag, Lock, Gift, Loader2, ChevronLeft, ChevronRight, Star } from "lucide-react";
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




import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";
import chanelBag from "@/assets/chanel25black/image-223.png.asset.json";
import chanelWhiteBag from "@/assets/chanel25white/bag-main.png.asset.json";
import chanelSilverBag from "@/assets/chanel25silver/bag-main.png.asset.json";
import chanelBurgundyBag from "@/assets/chanel25burgundy/bag-main.png.asset.json";
import lvBag from "@/assets/lv-neverfull/bag-main.png.asset.json";
import lvNoirBag from "@/assets/lv-neverfull-noir/bag-main.png.asset.json";
import coachBag from "@/assets/coach-tabby/bag-main-grey.jpg";
import tabby26Main from "@/assets/coach-tabby-26/img-266.png.asset.json";
import lvBoulogneBag from "@/assets/lv-boulogne/bag-main.png.asset.json";


/* ============================ CATEGORY TILES ============================ */
const CATEGORIES: { name: string; productName: string; image: string; href: string; key: LuxuryProductKey; price: number; compare: number }[] = [
  { name: "Handbags", productName: "Chanel 25 Mini", image: chanelBag.url, href: "/ch-25-cart", key: "chanel-25-mini-kit", price: 349, compare: 6900 },
  { name: "Totes", productName: "Louis Vuitton Neverfull GM · Beige", image: lvBag.url, href: "/lv-nf-gm", key: "lv-neverfull-gm", price: 330, compare: 1100 },
  { name: "Shoulder", productName: "Louis Vuitton Monogram Boulogne", image: lvBoulogneBag.url, href: "/lv-blg", key: "lv-boulogne", price: 310, compare: 1875 },
  { name: "Clutches", productName: "Chanel 25 Mini", image: chanelBag.url, href: "/ch-25-cart", key: "chanel-25-mini-kit", price: 349, compare: 6900 },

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
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main>
        {/* HERO — full-width editorial split, igual ao Harrods */}
        <section className="w-full overflow-hidden">
          {/* Mobile: imagens empilhadas, cada uma full-height; Desktop: side-by-side */}
          <div className="flex flex-col lg:grid lg:grid-cols-2 w-full">
            <div className="relative w-full" style={{ height: "clamp(280px, 55vw, 620px)" }}>
              <img
                src={lifestyle}
                alt="Party People — Women's Edit"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
            <div className="relative w-full" style={{ height: "clamp(280px, 55vw, 620px)" }}>
              <img
                src={bannerCollection}
                alt="Party People — Men's Edit"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
          </div>
          {/* Título editorial abaixo do hero — estilo Harrods */}
          <div className="text-center py-10 px-6">
            <h1 className="font-serif text-3xl lg:text-5xl tracking-tight mb-3">The New Season Edit</h1>
            <p className="text-sm text-neutral-500 max-w-xl mx-auto mb-7 leading-relaxed">
              Discover the season's most coveted pieces — from iconic Chanel to the newest arrivals from Louis Vuitton and Coach.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/bags" className="w-full sm:w-auto border border-black px-8 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-black hover:text-white transition text-center">
                Shop Handbags
              </Link>
              <Link to="/bags" className="w-full sm:w-auto border border-black px-8 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-black hover:text-white transition text-center">
                Shop New In
              </Link>
            </div>
          </div>
        </section>

        {/* EDITORIAL 2-COL — como o Harrods "Just-in Givenchy / The Men's Winter Edit" */}
        <section className="border-t border-neutral-100 py-2">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Col 1 */}
            <div className="border-b lg:border-b-0 lg:border-r border-neutral-100">
              <div className="relative overflow-hidden" style={{ minHeight: "480px" }}>
                <img src={chanelBag.url} alt="Just-in Chanel" className="w-full h-full object-contain bg-neutral-50" style={{ minHeight: "480px" }} loading="lazy" />
              </div>
              <div className="px-8 py-8">
                <h2 className="font-serif text-2xl lg:text-3xl mb-3">Just-in Chanel</h2>
                <p className="text-sm text-neutral-500 mb-6 leading-relaxed max-w-sm">
                  The iconic Mini 25 arrives in four exclusive colourways — black, white, silver and burgundy — each with a complimentary gift.
                </p>
                <Link to="/ch-25-cart" className="border border-black px-6 py-2.5 text-[11px] uppercase tracking-[0.12em] hover:bg-black hover:text-white transition inline-block">
                  Shop Now
                </Link>
              </div>
            </div>
            {/* Col 2 */}
            <div>
              <div className="relative overflow-hidden" style={{ minHeight: "480px" }}>
                <img src={lvBag.url} alt="The Totes Edit" className="w-full h-full object-contain bg-neutral-50" style={{ minHeight: "480px" }} loading="lazy" />
              </div>
              <div className="px-8 py-8">
                <h2 className="font-serif text-2xl lg:text-3xl mb-3">The Totes Edit</h2>
                <p className="text-sm text-neutral-500 mb-6 leading-relaxed max-w-sm">
                  From buttery canvas to rich Empreinte leather — the Louis Vuitton Neverfull in its most coveted forms, delivered to your door.
                </p>
                <Link to="/lv-nf-gm" className="border border-black px-6 py-2.5 text-[11px] uppercase tracking-[0.12em] hover:bg-black hover:text-white transition inline-block">
                  Shop Now
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED BAGS — grid de produtos, fundo branco, texto preto */}
        <section id="featured" className="border-t border-neutral-100 px-6 lg:px-10 py-14">
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-serif text-3xl lg:text-4xl">New In</h2>
            <Link to="/bags" className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-60">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 items-start">
            {mergedBags.slice(0, 10).map((b) => (
              <div key={b.name} className="group flex flex-col" data-fixed-home-image={b.fixedImage ? "true" : undefined}>
                <Link to={b.href} className="flex flex-col">
                  <div className="aspect-square overflow-hidden mb-3 bg-neutral-50 flex items-center justify-center">
                    <img src={b.image} alt={b.name} className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${b.fixedImage ? "" : "group-hover:scale-105"} transition-transform duration-500`} loading="lazy" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-neutral-400 mb-0.5">{b.brand}</p>
                  <h3 className="text-sm leading-snug mb-1">{b.name}</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{formatProductMarketPrice(b.key, b.price, currency)}</span>
                    <span className="line-through text-xs text-neutral-400">{fmt(b.compare)}</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* SERVICE PROMISES — faixa neutra igual ao Harrods */}
        <section className="border-t border-neutral-100 bg-neutral-50">
          <div className="container mx-auto px-6 lg:px-10 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {PROMISES.map((p) => (
              <div key={p.title}>
                <p.icon className="w-5 h-5 mx-auto mb-3 text-black" strokeWidth={1.5} />
                <p className="text-xs font-medium uppercase tracking-[0.1em] mb-1">{p.title}</p>
                <p className="text-xs text-neutral-500">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <MaisonFooter />
    </div>
  );
};

export default Index;
