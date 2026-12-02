import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { useEffect, useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { fetchAdminProductsAll, type AdminProduct } from "@/lib/adminProducts";
import { Link } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { type LuxuryProductKey } from "@/lib/luxuryCheckout";
import { DEFAULT_BAG_IMAGE_CLASS, CHANEL_ZOOM, LV_BOULOGNE_ZOOM, COACH_ZOOM, BAG_IMAGE_BLEND, applyAdminOverrides, homeVisibleAdminProducts } from "@/lib/luxuryBagsCatalog";
import { homeBagCardImage } from "@/lib/catalogImages";
import { findPublishedProduct } from "@/lib/publishedProduct";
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

/* ============================ BAGS ============================ */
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

/* ============================ SERVICE PROMISES ============================ */
const PROMISES = [
  { icon: Truck, title: "Complimentary Shipping", text: <FreeLocalShipping /> },
  { icon: RotateCcw, title: "30-Day Returns", text: "Free returns and exchanges, no questions asked." },
  { icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout with trusted providers." },
  { icon: Sparkles, title: "Crafted With Care", text: "Made by hand in our European atelier." },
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
    ...homeVisibleAdminProducts(adminBags, BAGS).map((p) => {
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
    .filter((b, i, arr) => {
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      return arr.findIndex((o) => norm(o.name) === norm(b.name)) === i;
    })
    .sort((a, b) =>
      (a.brand || "").localeCompare(b.brand || "", undefined, { sensitivity: "base" }) ||
      (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" })
    );

  const chanelKitPrice = findPublishedProduct(adminBags, "chanel-25-mini-kit")?.price ?? 349;
  const chanelKitCompare = findPublishedProduct(adminBags, "chanel-25-mini-kit")?.compare_at ?? 6900;
  void chanelKitPrice; void chanelKitCompare; // usados via formatProductMarketPrice em outras páginas

  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main>
        {/* HERO — full-width editorial split, igual ao Harrods */}
        <section className="w-full overflow-hidden">
          <div className="flex flex-col lg:grid lg:grid-cols-2 w-full">
            <div className="relative w-full" style={{ height: "clamp(280px, 55vw, 620px)" }}>
              <img
                src={lifestyle}
                alt="The New Season Edit — Women"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
            <div className="relative w-full" style={{ height: "clamp(280px, 55vw, 620px)" }}>
              <img
                src={bannerCollection}
                alt="The New Season Edit — Men"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </div>
          </div>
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

        {/* EDITORIAL 2-COL */}
        <section className="border-t border-neutral-100 py-2">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="border-b lg:border-b-0 lg:border-r border-neutral-100">
              <div className="relative overflow-hidden bg-neutral-50" style={{ minHeight: "400px" }}>
                <img src={chanelBag.url} alt="Just-in Chanel" className="w-full h-full object-contain" style={{ minHeight: "400px" }} loading="lazy" />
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
            <div>
              <div className="relative overflow-hidden bg-neutral-50" style={{ minHeight: "400px" }}>
                <img src={lvBag.url} alt="The Totes Edit" className="w-full h-full object-contain" style={{ minHeight: "400px" }} loading="lazy" />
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

        {/* NEW IN grid */}
        <section id="featured" className="border-t border-neutral-100 px-6 lg:px-10 py-14">
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-serif text-3xl lg:text-4xl">New In</h2>
            <Link to="/bags" className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-60 flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 items-start">
            {mergedBags.slice(0, 10).map((b) => (
              <Link key={b.name} to={b.href} className="group flex flex-col">
                <div className="aspect-square overflow-hidden mb-3 bg-neutral-50 flex items-center justify-center">
                  <img
                    src={b.image}
                    alt={b.name}
                    className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} ${"fixedImage" in b && b.fixedImage ? "" : "group-hover:scale-105"} transition-transform duration-500`}
                    loading="lazy"
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-neutral-400 mb-0.5">{b.brand}</p>
                <h3 className="text-sm leading-snug mb-1">{b.name}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{formatProductMarketPrice(b.key, b.price, currency)}</span>
                  <span className="line-through text-xs text-neutral-400">{fmt(b.compare)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* SERVICE PROMISES */}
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
